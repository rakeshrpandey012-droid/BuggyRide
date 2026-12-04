export type SceneType = 'gate' | 'stop' | 'scooter' | 'seats' | 'route' | 'pin' | 'workplace' | 'fuelshare';

export interface CommuteScene {
  number: string;
  title: string;
  detail: string;
  art: SceneType;
  color: string;
}

export const commuteScenes: CommuteScene[] = [
  { number: '01 / 06', title: 'The gate', detail: 'A quick QR check, then you’re on your way.', art: 'gate', color: '#f4c57c' },
  { number: '02 / 06', title: 'The stop', detail: 'One familiar pickup point. A smoother start.', art: 'stop', color: '#95c5ac' },
  { number: '03 / 06', title: 'Two on a scooter', detail: 'Two riders, two helmets, and a spare helmet included.', art: 'scooter', color: '#e8a39b' },
  { number: '04 / 06', title: 'Free seats', detail: 'Make the empty seat count for someone.', art: 'seats', color: '#8eb4d1' },
  { number: '05 / 06', title: 'Same route', detail: 'Campus to town, shared one turn at a time.', art: 'route', color: '#c4b1df' },
  { number: '06 / 06', title: 'The PIN', detail: 'A four-digit check-in keeps pickup simple.', art: 'pin', color: '#9fc6b2' },
];
