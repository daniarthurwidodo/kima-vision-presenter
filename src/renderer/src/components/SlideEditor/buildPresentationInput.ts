import type { PresentationInput } from '../../../../shared/api'

export function buildPresentationInput({ title, body }: PresentationInput): PresentationInput {
  return { title: title.trim(), body }
}
