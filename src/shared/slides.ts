const GROUP_LABEL = /^(intro|verse|pre-?chorus|chorus|bridge|tag|outro)( \d+)?$/i

export interface Slide {
  text: string
  groupLabel: string
}

// A blank line starts a new slide. A line such as "Verse 1" names the group of what follows.
export function parseSlides(body: string): Slide[] {
  const slides: Slide[] = []
  let groupLabel = ''
  for (const block of body.replace(/\r\n?/g, '\n').split(/\n\s*\n/)) {
    const lines = block.trim().split('\n')
    if (GROUP_LABEL.test(lines[0].trim())) groupLabel = lines.shift()?.trim() ?? ''
    const text = lines.join('\n').trim()
    if (text) slides.push({ text, groupLabel })
  }
  return slides
}
