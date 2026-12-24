import { useCallback, useEffect, useRef, useState } from "react";

function useChat(url) {
  const socketRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = new WebSocket(url);
    socketRef.current = socket;

    socket.onopen = () => setConnected(true);
    socket.onclose = () => setConnected(false);
    socket.onmessage = (event) => {
      const lines = event.data.split("\n");
      setMessages((prev) => [...prev, ...lines]);
    };

    return () => socket.close();
  }, [url]);

  const send = useCallback((text) => {
    const socket = socketRef.current;
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(text);
    }
  }, []);

  return { messages, connected, send };
}

export default function Chat() {
  const { messages, connected, send } = useChat("ws://localhost:8080/ws");
  const [draft, setDraft] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const text = draft.trim();
    if (text === "") {
      return;
    }
    send(text);
    setDraft("");
  }

  return (
    <div className="page-layout">
      {connected && <p className="label-text">Connected</p>}
      {!connected && <p className="label-text">Disconnected</p>}

      <ul className="body-text my-4">
        {messages.map((message, index) => (
          <li key={index}>{message}</li>
        ))}
      </ul>

      <form onSubmit={handleSubmit} className="option-list">
        <input
          className="field-input focus-ring px-3 py-2"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button
          type="submit"
          className="button-text focus-ring bg-highlight border-2 border-main-text px-4 py-3"
        >
          Send
        </button>
      </form>
    </div>
  );
}
