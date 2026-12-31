import { invoke, isTauri } from '@tauri-apps/api/core'
import { z } from 'zod'

export interface SaveStorage {
  read(): Promise<string | null>
  write(text: string): Promise<void>
}

export function gameStorage(): SaveStorage {
  if (isTauri()) {
    return {
      read: () => invoke<string | null>('read_save'),
      write: data => invoke<void>('write_save', { data }),
    }
  }
  const slot = 'horsepower.devmap'
  return {
    async read() { return localStorage.getItem(slot) },
    async write(text) { localStorage.setItem(slot, text) },
  }
}

export class SaveSystem<T> {
  private readonly envelope: z.ZodType<{ version: 1; state: T }>

  constructor(private readonly storage: SaveStorage, schema: z.ZodType<T>) {
    this.envelope = z.strictObject({ version: z.literal(1), state: schema })
  }

  async save(state: T) {
    const data = this.envelope.parse({ version: 1, state })
    await this.storage.write(JSON.stringify(data))
  }

  async load(): Promise<T | null> {
    const text = await this.storage.read()
    if (text === null) return null
    return this.envelope.parse(JSON.parse(text)).state
  }
}
