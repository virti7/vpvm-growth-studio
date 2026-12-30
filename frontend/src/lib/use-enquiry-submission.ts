import { useRef, useState } from "react";
import { enquiryFailure, enquirySchema, type EnquiryFields } from "./enquiry";

export function useEnquirySubmission() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [validation, setValidation] = useState("");
  const busy = useRef(false);
  const attempt = useRef<{ fingerprint: string; id: string } | null>(null);

  async function submit(fields: EnquiryFields): Promise<boolean> {
    if (busy.current) return false;
    const fingerprint = JSON.stringify(fields);
    if (!attempt.current || attempt.current.fingerprint !== fingerprint) {
      attempt.current = { fingerprint, id: crypto.randomUUID() };
    }
    const parsed = enquirySchema.safeParse({ ...fields, requestId: attempt.current.id });
    if (!parsed.success) {
      setValidation(parsed.error.issues[0]?.message || "Please check your enquiry details.");
      setStatus("error");
      return false;
    }
    busy.current = true;
    setValidation("");
    setStatus("sending");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
        signal: AbortSignal.timeout(30000),
      });
      if (response.status === 429) {
        setValidation("Too many enquiries have been submitted. Please try again later.");
        setStatus("error");
        return false;
      }
      const result: unknown = await response.json();
      if (!response.ok || !result || typeof result !== "object" || !("success" in result) || result.success !== true) {
        setStatus("error");
        return false;
      }
      attempt.current = null;
      setStatus("sent");
      return true;
    } catch {
      setStatus("error");
      return false;
    } finally {
      busy.current = false;
    }
  }

  return { status, message: validation || enquiryFailure, submit, resetStatus: () => setStatus("idle") };
}
