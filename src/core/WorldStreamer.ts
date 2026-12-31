type Unload = () => void
type Load = (column: number, row: number) => Unload

export class WorldStreamer {
  private center = ''
  private readonly cells = new Map<string, Unload>()

  constructor(private readonly size: number, private readonly load: Load) {
    if (!Number.isFinite(size) || size <= 0) throw new RangeError('Tamaño de celda inválido')
  }

  get count() { return this.cells.size }

  focus(x: number, z: number, radius: number, circular = false) {
    if (!Number.isFinite(x) || !Number.isFinite(z) || !Number.isSafeInteger(radius) || radius < 0)
      throw new RangeError('Área de carga inválida')
    const cx = Math.floor(x / this.size), cz = Math.floor(z / this.size)
    const next = [cx, cz, radius, circular].join(',')
    if (this.center === next) return
    const keep = new Set<string>()
    for (let ix = -radius; ix <= radius; ix++) {
      for (let iz = -radius; iz <= radius; iz++) {
        if (circular && ix*ix+iz*iz > radius*radius) continue
        const key = (cx + ix) + ',' + (cz + iz)
        keep.add(key)
        if (!this.cells.has(key)) this.cells.set(key, this.load(cx + ix, cz + iz))
      }
    }
    for (const [key, unload] of this.cells) {
      if (keep.has(key)) continue
      unload()
      this.cells.delete(key)
    }
    this.center = next
  }

  dispose() {
    for (const unload of this.cells.values()) unload()
    this.cells.clear()
    this.center = ''
  }
}
