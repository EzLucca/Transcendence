import { useState } from "react";
import ChatList from "./ChatList";
import type { Conversation } from "./messageTypes";
import { mockChats } from "./mockChats";
import OpenChat from "./OpenChat";

type MessagesPopupProps = {
  popup: "Create" | "Messages";
  onClose: () => void;
};

function MessagesPopup({ popup, onClose }: MessagesPopupProps) {
  const [conversations, setConversations] = useState<Conversation[]>(mockChats);

  const [selectedConversationId, setSelectedConversationId] = useState("kaisaniemi-5k");

  const [mutedChats, setMutedChats] = useState<string[]>([]);

  const [mobileChatOpen, setMobileChatOpen] = useState(false);

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedConversationId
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

        const nextId = Math.max(0, ...conversation.messages.map((message) => message.id)) + 1;

        return {
          ...conversation,
          preview: `You: ${text}`,
          time: "Now",
          messages: [
            ...conversation.messages,
            {
              id: nextId,
              sender: "You",
              text
            }
          ]
        };
      })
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
        : [...current, selectedConversationId]
    );
  }

  function handleLeaveChat() {
    setConversations((current) =>
      current.filter((conversation) => conversation.id !== selectedConversationId)
    );

    const nextConversation = conversations.find(
      (conversation) => conversation.id !== selectedConversationId
    );

    if (nextConversation) {
      setSelectedConversationId(nextConversation.id);
    }

    setMobileChatOpen(false);
  }

  if (popup !== "Messages") return null;

  return (
    <div onClick={onClose}>
      <section
        className="flex"
        role="dialog"
        aria-modal="true"
        aria-labelledby="messages-title"
        onClick={(event) => event.stopPropagation()}
      >
        <ChatList
          mobileChatOpen={mobileChatOpen}
          conversations={conversations}
          selectedConversationId={selectedConversationId}
          onSelectConversation={handleSelectConversation}
          onClose={onClose}
        />

        <OpenChat
          mobileChatOpen={mobileChatOpen}
          conversation={selectedConversation}
          isMuted={mutedChats.includes(selectedConversationId)}
          onBack={() => setMobileChatOpen(false)}
          onMute={handleMute}
          onLeave={handleLeaveChat}
          onClose={onClose}
          onSendMessage={handleSendMessage}
        />
      </section>
    </div>
  );
}

export default MessagesPopup;
