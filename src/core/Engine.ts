export const PHYSICS_HZ = 60
export const STEP = 1 / PHYSICS_HZ

export interface GameLoop {
  fixedUpdate(seconds: number): void
  animate(seconds: number): void
  render(alpha: number, seconds: number): void
}

export class Engine {
  private remainder = 0
  private lastTime?: number
  private running = false
  private frameId = 0
  paused = false
  private freeze = 0

  hitStop(seconds = .055) {
    if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Duración inválida')
    this.freeze = Math.max(this.freeze, Math.min(.2, seconds))
  }

  constructor(private readonly loop: GameLoop) {}

  // Physics and the complete pose share one fixed clock.
  advance(elapsed: number): void {
    if (!Number.isFinite(elapsed) || elapsed < 0) throw new RangeError('Tiempo inválido')
    const frozen = this.paused ? 0 : Math.min(this.freeze, elapsed)
    this.freeze -= frozen
    const dt = this.paused ? 0 : Math.min(elapsed - frozen, 0.2)
    this.remainder += dt * PHYSICS_HZ
    while (this.remainder >= 1 - 1e-9) {
      this.remainder = Math.max(0, this.remainder - 1)
      this.loop.fixedUpdate(STEP)
      this.loop.animate(STEP)
      if (this.freeze > 0) {
        const pending = this.remainder * STEP
        this.remainder = Math.max(0, pending - this.freeze) * PHYSICS_HZ
        this.freeze = Math.max(0, this.freeze - pending)
        if (this.freeze > 0) break
      }
    }
    this.loop.render(this.remainder, dt)
  }

  resetClock(): void {
    this.freeze = 0
    this.lastTime = undefined
    this.remainder = 0
  }

  private frame = (now: number) => {
    if (!this.running) return
    const elapsed = (now - (this.lastTime ?? now)) / 1000
    this.lastTime = now
    try {
      this.advance(Math.max(0, elapsed))
    } catch (error) {
      // A render exception must not kill the loop and freeze a blank canvas.
      console.error('[Horsepower][Engine] frame failed, loop continues:', error)
    }
    if (this.running) this.frameId = requestAnimationFrame(this.frame)
  }

  start(): void {
    if (this.running) return
    this.running = true
    this.lastTime = undefined
    this.frameId = requestAnimationFrame(this.frame)
  }

  stop(): void {
    this.running = false
    cancelAnimationFrame(this.frameId)
  }
}
