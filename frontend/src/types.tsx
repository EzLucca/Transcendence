// Data stored for each user.
export interface User {
  id: number;
  firstname: string;
  lastname: string;
  username: string;
  email: string;
  dob: string;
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
  ID: number;
  Username: string;
  DayOfTheWeek: string;
  StartTime: string;
  EndTime: string;
}

export interface Sport {
  user_id: number;
  Username: string;
  SportName: string;
}
