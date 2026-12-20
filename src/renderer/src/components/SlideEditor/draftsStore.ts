import { create } from 'zustand'
import type { PresentationInput } from '../../../../shared/api'

// Unsaved edits, kept while the operator looks at something else.
export const useDraftsStore = create<{ drafts: Record<number, PresentationInput | undefined> }>()(() => ({
  drafts: {}
}))
