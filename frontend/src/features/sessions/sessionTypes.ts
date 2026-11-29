export type Session = {
  id: number;
  sport: string;
  title: string;
  date: string; // "2026-12-06"
  time: string; // "10:00"
  location: string;
  description?: string;
  maxParticipants: number;
  participants: number;
};
