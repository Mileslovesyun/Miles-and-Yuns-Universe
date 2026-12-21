import { Vector3 } from 'three'
import type { Residence } from '../interior/walk'
import { move, groundLevel } from './walk'

// Collision always uses the supporting tread. Only the rendered eye eases.
// Keep the centre inside the 1.80 m capsule even at a fast descending turn.
export class Visitor {
  readonly standing = new Vector3()
  private active = false
  get onResidenceRoute() { return this.active }
  reset() {
    this.active = false
  }
  contact(eye: Vector3) {
    return this.active ? this.standing : eye
  }
  advance(eye: Vector3, house: Residence | undefined, dx: number, dz: number) {
    if (!this.active) this.standing.copy(eye)
    const p = this.standing
    this.active = !!house?.travel(p, dx, dz)
    if (!this.active) {
      move(p, dx, dz)
      p.y = groundLevel(p.x, p.z) + 1.65
      eye.copy(p)
      return
    }
    eye.x = p.x
    eye.z = p.z
    eye.y = Math.max(p.y - 0.15, Math.min(p.y + 0.09, eye.y))
  }
  settle(eye: Vector3, dt: number, reduced: boolean) {
    if (!this.active || this.standing.y === eye.y) return false
    const delta = this.standing.y - eye.y
    if (reduced || Math.abs(delta) < 0.0005) eye.y = this.standing.y
    else eye.y += delta * (1 - Math.exp(-dt / 0.055))
    return true
  }
}
