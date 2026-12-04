/** Splits text into words the same way everywhere, so word indices line up
 * between the TTS playback tracker and the on-screen highlighter. */
export function splitWords(text: string): string[] {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/) : [];
}
