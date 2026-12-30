/** Single-owner playback for the hero demo. Web Audio can be unlocked in a
 * trusted gesture before the animation reaches the voice phase. */
export class VoicePlayback {
  private context: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private source: AudioBufferSourceNode | null = null;
  private buffers = new Map<string, Promise<AudioBuffer>>();
  private url = "";
  private offset = 0;
  private started = 0;
  private generation = 0;
  private nativePlaying = false;
  private disposed = false;

  constructor(private readonly audio: HTMLAudioElement, private readonly onEnded: () => void) {}

  private getContext() {
    if (!this.context && typeof AudioContext !== "undefined" && !this.disposed) {
      try {
        this.context = new AudioContext();
        this.analyser = this.context.createAnalyser();
        this.analyser.fftSize = 64;
        this.analyser.connect(this.context.destination);
      } catch { this.context = null; this.analyser = null; }
    }
    return this.context;
  }

  // Call directly from a trusted input event, before any await.
  async unlock() {
    const context = this.getContext();
    if (!context) return true;
    if (context.state === "suspended") {
      try { await context.resume(); } catch { return false; }
    }
    return context.state === "running";
  }

  select(url: string) {
    this.reset();
    this.url = url;
    this.audio.src = url;
  }

  get time() {
    if (this.nativePlaying) return this.audio.currentTime;
    if (this.source && this.context) return this.offset + this.context.currentTime - this.started;
    return this.offset;
  }

  get playing() { return !!this.source || this.nativePlaying; }

  frequency(data: Uint8Array<ArrayBuffer>) {
    if (!this.analyser || !this.source) return false;
    this.analyser.getByteFrequencyData(data);
    return true;
  }

  pause() {
    const position = this.time;
    this.generation++;
    if (this.source) {
      this.source.onended = null;
      try { this.source.stop(); } catch { /* Already stopped. */ }
      this.source.disconnect();
      this.source = null;
    }
    this.audio.pause();
    this.nativePlaying = false;
    this.offset = position;
  }

  reset() {
    this.pause();
    this.offset = 0;
    if (this.audio.readyState) this.audio.currentTime = 0;
  }

  async play() {
    this.pause();
    const generation = this.generation;
    const url = this.url;
    const context = this.getContext();
    if (context && this.analyser) {
      if (context.state !== "running") {
        // resume() can remain pending indefinitely when autoplay is blocked.
        await Promise.race([
          context.resume().catch(() => {}),
          new Promise<void>(resolve => window.setTimeout(resolve, 250)),
        ]);
      }
      if (generation !== this.generation || this.disposed) return false;
      if (context.state !== "running") throw new DOMException("Audio requires user activation", "NotAllowedError");
      let buffer = this.buffers.get(url);
      if (!buffer) {
        buffer = fetch(url).then(response => {
          if (!response.ok) throw new Error("Voice demo unavailable");
          return response.arrayBuffer();
        }).then(bytes => context.decodeAudioData(bytes));
        this.buffers.set(url, buffer);
        void buffer.catch(() => this.buffers.delete(url));
      }
      const decoded = await buffer;
      if (generation !== this.generation || this.disposed) return false;
      const source = context.createBufferSource();
      source.buffer = decoded;
      source.connect(this.analyser);
      this.offset = Math.min(this.offset, Math.max(0, decoded.duration - .01));
      this.started = context.currentTime;
      this.source = source;
      source.onended = () => {
        if (this.source !== source) return;
        source.disconnect();
        this.source = null;
        this.offset = 0;
        this.onEnded();
      };
      source.start(0, this.offset);
      return true;
    }
    this.audio.currentTime = this.offset;
    this.audio.onended = () => {
      if (!this.nativePlaying || !this.audio.ended) return;
      this.nativePlaying = false;
      this.offset = 0;
      this.onEnded();
    };
    await this.audio.play();
    if (generation !== this.generation || this.disposed) return false;
    this.nativePlaying = true;
    return true;
  }

  dispose() {
    this.disposed = true;
    this.reset();
    this.audio.onended = null;
    this.audio.removeAttribute("src");
    this.audio.load();
    this.buffers.clear();
    void this.context?.close().catch(() => {});
    this.context = null;
    this.analyser = null;
  }
}
