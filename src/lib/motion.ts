// Bundlers can serialize 320ms as .32s. Web Animations always expects milliseconds.
export function durationMs(duration: string) {
  const value = duration.trim();
  return parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}
