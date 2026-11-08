import type { Conversation } from "./messageTypes";

// TODO: Replace these temporary values with real user and message data.
export const defaultChatId = "kaisaniemi-5k";
export const temporaryCurrentUser = "You";
export const temporaryMessageTime = "Now";

// TODO: Replace these temporary conversations with data from the backend.
export const mockChats: Conversation[] = [
  {
    id: "aino",
    name: "@aino",
    category: "friend",
    preview: "mika: Yes, Tuesday works",
    time: "18:07",
    info: "1-on-1 chat",
    messages: [
      { id: 1, sender: "@aino", text: "Hey! Are we still meeting Tuesday?" },
      { id: 2, sender: temporaryCurrentUser, text: "Yes, Tuesday works" }
    ]
  },
  {
    id: "eero",
    name: "@eero",
    category: "friend",
    preview: "Say hi",
    time: "18:07",
    info: "1-on-1 chat",
    messages: [{ id: 1, sender: "@eero", text: "Hey, how's it going?" }]
  },
  {
    id: "lotta",
    name: "@lotta",
    category: "friend",
    preview: "Early swim on Friday?",
    time: "18:08",
    info: "1-on-1 chat",
    messages: [
      { id: 1, sender: "@lotta", text: "Early swim on Friday?" },
      { id: 2, sender: temporaryCurrentUser, text: "Sounds good!" }
    ]
  },
  {
    id: "pekka",
    name: "@pekka",
    category: "friend",
    preview: "Say hi",
    time: "18:08",
    info: "1-on-1 chat",
    messages: [{ id: 1, sender: "@pekka", text: "Hey!" }]
  },
  {
    id: "mikko",
    name: "@mikko",
    category: "friend",
    preview: "Say hi",
    time: "18:08",
    info: "1-on-1 chat",
    messages: [{ id: 1, sender: "@mikko", text: "What's up?" }]
  },
  {
    id: defaultChatId,
    name: "Kaisaniemi 5K",
    category: "session",
    preview: "joni: Route is flat, easy pace",
    time: "17:42",
    info: "Session chat · 4 people",
    messages: [
      { id: 1, sender: "@sara", text: "See you at the gate" },
      { id: 2, sender: "@joni", text: "Route is flat, easy pace" }
    ]
  },
  {
    id: "nuuksio",
    name: "Sunday loop to Nuuksio",
    category: "session",
    preview: "lotta: Meet 08:45 at the fountain",
    time: "17:47",
    info: "Session chat · 5 people",
    messages: [
      { id: 1, sender: "@lotta", text: "Meet 08:45 at the fountain" },
      { id: 2, sender: "@eero", text: "I'll be there!" }
    ]
  },
  {
    id: "climbing",
    name: "Climbing community",
    category: "community",
    preview: "sara: I'm in. Beginner friendly please!",
    time: "18:03",
    info: "Community chat",
    messages: [
      {
        id: 1,
        sender: "@sara",
        text: "I'm in. Beginner friendly please!"
      },
      {
        id: 2,
        sender: "@joni",
        text: "We'll start with easy routes."
      }
    ]
  },
  {
    id: "skate",
    name: "Skate jam (last week)",
    category: "past",
    preview: "pekka: That was a great jam",
    time: "Mon",
    info: "Past session",
    messages: [{ id: 1, sender: "@pekka", text: "That was a great jam" }]
  },
  {
    id: "judo",
    name: "Judo intro (last week)",
    category: "past",
    preview: "eero: Same time next week?",
    time: "Mon",
    info: "Past session",
    messages: [{ id: 1, sender: "@eero", text: "Same time next week?" }]
  }
];
