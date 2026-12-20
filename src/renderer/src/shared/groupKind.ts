// "Verse 2" and "Pre-Chorus" become "verse" and "prechorus", which the stylesheet colours.
export const groupKind = (label: string) => label.toLowerCase().replace(/[^a-z]/g, '') || 'none'
