import { useState } from "react";
import ChatList from "./ChatList";
import type { Conversation } from "./messageTypes";
import { defaultChatId, mockChats, temporaryCurrentUser, temporaryMessageTime } from "./mockChats";
import OpenChat from "./OpenChat";

type MessagesPopupProps = {
  popup: "Create" | "Messages";
  onClose: () => void;
};

function MessagesPopup({ popup, onClose }: MessagesPopupProps) {
  const [conversations, setConversations] = useState<Conversation[]>(mockChats);

  const [selectedConversationId, setSelectedConversationId] = useState(defaultChatId);

  const [mutedChats, setMutedChats] = useState<string[]>([]);

  const [, setMobileChatOpen] = useState(false);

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
          preview: `${temporaryCurrentUser}: ${text}`,
          time: temporaryMessageTime,
          messages: [
            ...conversation.messages,
            {
              id: nextId,
              sender: temporaryCurrentUser,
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
        role="dialog"
        aria-modal="true"
        aria-labelledby="messages-title"
        onClick={(event) => event.stopPropagation()}
      >
        <ChatList
          conversations={conversations}
          selectedConversationId={selectedConversationId}
          onSelectConversation={handleSelectConversation}
          onClose={onClose}
        />

        <OpenChat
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
