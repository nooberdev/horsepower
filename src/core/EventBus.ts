type Listener<T> = (event: T) => void

export class EventBus<Events extends object> {
  private readonly listeners = new Map<keyof Events, Set<Listener<never>>>()

  on<K extends keyof Events>(type: K, listen: Listener<Events[K]>): () => void {
    let group = this.listeners.get(type)
    if (!group) {
      group = new Set()
      this.listeners.set(type, group)
    }
    group.add(listen)
    return () => { group.delete(listen) }
  }

  emit<K extends keyof Events>(type: K, event: Events[K]): void {
    const group = this.listeners.get(type)
    if (!group) return
    // A listener may unsubscribe itself or register a listener for the next event.
    for (const handler of [...group]) (handler as Listener<Events[K]>)(event)
  }

  clear(): void {
    this.listeners.clear()
  }
}
