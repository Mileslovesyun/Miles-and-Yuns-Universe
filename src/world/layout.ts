export type Part = 'Block' | 'Hip' | 'Gable' | 'Fir' | 'Disc' | 'Scale'
export type Mass = {
  part: Part
  color: string
  x: number
  y: number
  z: number
  w: number
  h: number
  d: number
  angle: number
}
export type Footprint = {
  x: number
  z: number
  w: number
  d: number
  round: boolean
}
export const masses: Mass[] = []
export const obstacles: Footprint[] = []
function place(
  part: Part,
  color: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  angle = 0,
) {
  masses.push({ part, color, x, y, z, w, h, d, angle })
}
function solid(x: number, z: number, w: number, d: number, round = false) {
  obstacles.push({ x, z, w, d, round })
}
const snow = '#f4f6ff',
  walk = '#bec4da'
place('Block', snow, 0, -0.41, 0, 400, 0.4, 600)
place('Block', walk, 0, 0, 0, 8, 0.015, 94)
place('Block', walk, 0, 0.016, 0, 42, 0.01, 42)
place('Disc', '#d4d7e6', 0, 0.03, 0, 25, 0.02, 25)
place('Disc', snow, 0, 0.05, 0, 9, 0.28, 9)
place('Fir', '#286359', 0, 0.33, 0, 8.65, 13.4, 8.65)
solid(0, 0, 9, 9, true)

// X, Z, frontage, depth, eaves, rise, quarter turns, facade, hipped
export const houses: [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  string,
  boolean,
][] = [
  [-16, -26, 11, 10, 6, 5, 0, '#e4ab89', false],
  [13, -26, 10, 10, 5, 4, 0, '#f4d4a4', true],
  [-26, -13, 10, 10, 5, 4, 1, '#c47d70', true],
  [-26, 0, 12, 10, 7, 5, 1, '#f0c89b', false],
  [-26, 14, 9, 10, 5, 5, 1, '#bc8e88', false],
  [26, -14, 11, 10, 7, 5, -1, '#af756d', false],
  [26, 0, 10, 10, 5.5, 4, -1, '#efb78f', true],
  [26, 13, 11, 10, 6, 4, -1, '#eed6b0', false],
  [-14, 26, 12, 10, 6, 4, 2, '#edc090', true],
  [13, 26, 10, 10, 6, 5, 2, '#b67768', false],
  [-12, 38, 10, 9, 5, 4, 1, '#c99380', false],
  [12, 38, 10, 9, 7, 4, -1, '#e5b890', true],
]
houses.forEach(([x, z, w, d, h, r, t, c, hip], i) => {
  const a = (t * Math.PI) / 2
  place('Block', c, x, 0, z, w, h, d, a)
  place(
    hip ? 'Hip' : 'Gable',
    ['#4d597c', '#645674', '#414e6b'][i % 3],
    x,
    h,
    z,
    w + 0.85,
    r,
    d + 0.85,
    a,
  )
  solid(x, z, t % 2 ? d : w, t % 2 ? w : d)
})
for (const x of [-15, 15])
  for (const z of [-9, -3, 3, 9]) {
    place('Block', '#9f5847', x, 0, z, 3, 2.15, 4)
    place('Gable', '#b64142', x, 2.15, z, 3.65, 1.25, 4.6)
    solid(x, z, 3, 4)
  }
function pine(x: number, z: number, h: number) {
  const w = h * 0.46
  place('Fir', h > 8 ? '#3a6065' : '#527679', x, 0, z, w, h, w)
  if (Math.abs(x) < 22 && Math.abs(z) < 46) solid(x, z, w, w, true)
}
for (const [x, z, h] of [
  [-18, 17, 9],
  [17, 17, 7],
  [-18, -17, 7],
  [19, -19, 8],
  [-8, -22, 8],
  [6, -23, 6],
  [-6, 22, 7],
  [6, 23, 8.5],
  [-5, 31, 6],
  [5, 33, 7],
  [-6, -32, 6],
  [7, -37, 9],
])
  pine(x, z, h)
for (let i = 0; i < 130; i++) {
  const a = i * 2.4,
    r = 42 + 14 * Math.sin(i * 3.8) ** 2
  const x = Math.cos(a) * r,
    z = Math.sin(a) * r
  if (
    Math.abs(x) > 10 &&
    (Math.abs(x) > 33 || Math.abs(z) > 33) &&
    !(z > 30 && Math.abs(x) < 21)
  )
    pine(x, z, 6 + 8 * Math.cos(i) ** 2)
}

export const lamps: number[][] = []
export const benches: number[][] = []
for (const s of [-1, 1]) {
  for (const z of [-37, -27, -16, 16, 27, 39]) lamps.push([s * 3.61, z])
  for (const z of [-12, 0, 12]) lamps.push([s * 11.55, z])
  for (const z of [-13, 13]) benches.push([s * 9, z])
}
for (const [x, z] of lamps) solid(x, z, 0.62, 0.62, true)
for (const [x, z] of benches) solid(x, z, 2.42, 0.82)
for (const [x, z, , d, , , q] of houses) {
  solid(
    x + (Math.sin((q * Math.PI) / 2) * d) / 2,
    z + (Math.cos((q * Math.PI) / 2) * d) / 2,
    q % 2 ? 1.8 : 2.2,
    q % 2 ? 2.2 : 1.8,
  )
}
solid(-6, 13, 1.28, 1.28, true)
