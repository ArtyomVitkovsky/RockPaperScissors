export function randomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0) {
    throw new RangeError("max must be a positive integer");
  }

  const range = 2 ** 32;

  const limit = range - (range % max);
  const buffer = new Uint32Array(1);

  for (;;) {
    crypto.getRandomValues(buffer);
    const value = buffer[0];

    if (value < limit) {
      return value % max;
    }
  }
}
