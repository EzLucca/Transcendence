import Button from "../../components/ui/Button";
import type { Conversation } from "./messageTypes";

type ChatListProps = {
  mobileChatOpen: boolean;
  conversations: Conversation[];
  selectedConversationId: string;
  onSelectConversation: (id: string) => void;
  onClose: () => void;
};

const conversationGroups = [
  { title: "Friends · 1-on-1", category: "friend" },
  { title: "Your sessions · Group chats", category: "session" },
  { title: "Your communities", category: "community" },
  { title: "Past sessions", category: "past" }
] as const;

function ChatList({
  mobileChatOpen,
  conversations,
  selectedConversationId,
  onSelectConversation,
  onClose
}: ChatListProps) {
  return (
    <aside className={`${mobileChatOpen ? "hidden" : "flex"} w-full flex-col md:flex md:w-80`}>
      <div>
        <h2 id="messages-title">Messages</h2>
        <Button onClick={onClose}>Close</Button>
      </div>

      {conversationGroups.map((group) => {
        const chats = conversations.filter(
          (conversation) => conversation.category === group.category
        );

        return (
          <div key={group.category}>
            <div>{group.title}</div>

            {chats.map((chat) => {
              const isSelected = selectedConversationId === chat.id;

              return (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => onSelectConversation(chat.id)}
                  aria-pressed={isSelected}
                >
                  <span>
                    <span>{chat.name}</span>
                    <span>{chat.preview}</span>
                  </span>

                  <span>{chat.time}</span>
                </button>
              );
            })}
          </div>
        );
      })}

      <div>
        FRIENDS, SESSIONS AND COMMUNITIES. SESSION CHATS MOVE TO PAST 48H AFTER THE SESSION ENDS.
      </div>
    </aside>
  );
}

export default ChatList;
