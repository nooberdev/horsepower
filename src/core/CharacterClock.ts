// Hold the drawing between exposures. Count fractional frames so that a
// 60 Hz simulation alternates three and four ticks without losing time.
export const CHARACTER_FPS = 18
export const CHARACTER_STEP = 1 / CHARACTER_FPS

export class CharacterClock {
  private fraction = 0

  reset() { this.fraction = 0 }

  advance(seconds: number) {
    if (!(seconds > 0 && Number.isFinite(seconds))) return 0
    this.fraction += seconds * CHARACTER_FPS
    const frames = Math.floor(this.fraction + 1e-9)
    this.fraction = Math.max(0, this.fraction - frames)
    return frames
  }
}
