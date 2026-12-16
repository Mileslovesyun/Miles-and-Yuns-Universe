import { groundLevel } from './navigation/walk'

export type StudyView = {
  name: string
  eye: [number, number, number]
  target: [number, number, number]
  fov: number
  // Elevated cameras use an adjacent safe ground position when entering Walk.
  walkAt?: [number, number]
}
const foot = (
  name: string,
  x: number,
  z: number,
  target: StudyView['target'],
  fov = 60,
): StudyView => ({
  name,
  eye: [x, groundLevel(x, z) + 1.65, z],
  target,
  fov,
})
export const castleViews: StudyView[] = [
  {
    name: 'Moonpine Castle',
    eye: [72.2, 28.6, -167.42],
    target: [47.85, 30.45, -211.05],
    fov: 24.55,
    walkAt: [30, -212],
  },
  foot('Village sightline', 0, -14, [35, 37, -245], 42),
  foot('Western overlook', -10, -105, [35, 35, -245], 30),
  foot('Stone bridge', 30, -174, [36, 31, -245], 43),
  foot('Pond terrace', 37, -212, [38, 31, -241], 60),
  foot('Entrance stair', 30, -218, [30, 28.7, -237], 65),
  foot('Glass conservatory', 50, -231.7, [51.6, 28.1, -241], 65),
  {
    name: 'East elevation',
    eye: [96, 37, -244],
    target: [39, 32, -244],
    fov: 43,
    walkAt: [58.25, -241],
  },
  {
    name: 'North elevation',
    eye: [39, 42, -323],
    target: [39, 32, -245],
    fov: 31,
    walkAt: [36, -262],
  },
  {
    name: 'West elevation',
    eye: [-19, 38, -245],
    target: [36, 32, -245],
    fov: 43,
    walkAt: [20, -244],
  },
  {
    name: 'South elevation',
    eye: [39, 34, -185],
    target: [39, 32, -245],
    fov: 39,
    walkAt: [30, -215],
  },
  {
    name: 'Site overview',
    eye: [101, 88, -175],
    target: [37, 23, -233],
    fov: 46,
    walkAt: [30, -212],
  },
  {
    name: 'Bridge profile',
    eye: [-35, 43, -178],
    target: [32, 22, -211],
    fov: 48,
    walkAt: [30, -179],
  },
  {
    name: 'West spire and great hall',
    eye: [28, 32, -213],
    target: [31, 35, -238],
    fov: 58,
    walkAt: [30, -213],
  },
]
