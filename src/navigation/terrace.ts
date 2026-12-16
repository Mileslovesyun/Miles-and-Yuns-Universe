// Upper terrace origin is (35,25,-245). The access lane aligns with the porch.
export function terraceLevel(x: number, z: number) {
  const d = z + 245
  if (d > 14 && Math.abs(x - 30) > 2.6) return 20
  // Sloped camera path over two 14-riser flights and the flat landing.
  return (
    25 -
    0.5 * (Math.max(0, Math.min(5, d - 14)) + Math.max(0, Math.min(5, d - 21)))
  )
}
export function terraceClear(x: number, z: number) {
  const u = x - 35,
    d = z + 245
  const axial = Math.abs(u + 5)
  if (d < -18.55 || d > 36) return false
  // Garden promenade. The east lane clears the curved glass by over a metre.
  if (u >= -16.45 && u <= 24.55 && d <= 13.35) {
    if (d <= -15.1 || u <= -13.4 || u >= 21.95 || d >= 11.94) return true
  }
  if (d < 6.74) return false
  // Keep a clear margin at the roof supports, stair cheeks and planted edges.
  if (d < 11.94) return axial <= 1.45
  if (d <= 14) return axial <= 1.79
  if (d < 26.4 && axial < 2.98) return axial <= 1.79
  if (d < 25.8 && axial < 5.1) return false
  if (d > 33.4) return axial <= 3.25
  if (d < 16.42 || u < -9.5 || u > 19.15) return false
  // The single pool sits east of the steps. Its collision ellipse includes the rim.
  return Math.hypot((u - 10.2) / 8.78, (d - 23.8) / 7.08) > 1
}
