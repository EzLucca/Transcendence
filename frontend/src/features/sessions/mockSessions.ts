import type { Session } from "./sessionTypes";

// TODO: Replace with data from the sessions API.
export const mockSessions: Session[] = [
  {
    id: 1,
    sport: "Running",
    title: "Sunday long run",
    date: "2026-12-06",
    time: "10:00",
    location: "Kallio",
    description: "Easy pace, 10 km. Coffee after.",
    maxParticipants: 10,
    participants: 3
  },
  {
    id: 2,
    sport: "Climbing",
    title: "Bouldering after work",
    date: "2026-12-07",
    time: "18:00",
    location: "Kalasatama",
    maxParticipants: 6,
    participants: 5
  },
  {
    id: 3,
    sport: "Swim",
    title: "Early swim",
    date: "2026-12-09",
    time: "07:30",
    location: "Yrjönkatu",
    description: "50 min, all levels welcome.",
    maxParticipants: 4,
    participants: 1
  },
  {
    id: 4,
    sport: "Skate",
    title: "Skatepark session",
    date: "2026-12-10",
    time: "16:00",
    location: "Suvilahti",
    description: "Beginners welcome, bring a helmet.",
    maxParticipants: 8,
    participants: 2
  },
  {
    id: 5,
    sport: "Judo",
    title: "Open mat practice",
    date: "2026-12-11",
    time: "19:00",
    location: "Pasila",
    maxParticipants: 12,
    participants: 7
  },
  {
    id: 6,
    sport: "Gym",
    title: "Leg day buddies",
    date: "2026-12-12",
    time: "17:30",
    location: "Kamppi",
    description: "Squats and deadlifts",
    maxParticipants: 3,
    participants: 3
  },
  {
    id: 7,
    sport: "Cycling",
    title: "Coastal ride",
    date: "2026-12-13",
    time: "09:00",
    location: "Lauttasaari",
    description: "40 km",
    maxParticipants: 15,
    participants: 6
  },
  {
    id: 8,
    sport: "Other",
    title: "Yoga in the park",
    date: "2026-12-14",
    time: "11:00",
    location: "Kaivopuisto",
    maxParticipants: 20,
    participants: 9
  },
  {
    id: 9,
    sport: "Climbing",
    title: "Top rope for beginners",
    date: "2026-12-15",
    time: "18:30",
    location: "Herttoniemi",
    description: "Gear available to rent.",
    maxParticipants: 5,
    participants: 0
  }
];
