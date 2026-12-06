import type { VehicleType } from '../types';

export interface VehicleOption {
  type: VehicleType;
  label: string;
  note: string;
  defaultModel: string;
  seats: number;
}

export const VEHICLE_OPTIONS: readonly VehicleOption[] = [
  {
    type: 'buggy',
    label: 'Solar E-Shuttle',
    note: 'Campus loop · all-weather',
    defaultModel: '6-Seat Solar E-Shuttle',
    seats: 6,
  },
  {
    type: 'bike',
    label: 'Commuter Bike',
    note: 'Pillion · spare helmet',
    defaultModel: 'Campus Commuter Motorcycle',
    seats: 1,
  },
  {
    type: 'car',
    label: 'Station Hatch',
    note: 'Exam · station runs',
    defaultModel: 'Shared Campus Hatchback',
    seats: 3,
  },
  {
    type: 'auto',
    label: 'Electric E-Auto',
    note: 'Shared three-wheeler',
    defaultModel: 'Electric Campus E-Auto',
    seats: 3,
  },
];
