import type { FormEventHandler } from "react";
import Button from "../../components/ui/Button";
import type { Conversation } from "./messageTypes";

type OpenChatProps = {
  mobileChatOpen: boolean;
  conversation: Conversation | undefined;
  isMuted: boolean;
  onBack: () => void;
  onMute: () => void;
  onLeave: () => void;
  onClose: () => void;
  onSendMessage: FormEventHandler<HTMLFormElement>;
};

function OpenChat({
  mobileChatOpen,
  conversation,
  isMuted,
  onBack,
  onMute,
  onLeave,
  onClose,
  onSendMessage
}: OpenChatProps) {
  return (
    <div className={`${mobileChatOpen ? "flex" : "hidden"} min-w-0 flex-1 flex-col md:flex`}>
      {conversation ? (
        <>
          <header>
            <div>
              <button type="button" onClick={onBack} aria-label="Back to conversations">
                ←
              </button>

              <div>
                <h3>{conversation.name}</h3>
                <p>{conversation.info}</p>
              </div>
            </div>

            <div>
              <Button onClick={onMute}>{isMuted ? "Unmute" : "Mute"}</Button>

              {conversation.category !== "friend" && <Button onClick={onLeave}>Leave Chat</Button>}

              <Button onClick={onClose}>Close</Button>
            </div>
          </header>

          <div>
            {conversation.messages.map((message) => (
              <div key={message.id}>
                <span>{message.sender}</span>
                <div>{message.text}</div>
              </div>
            ))}
          </div>

          <form key={conversation.id} onSubmit={onSendMessage}>
            <input
              name="message"
              type="text"
              autoComplete="off"
              placeholder={`Message ${conversation.name}...`}
              aria-label="Message"
            />
            <Button>Send →</Button>
          </form>
        </>
      ) : (
        <div>Select a conversation</div>
      )}
    </div>
  );
}

export default OpenChat;
