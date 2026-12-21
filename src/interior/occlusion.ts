import * as T from 'three'

// At grazing angles MSAA can sample an exterior edge in front of its lining.
// Bias only the exterior batches seen from the upper west and rear rooms.
// The offset scales with depth slope, leaving head-on surfaces unchanged.
export function liningDepth(model: T.Object3D, architecture: T.Object3D) {
  const surfaces = new Set<T.MeshStandardMaterial>()
  for (const group of [model, architecture]) {
    for (const mesh of group.children) {
      if (
        mesh instanceof T.Mesh &&
        mesh.material instanceof T.MeshStandardMaterial &&
        !mesh.material.polygonOffset
      )
        surfaces.add(mesh.material)
    }
  }
  let active = false
  return (visible: boolean, x: number, y: number, z: number) => {
    const rear =
      Math.abs(x - 1.2) < 3.35 &&
      Math.abs(z + 8.05) < 3.725 &&
      y < Math.min(15.72, 17.58 - (Math.abs(x - 1.2) * 6.12) / 3.35)
    const west =
      Math.abs(x + 5.3) < 3.9 &&
      Math.abs(z - 0.3) < 5.2 &&
      y < Math.min(12.12, 14.25 - (Math.abs(z - 0.3) * 4.51) / 5.2)
    const next = visible && y >= 4.15 && (rear || west)
    if (active === next) return
    active = next
    for (const material of surfaces) {
      material.polygonOffset = active
      material.polygonOffsetFactor = active ? 0.6 : 0
    }
  }
}
