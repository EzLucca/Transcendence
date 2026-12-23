// Data stored for each user.
export interface User {
  id: number;
  firstname: string;
  lastname: string;
  username: string;
  email: string;
  dob: string;
  onboarding_completed: boolean;
}

export type ChatMessage = {
  id: number;
  sender: string;
  text: string;
};

export type Conversation = {
  id: string;
  name: string;
  category: "friend" | "session" | "community" | "past";
  preview: string;
  time: string;
  info: string;
  messages: ChatMessage[];
};

export interface Availability {
  user_id: number;
  user_name: string;
  slot_id: number;
  day: string;
  start_time: string;
  end_time: string;
}

export interface Sport {
  user_id: number;
  user_name: string;
  sport_name: string;
}
