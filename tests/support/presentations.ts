import type { Page } from '@playwright/test'

export async function addPresentation(window: Page, title: string, body?: string): Promise<void> {
  await window.getByRole('textbox', { name: 'New presentation title' }).fill(title)
  await window.getByRole('button', { name: 'Add presentation' }).click()
  if (body === undefined) return
  await window.getByRole('button', { name: 'Edit text' }).click()
  await window.getByRole('textbox', { name: 'Slide text' }).fill(body)
  await window.getByRole('button', { name: 'Save' }).click()
}
