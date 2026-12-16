import { MathUtils, Vector3 } from 'three'
import { approachSection } from '../world/approach'
import { groundLevel } from './walk'

// Sample the same centreline as the collision model. The eastern arc avoids
// the tree plinth while keeping the market stalls in view.
const samples: Vector3[] = []
const distances: number[] = []
let length = 0
for (let i = 0; i <= 2504; i++) {
  const z = 18 - i / 10
  const x =
    z > -47
      ? 7.15 * (1 - MathUtils.smootherstep(Math.abs(z), 6, 18))
      : approachSection(z).x
  const next = new Vector3(x, groundLevel(x, z) + 1.65, z)
  if (i) length += next.distanceTo(samples[i - 1])
  distances.push(length)
  samples.push(next)
}
export const routeLength = length
export function along(distance: number) {
  const d = MathUtils.clamp(distance, 0, length)
  let start = 0,
    end = distances.length - 1
  while (end - start > 1) {
    const mid = (start + end) >> 1
    if (distances[mid] < d) start = mid
    else end = mid
  }
  const p = samples[start]
    .clone()
    .lerp(
      samples[end],
      (d - distances[start]) / (distances[end] - distances[start]),
    )
  p.y = groundLevel(p.x, p.z) + 1.65
  return p
}
export function journeyView(distance: number, direction: number) {
  const p = along(distance)
  const target = along(distance + direction * 8)
  const end =
    direction > 0 ? new Vector3(30, 26.9, -239) : new Vector3(0, 2.5, 30)
  const remaining = direction > 0 ? length - distance : distance
  target.y += direction > 0 ? 1.05 : 0.38
  target.lerp(end, 1 - MathUtils.smootherstep(remaining, 0, 10))
  return { p, target }
}
export function placeName(z: number) {
  return z > -18
    ? 'Central Square'
    : z > -47
      ? 'North street'
      : z > -94
        ? 'Lantern road'
        : z > -116
          ? 'Western overlook'
          : z > -173
            ? 'Pine ridge'
            : z > -209
              ? 'Stone bridge'
              : z > -219
                ? 'Reflecting pond'
                : 'Moonpine Castle'
}
