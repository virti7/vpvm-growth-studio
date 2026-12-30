/** Normalize punctuation in page metadata without changing visible page copy. */
export function metadataText(value: string): string {
  return value.replaceAll("\u2014", "-");
}
