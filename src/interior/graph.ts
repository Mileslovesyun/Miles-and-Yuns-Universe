import plates from './plates.json'

// X and Z are castle-local coordinates. Floor IDs are independent of mesh order.
// Keep separate nodes for the central ridge, tower landings and the two wings.
export const levels = {
  ground: 0,
  garden: 0.32,
  upper: 4.15,
  wings: 7.3,
  core: 8.8,
  westLanding: 8.19,
  eastLanding: 6.28,
  attic: 12.5,
  lookout: 15.37,
  dome: 15.5275,
  northBalcony: 4.32,
  lowerBalcony: 4.175,
  upperBalcony: 8.815,
  bayBalcony: 8.82,
  westBalcony: 8.215,
  eastBalcony: 6.275,
}
type Floor = keyof typeof levels
type Waypoint = [x: number, z: number, open?: string]
type Location = { room: string; floor: string }
function node(room: string, floor: Floor, [x, z]: Waypoint) {
  return { room, floor, x, z, y: levels[floor] }
}

export function contains(x: number, z: number, polygon: number[][][]) {
  let result = false
  for (const ring of polygon) {
    let [u, v] = ring[ring.length - 1]
    for (const [a, b] of ring) {
      if (z > v !== z > b && x < ((a - u) * (z - v)) / (b - v) + u)
        result = !result
      u = a
      v = b
    }
  }
  return result
}

const west = [-9.65, 4.6] as const
const east = [10.3, 4.4] as const
type Centre = typeof west | typeof east
// The safe walking line is 78 cm from each spindle. A landing is entered
// radially through the last tread of its flight, never by jumping to a deck.
function polar([x, z]: Centre, sector: number, radius = 0.78): Waypoint {
  return [
    x + radius * Math.sin((sector * Math.PI) / 8),
    z + radius * Math.cos((sector * Math.PI) / 8),
  ]
}
function helix(tower: Centre, first: number, last: number) {
  const points: Waypoint[] = []
  for (let i = first - 0.5; i <= last - 0.5; i += 0.25) {
    const point = polar(tower, i)
    if (tower === east && i === 74.5) point[2] = 'Dome'
    points.push(point)
  }
  return points
}
const stops = {
  porch: node('Terrace', 'ground', [-5, 7.35]),
  '01': node('01', 'ground', [-5, 2.4]),
  '02': node('02', 'ground', [-3, -1.1]),
  '03': node('03', 'ground', [0, 2.4]),
  '04': node('04', 'ground', [5.7, -6.5]),
  '05': node('05', 'ground', [5.7, 2.2]),
  '06': node('06', 'ground', [13.55, -2.4]),
  '07': node('07', 'garden', [14.76, 4.4]),
  gardenEast: node('07', 'garden', [18.55, 3.3]),
  Bay: node('Bay', 'ground', [1.2, -11.45]),
  northEast: node('Terrace', 'ground', [4.21, -15.4]),
  north: node('Terrace', 'ground', [1.2, -15.4]),
  northWest: node('Terrace', 'ground', [-1.81, -15.4]),
  first: node('02', 'upper', [-3, -3.1]),
  '08': node('08', 'upper', [0, 2.25]),
  '09a': node('09a', 'upper', [-5.99, 2.25]),
  '09b': node('09b', 'upper', [-6, -2]),
  '10': node('10', 'upper', [13, -2]),
  '11': node('11', 'upper', [1.2, -6.5]),
  '12': node('12', 'upper', [1.2, -10]),
  second: node('02', 'core', [-3, -3.1]),
  '13': node('13', 'wings', [1, -7]),
  '14': node('14', 'wings', [13, -3]),
  '15': node('15', 'wings', [-5.2, -2]),
  '16G': node('16G', 'ground', polar(west, -0.5, 1.65)),
  '16U': node('16U', 'upper', polar(west, 23.5, 1.65)),
  '16B': node('16B', 'westLanding', polar(west, 46.5, 1.65)),
  '17G': node('17G', 'ground', polar(east, -0.5, 1.83)),
  '17U': node('17U', 'upper', polar(east, 23.5, 1.83)),
  '17B': node('17B', 'eastLanding', polar(east, 35.5, 1.83)),
  '17': node('17', 'dome', [8.55, 3.94]),
  '18S': node('18S', 'core', [0, 6.1]),
  '18': node('18', 'attic', [0.8, -9]),
  '19W': node('19W', 'attic', polar(west, 70.5, 1.65)),
  '19E': node('19E', 'attic', polar(east, 71.5, 1.83)),
  '20': node('20', 'lookout', polar(west, 88.5)),
  B15: node('B15', 'northBalcony', [1.2, -12.96]),
  B18: node('B18', 'lowerBalcony', [0, 7.85]),
  B19: node('B19', 'bayBalcony', [4, 5.75]),
  B20: node('B20', 'upperBalcony', [0, 7.85]),
  B25: node('B25', 'westBalcony', [-9.65, 7.49]),
  B27: node('B27', 'eastBalcony', [10.3, 7.57]),
}

type Stop = keyof typeof stops
function link(from: Stop, to: Stop, ...via: Waypoint[]) {
  return { from, to, via }
}
const links = [
  link('porch', '01', [-5, 7.3, 'D051']),
  link('01', '02', [-5, -1.1]),
  link('01', '03'),
  link('03', '05', [0, 2.2]),
  link('05', '04'),
  link('04', 'Bay', [1.2, -6.5]),
  link('Bay', 'northEast', [2.24, -12.52, 'D105']),
  link('Bay', 'north', [1.2, -12.83, 'D106']),
  link('Bay', 'northWest', [0.16, -12.52, 'D107']),
  link('05', '06', [5.7, -2.4]),
  link('06', '07', [13.55, 2.0], [14.76, 2.0, 'W087']),
  link('07', 'gardenEast', [14.76, 5.65], [16.6, 6.4], [18.55, 5.65]),
  link('02', 'first', [1.65, -1.1], [1.65, -3.1]),
  link('first', '09b', [-6, -3.1]),
  link('09b', '09a'),
  link('09a', '08'),
  link('08', 'B18', [0, 6.35, 'B18']),
  link('first', '11', [-3, -4.55], [1.2, -4.55]),
  link('11', '12'),
  link('12', 'B15', [1.2, -11, 'B15']),
  link('11', '10', [1.2, -4.55], [6, -4.55], [6, -2]),
  link('first', 'second', [-3, -1.1], [1.65, -1.1], [1.65, -3.1]),
  link(
    'second',
    '15',
    [-3.43, -3.1],
    [-3.43, 0.24],
    [-3.43, 3.45],
    [-5.2, 3.45],
  ),
  link('15', '13', [-5.2, -5.6], [1, -5.6]),
  link('13', '14', [5, -7], [5, -3]),
  link('second', '18S', [-3, 0.4], [-1.5, 0.4], [-1.5, 6.1]),
  link('18S', '18', [0, -0.95], [0.8, -0.95]),
  link('18S', 'B20', [0, 6.35, 'B20']),
  link('18S', 'B19', [2.08, 6.1], [2.08, 5.75, 'B19']),
  link(
    '01',
    '16G',
    [-7.95, 4.6],
    ...Array.from({ length: 40 }, (_, i) => polar(west, (39 - i) * 0.1, 1.67)),
  ),
  link('16G', '16U', ...helix(west, 0, 24)),
  link('16U', '16B', ...helix(west, 24, 47)),
  link('16B', 'B25', polar(west, 47, 1.65), [-9.65, 6.235, 'B25']),
  link('16B', '19W', ...helix(west, 47, 71)),
  link('19W', '20', ...helix(west, 71, 89)),
  link(
    '05',
    '17G',
    [8.47, 3.8],
    [8.47, 4.4],
    polar(east, -3, 1.83),
    polar(east, -2, 1.83),
    polar(east, -1, 1.83),
  ),
  link('17G', '17U', ...helix(east, 0, 24)),
  link('17U', '17B', ...helix(east, 24, 36)),
  link(
    '17B',
    'B27',
    polar(east, 34.5, 1.83),
    polar(east, 33.5, 1.83),
    polar(east, 32.5, 1.83),
    [10.3, 6.22, 'B27'],
  ),
  link('17B', '19E', ...helix(east, 36, 72)),
  link('19E', '17', ...helix(east, 72, 89), [9.66, 3.94]),
]

export const roomGraph = { stops, links }

const floorByHeight = new Map<number, Floor>(
  (['ground', 'upper', 'wings', 'core', 'attic'] as const).map((id) => [
    levels[id],
    id,
  ]),
)
const balconies: [Stop, number, number, number, number][] = [
  ['B15', -0.32, -13.52, 2.81, -12.08],
  ['B18', -1.44, 7.41, 1.44, 8.38],
  ['B19', 3.2, 4.72, 6.15, 7.74],
  ['B20', -2.22, 7.41, 2.22, 8.39],
  ['B25', -10.73, 6.98, -8.57, 7.95],
  ['B27', 9.21, 7.19, 11.39, 8.02],
]
export function identify(x: number, z: number, y: number): Location {
  for (const [id, x0, z0, x1, z1] of balconies) {
    const { room, floor, y: level } = stops[id]
    if (x >= x0 && x <= x1 && z >= z0 && z <= z1 && Math.abs(y - level) < 0.05)
      return { room, floor }
  }
  if (Math.abs(y - 0.32) < 0.01) return { room: '07', floor: 'garden' }
  if (Math.hypot(x - west[0], z - west[1]) <= 2.1) {
    if (Math.abs(y - 8.19) < 0.05) return { room: '16B', floor: 'westLanding' }
    if (y > 15.35) return { room: '20', floor: 'lookout' }
  }
  if (Math.hypot(x - east[0], z - east[1]) <= 2.5) {
    if (Math.abs(y - 6.28) < 0.05) return { room: '17B', floor: 'eastLanding' }
    if (y > 15.5) return { room: '17', floor: 'dome' }
  }
  const plate = plates.find((p) => Math.abs(p.level - y) < 0.05)
  if (plate) {
    const floor = floorByHeight.get(plate.level) ?? 'landing'
    for (const [room, parts] of Object.entries(plate.rooms)) {
      if (room !== '07' && parts?.some((g: number[][][]) => contains(x, z, g)))
        return { room, floor }
    }
    if (floor === 'ground' && (z > 6.205 || z < -13.64))
      return { room: 'Terrace', floor }
    return { room: 'Gallery', floor }
  }
  if (Math.hypot(x - west[0], z - west[1]) <= 1.31)
    return { room: '16', floor: 'westStair' }
  if (Math.hypot(x - east[0], z - east[1]) <= 1.31)
    return { room: '17S', floor: 'eastStair' }
  if (y > 8.8) return { room: '18S', floor: 'ridgeStair' }
  if (x < -2.88 && y > 7.3) return { room: '15S', floor: 'wingStair' }
  if (x > 14 && y < 0.32) return { room: '07S', floor: 'gardenStair' }
  return { room: '02', floor: 'grandStair' }
}
