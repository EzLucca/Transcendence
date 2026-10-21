import { useState } from "react";
import ButtonNav from "./ButtonNav.tsx";

type MessageFormProps = {
  popup: "Create" | "Messages";
  onClose: () => void;
};

type ChatMessage = {
  id: number;
  sender: string;
  text: string;
};

type Conversation = {
  id: string;
  name: string;
  category: "friend" | "session" | "community" | "past";
  preview: string;
  time: string;
  info: string;
  messages: ChatMessage[];
};

// should receive from backend
const initialConversations: Conversation[] = [
  {
    id: "aino",
    name: "@aino",
    category: "friend",
    preview: "mika: Yes, Tuesday works",
    time: "18:07",
    info: "1-on-1 chat",
    messages: [
      { id: 1, sender: "@aino", text: "Hey! Are we still meeting Tuesday?" },
      { id: 2, sender: "You", text: "Yes, Tuesday works" },
    ],
  },
  {
    id: "eero",
    name: "@eero",
    category: "friend",
    preview: "Say hi",
    time: "18:07",
    info: "1-on-1 chat",
    messages: [
      { id: 1, sender: "@eero", text: "Hey, how's it going?" },
    ],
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
      { id: 2, sender: "You", text: "Sounds good!" },
    ],
  },
  {
    id: "pekka",
    name: "@pekka",
    category: "friend",
    preview: "Say hi",
    time: "18:08",
    info: "1-on-1 chat",
    messages: [{ id: 1, sender: "@pekka", text: "Hey!" }],
  },
  {
    id: "mikko",
    name: "@mikko",
    category: "friend",
    preview: "Say hi",
    time: "18:08",
    info: "1-on-1 chat",
    messages: [{ id: 1, sender: "@mikko", text: "What's up?" }],
  },
  {
    id: "kaisaniemi-5k",
    name: "Kaisaniemi 5K",
    category: "session",
    preview: "joni: Route is flat, easy pace",
    time: "17:42",
    info: "Session chat · 4 people",
    messages: [
      { id: 1, sender: "@sara", text: "See you at the gate" },
      { id: 2, sender: "@joni", text: "Route is flat, easy pace" },
    ],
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
      { id: 2, sender: "@eero", text: "I'll be there!" },
    ],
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
        text: "I'm in. Beginner friendly please!",
      },
      {
        id: 2,
        sender: "@joni",
        text: "We'll start with easy routes.",
      },
    ],
  },
  {
    id: "skate",
    name: "Skate jam (last week)",
    category: "past",
    preview: "pekka: That was a great jam",
    time: "Mon",
    info: "Past session",
    messages: [
      { id: 1, sender: "@pekka", text: "That was a great jam" },
    ],
  },
  {
    id: "judo",
    name: "Judo intro (last week)",
    category: "past",
    preview: "eero: Same time next week?",
    time: "Mon",
    info: "Past session",
    messages: [
      { id: 1, sender: "@eero", text: "Same time next week?" },
    ],
  },
];

const conversationGroups = [
  { title: "Friends · 1-on-1", category: "friend" },
  { title: "Your sessions · Group chats", category: "session" },
  { title: "Your communities", category: "community" },
  { title: "Past sessions", category: "past" },
] as const;

function MessageFormSession({ popup, onClose }: MessageFormProps) {
  const [conversations, setConversations] =
    useState<Conversation[]>(initialConversations);

  const [selectedConversationId, setSelectedConversationId] =
    useState("kaisaniemi-5k");

  const [mutedChats, setMutedChats] = useState<string[]>([]);

  const [mobileChatOpen, setMobileChatOpen] = useState(false);

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedConversationId,
  );

  function handleSendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const text = String(formData.get("message") ?? "").trim();

    if (!text || !selectedConversation) return;

    setConversations((currentConversations) =>
      currentConversations.map((conversation) => {
        if (conversation.id !== selectedConversationId) {
          return conversation;
        }

        const nextId =
          Math.max(0, ...conversation.messages.map((message) => message.id)) +
          1;

        return {
          ...conversation,
          preview: `You: ${text}`,
          time: "Now",
          messages: [
            ...conversation.messages,
            {
              id: nextId,
              sender: "You",
              text,
            },
          ],
        };
      }),
    );

    form.reset();
  }

  function handleSelectConversation(id: string) {
    setSelectedConversationId(id);
    setMobileChatOpen(true);
  }

  function handleMute() {
    setMutedChats((current) =>
      current.includes(selectedConversationId)
        ? current.filter((id) => id !== selectedConversationId)
        : [...current, selectedConversationId],
    );
  }

  if (popup !== "Messages") return null;

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-3 sm:p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="messages-title"
        onClick={(event) => event.stopPropagation()}
        className="flex h-[85vh] max-h-[800px] min-h-0 w-full max-w-5xl overflow-hidden border-2 border-black bg-[#EFEFEA] shadow-[10px_10px_0_#C9503A]"
      >
        {/* Sidebar */}
        <aside
          className={`${
            mobileChatOpen ? "hidden" : "flex"
          } w-full shrink-0 flex-col overflow-y-auto md:flex md:w-[320px] md:border-r-2 md:border-black`}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b-2 border-black p-4 sm:p-4">
            <h2
              id="messages-title"
              className="font-mono text-2xl font-bold uppercase"
            >
              Messages
            </h2>
            <ButtonNav onClick={onClose}>Close</ButtonNav>
          </div>

          {/* Conversation groups */}
          {conversationGroups.map((group) => {
            const items = conversations.filter(
              (conversation) => conversation.category === group.category,
            );

            return (
              <div key={group.category}>
                <div className="border-b border-black/30 px-4 pb-2 pt-4 font-mono text-[10px] font-bold uppercase tracking-wider opacity-60">
                  {group.title}
                </div>

                {items.map((item) => {
                  const isSelected =
                    selectedConversationId === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectConversation(item.id)}
                      aria-pressed={isSelected}
                      className={`flex w-full items-start justify-between gap-2 border-b border-black/10 px-4 py-3 text-left transition-colors ${
                        isSelected
                          ? "bg-[#FFD400]"
                          : "hover:bg-[#FFD400]/60"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block font-mono text-sm font-bold">
                          {item.name}
                        </span>

                        <span className="mt-1 block truncate font-mono text-xs opacity-60">
                          {item.preview}
                        </span>
                      </span>

                      <span className="shrink-0 font-mono text-[10px] opacity-50">
                        {item.time}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}

          {/* Footer */}
          <div className="mt-auto border-t-2 border-dashed border-black p-4 font-mono text-[9px] leading-relaxed opacity-60">
            FRIENDS, SESSIONS AND COMMUNITIES. SESSION CHATS MOVE TO PAST 48H
            AFTER THE SESSION ENDS.
          </div>
        </aside>

        {/* Chat panel */}
        <div
          className={`${
            mobileChatOpen ? "flex" : "hidden"
          } min-h-0 min-w-0 flex-1 flex-col md:flex`}
        >
          {selectedConversation ? (
            <>
              {/* Chat header */}
              <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b-2 border-black p-3">
                <div className="flex min-w-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileChatOpen(false)}
                    aria-label="Back to conversations"
                    className="border-2 border-black bg-white px-3 py-2 font-mono text-xs font-bold hover:bg-[#FFD400] md:hidden"
                  >
                    ←
                  </button>

                  <div className="min-w-0">
                    <h3 className="truncate font-mono text-lg font-bold uppercase">
                      {selectedConversation.name}
                    </h3>

                    <p className="mt-1 font-mono text-[10px] uppercase tracking-wider opacity-60">
                      {selectedConversation.info}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <ButtonNav onClick={handleMute}>
                    {mutedChats.includes(selectedConversationId)
                      ? "Unmute"
                      : "Mute"}
                  </ButtonNav>

                  {selectedConversation.category !== "friend" && (
                    <ButtonNav
                      onClick={() => {
                        setConversations((current) =>
                          current.filter(
                            (conversation) =>
                              conversation.id !== selectedConversationId,
                          ),
                        );

                        const nextConversation = conversations.find(
                          (conversation) =>
                            conversation.id !== selectedConversationId,
                        );

                        if (nextConversation) {
                          setSelectedConversationId(nextConversation.id);
                        }

                        setMobileChatOpen(false);
                      }}
                    >
                      Leave Chat
                    </ButtonNav>
                  )}

                  <ButtonNav onClick={onClose}>Close</ButtonNav>
                </div>
              </header>

              {/* Messages */}
              <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 sm:p-5">
                {selectedConversation.messages.map((message) => {
                  const isOwnMessage = message.sender === "You";

                  return (
                    <div
                      key={message.id}
                      className={`flex max-w-[85%] flex-col ${
                        isOwnMessage ? "self-end" : "self-start"
                      }`}
                    >
                      <span className="mb-1 font-mono text-[10px] opacity-60">
                        {message.sender}
                      </span>

                      <div
                        className={`border-2 border-black px-4 py-3 font-mono text-sm shadow-[3px_3px_0_#0A0A0A] ${
                          isOwnMessage ? "bg-[#FFD400]" : "bg-white"
                        }`}
                      >
                        {message.text}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Send message */}
              <form
                key={selectedConversationId}
                onSubmit={handleSendMessage}
                className="flex shrink-0 gap-2 border-t-2 border-black p-3 sm:p-4"
              >
                <input
                  name="message"
                  type="text"
                  autoComplete="off"
                  placeholder={`Message ${selectedConversation.name}...`}
                  aria-label="Message"
                  className="min-w-0 flex-1 border-2 border-black bg-white px-3 py-3 font-mono text-xs outline-none placeholder:text-black/40 focus:bg-[#FFD400]"
                />
                <ButtonNav color="black">
                      Send →
                </ButtonNav>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-5 font-mono text-sm">
              Select a conversation
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default MessageFormSession;
