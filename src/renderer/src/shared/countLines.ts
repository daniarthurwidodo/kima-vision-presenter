// About how many characters fit on one line at full text size.
const CHARACTERS_PER_LINE = 32

export function countLines(text: string): number {
  return text.split('\n').reduce((total, line) => total + Math.max(1, Math.ceil(line.length / CHARACTERS_PER_LINE)), 0)
}
