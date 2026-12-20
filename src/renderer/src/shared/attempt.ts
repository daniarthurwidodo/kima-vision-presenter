const IPC_PREFIX = /^Error invoking remote method '[^']+': (Error: )?/

// Runs an action and reports its failure as a readable message.
export async function attempt(setError: (message: string) => void, action: () => Promise<void>): Promise<boolean> {
  try {
    await action()
    setError('')
    return true
  } catch (error) {
    setError((error instanceof Error ? error.message : String(error)).replace(IPC_PREFIX, ''))
    return false
  }
}
