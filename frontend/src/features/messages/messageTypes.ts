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
