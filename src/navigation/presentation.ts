// Use the collision system's room IDs so captions follow the supporting floor.
export const names: Readonly<Record<string, string>> = {
  '01': 'Entrance Hall',
  '02': 'Grand Staircase',
  '03': 'Drawing Room',
  '04': 'Hearth Lounge',
  '05': 'Royal Dining Room',
  '06': 'Kitchen',
  '07': 'Winter Garden',
  '07S': 'Garden Steps',
  '08': 'Royal Bedroom',
  '09a': 'Dressing Room',
  '09b': 'Private Bath',
  '10': 'Private Lounge',
  '11': 'Memory Gallery',
  '12': 'Memory Room',
  '13': 'Royal Library',
  '14': 'Private Study',
  '15': 'Christmas Room',
  '15S': 'West Stair',
  '16': 'Secret Tower Stair',
  '16G': 'Secret Tower',
  '16U': 'Secret Tower',
  '16B': 'West Landing',
  '17': 'Moon Observatory',
  '17G': 'Rotunda',
  '17U': 'Rotunda',
  '17B': 'East Landing',
  '17S': 'Observatory Stair',
  '18': 'Attic Archive',
  '18S': 'Ridge Passage',
  '19W': 'Tower Archive',
  '19E': 'Instrument Room',
  '20': 'Spire Lookout',
  B15: 'North Balcony',
  B18: 'Bedroom Balcony',
  B19: 'Garden Terrace',
  B20: 'Upper Balcony',
  B25: 'West Balcony',
  B27: 'East Balcony',
  Bay: 'North Alcove',
  Gallery: 'Gallery',
  Terrace: 'Castle Terrace',
}
export function winterLabel(minutes: number) {
  const label =
    minutes === 720
      ? 'DAY'
      : minutes === 1020
        ? 'SUNSET'
        : minutes === 1080
          ? 'EVENING'
          : minutes === 1380
            ? 'NIGHT'
            : String(Math.floor(minutes / 60)).padStart(2, '0') +
              ':' +
              String(minutes % 60).padStart(2, '0')
  return 'MOONPINE  /  WINTER ' + label
}
