import { it, expect } from 'vitest'
import { roomGraph } from '../src/interior/graph'
import { names, winterLabel } from '../src/navigation/presentation'

it('names all 42 walk stops without exposing survey IDs', () => {
  const stops = Object.values(roomGraph.stops)
  expect(stops).toHaveLength(42)
  for (const stop of stops) expect(names[stop.room]).toMatch(/^[A-Za-z ]+$/)
})
it('labels the four presets and manual times including midnight', () => {
  expect(
    [720, 1020, 1080, 1380, 0, 489, 1439].map((v) =>
      winterLabel(v).split(' ').pop(),
    ),
  ).toEqual(['DAY', 'SUNSET', 'EVENING', 'NIGHT', '00:00', '08:09', '23:59'])
})
