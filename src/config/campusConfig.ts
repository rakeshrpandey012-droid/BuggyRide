export interface CampusGate {
  id: string;
  name: string;
  parkingZone: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  description: string;
}

export interface BuggyRoute {
  id: string;
  name: string;
  from: string;
  to: string;
  frequencyMinutes: number;
  fareInr: number;
  isCovered: boolean;
  distanceKm: number;
  coordinates: [number, number][];
}

export const CAMPUS_CONFIG = {
  universityName: "Amrapali University",
  universityShortName: "Amrapali Univ • Haldwani",
  universityCity: "Haldwani, Nainital, Uttarakhand",
  allowedEmailDomains: ["@amrapali.ac.in", "@edu.in", ".edu", ".ac.in"],
  rollNumberPattern: /^[0-9]{7,10}$/,
  rollNumberHint: "7 to 10 digits university enrollment (e.g. 21041042)",
  rtoPrefix: "UK-04-", // Haldwani RTO prefix
  defaultCoordinates: {
    lat: 29.2225,
    lng: 79.4395,
  },
  campusGates: [
    {
      id: "GATE-1",
      name: "Amrapali Main Gate & Outer Two-Wheeler Lot",
      parkingZone: "Outer Two-Wheeler Lot - Kaladhungi Road",
      lat: 29.2225,
      lng: 79.4395,
      radiusMeters: 120,
      description: "Primary University Gate on Kaladhungi Road, Shiksha Nagar with designated helmet checkout"
    },
    {
      id: "GATE-2",
      name: "Engineering & Polytechnic Block Gate",
      parkingZone: "Faculty & Four-Wheeler North Bay",
      lat: 29.2238,
      lng: 79.4410,
      radiusMeters: 90,
      description: "Fast-exit lane for Engineering laboratories and university bus terminal"
    },
    {
      id: "GATE-3",
      name: "Amrapali Residential Hostel & Sports Complex",
      parkingZone: "Hostel Covered Cycle & Bike Shed",
      lat: 29.2210,
      lng: 79.4380,
      radiusMeters: 100,
      description: "Direct gate to boys/girls hostel blocks & student cafeteria"
    }
  ] as CampusGate[],
  popularStops: [
    "Amrapali University Main Gate",
    "Kaladhungi Road",
    "Lamachaur Chowk",
    "Kusumkhera Crossing",
    "Tikonia Chouraha (Central Haldwani)",
    "Haldwani Bus Stand",
    "Haldwani Railway Station & Bus Stand",
    "Kathgodam Railway Station",
    "Mukhani Chauraha",
    "Heera Nagar Cafe Hub"
  ],
  officialBuggyRoutes: [
    {
      id: "BUGGY-1",
      name: "Amrapali Main Gate ⇄ Lamachaur Chowk Shuttle",
      from: "Amrapali University Main Gate",
      to: "Lamachaur Chowk",
      frequencyMinutes: 10,
      fareInr: 15,
      isCovered: true,
      distanceKm: 2.1,
      coordinates: [
        [29.2225, 79.4395],
        [29.2245, 79.4470],
        [29.2268, 79.4545]
      ]
    },
    {
      id: "BUGGY-2",
      name: "Amrapali Campus ⇄ Kusumkhera Corridor",
      from: "Amrapali University Main Gate",
      to: "Kusumkhera Crossing",
      frequencyMinutes: 15,
      fareInr: 25,
      isCovered: true,
      distanceKm: 5.4,
      coordinates: [
        [29.2225, 79.4395],
        [29.2268, 79.4545],
        [29.2240, 79.4720],
        [29.2215, 79.4895]
      ]
    },
    {
      id: "BUGGY-3",
      name: "Amrapali ⇄ Haldwani Railway Station Express",
      from: "Amrapali University Main Gate",
      to: "Haldwani Railway Station & Bus Stand",
      frequencyMinutes: 20,
      fareInr: 35,
      isCovered: true,
      distanceKm: 9.4,
      coordinates: [
        [29.2225, 79.4395],
        [29.2268, 79.4545],
        [29.2215, 79.4895],
        [29.2183, 79.5130],
        [29.2144, 79.5222]
      ]
    }
  ] as BuggyRoute[],
  dailyGatePassQuota: 2,
};
