// Camera and collision updates run at full speed. While a door or hatch
// moves, reuse its shadow for at most 50 ms between renders. Always render
// the first and final pose, even if an animation fits inside one frame.
export class ShadowRefresh {
  private previous = -Infinity
  private moving = false
  update(now: number, moving: boolean) {
    const refresh = !this.moving || !moving || now - this.previous >= 50
    this.moving = moving
    if (refresh) this.previous = now
    return refresh
  }
  reset() {
    this.moving = false
  }
}
