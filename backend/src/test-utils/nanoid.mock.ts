import { randomBytes } from 'crypto';

export function customAlphabet(alphabet: string, defaultSize = 21) {
  return (size = defaultSize): string => {
    const bytes = randomBytes(size);
    let out = '';
    for (let i = 0; i < size; i += 1) {
      out += alphabet[bytes[i] % alphabet.length];
    }
    return out;
  };
}

export function nanoid(size = 21): string {
  return customAlphabet(
    '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-',
    size,
  )(size);
}
