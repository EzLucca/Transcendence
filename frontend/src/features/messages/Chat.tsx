import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Button from "@/components/ui/Button";
import { useAuth } from "@/features/users/AuthProvider";

type Friend = { id: number; username: string };
type DirectMessage = {
  id: number;
  sender_id: number;
  receiver_id: number;
  body: string;
  created_at: number;
};

function mergeMessages(current: DirectMessage[], incoming: DirectMessage[]) {
  const byId = new Map(current.map((message) => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) => a.created_at - b.created_at || a.id - b.id);
}

function StatusDot({ online }: { online: boolean }) {
  return (
    <span
      role="img"
      aria-label={online ? "Online" : "Offline"}
      title={online ? "Online" : "Offline"}
      className={`inline-block size-2.5 shrink-0 rounded-full ${online ? "bg-online" : "bg-offline"}`}
    />
  );
}

export default function Chat() {
  const { user, loading } = useAuth();
  const userId = user?.id;
  const [friends, setFriends] = useState<Friend[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [messagesByFriend, setMessagesByFriend] = useState<Record<number, DirectMessage[]>>({});
  const [draft, setDraft] = useState("");
  const [connected, setConnected] = useState(false);
  const [onlineIds, setOnlineIds] = useState<Set<number>>(new Set());
  const [error, setError] = useState("");
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (loading || userId === undefined) return;
    let active = true;
    fetch("/api/friends")
      .then(async (response) => {
        if (!response.ok) throw new Error();
        return (await response.json()) as Friend[];
      })
      .then((list) => {
        if (!active) return;
        setFriends(list);
        setSelectedId((current) =>
          current !== null && list.some((friend) => friend.id === current)
            ? current
            : (list[0]?.id ?? null)
        );
        setError("");
      })
      .catch(() => {
        if (active) setError("Failed to load friends");
      });
    return () => {
      active = false;
    };
  }, [userId, loading]);

  useEffect(() => {
    if (userId === undefined) return;
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const socket = new WebSocket(`${protocol}//${window.location.host}/ws`);
    socketRef.current = socket;
    socket.onopen = () => setConnected(true);
    socket.onclose = () => setConnected(false);
    socket.onmessage = (event) => {
      let data: DirectMessage & { type?: string; user_id?: number; online?: boolean };
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      if (data.type === "presence" && data.user_id !== undefined) {
        const id = data.user_id;
        setOnlineIds((current) => {
          const next = new Set(current);
          if (data.online) next.add(id);
          else next.delete(id);
          return next;
        });
        return;
      }
      const message = data;
      const friendId = message.sender_id === userId ? message.receiver_id : message.sender_id;
      setMessagesByFriend((current) => ({
        ...current,
        [friendId]: mergeMessages(current[friendId] ?? [], [message])
      }));
    };
    return () => {
      socket.close();
      socketRef.current = null;
      setConnected(false);
      setOnlineIds(new Set());
      setMessagesByFriend({});
      setSelectedId(null);
    };
  }, [userId]);

  useEffect(() => {
    if (selectedId === null || !friends.some((friend) => friend.id === selectedId)) return;
    let active = true;
    fetch(`/api/messages/${selectedId}`)
      .then(async (response) => {
        if (!response.ok) throw new Error();
        return (await response.json()) as DirectMessage[];
      })
      .then((list) => {
        if (active) {
          setMessagesByFriend((current) => ({
            ...current,
            [selectedId]: mergeMessages(current[selectedId] ?? [], list)
          }));
        }
      })
      .catch(() => {
        if (active) setError("Failed to load messages");
      });
    return () => {
      active = false;
    };
  }, [selectedId, friends]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = draft.trim();
    if (selectedId === null || !body || socketRef.current?.readyState !== WebSocket.OPEN) return;
    socketRef.current.send(JSON.stringify({ to: selectedId, body }));
    setDraft("");
  }

  const visibleFriends = userId === undefined ? [] : friends;
  const selectedFriend = visibleFriends.find((friend) => friend.id === selectedId);
  const messages = selectedId === null ? [] : (messagesByFriend[selectedId] ?? []);
  const statusError =
    !loading && userId === undefined ? "Please log in to chat with friends." : error;

  return (
    <main className="page-layout">
      <h1 className="page-title">Messages</h1>
      <p className="label-text mt-2">{connected ? "Connected" : "Disconnected"}</p>
      {statusError && (
        <p className="mt-4 text-error" role="alert">
          {statusError}
        </p>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-[18rem_1fr]">
        <section className="rounded-box bg-content-bg p-4" aria-label="Friends">
          <h2 className="label-text mb-4">Friends · 1-on-1</h2>
          {visibleFriends.length === 0 ? (
            <p className="body-text">No accepted friends yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {visibleFriends.map((friend) => {
                const last = messagesByFriend[friend.id]?.at(-1);
                const isSelected = friend.id === selectedId;
                const highlight = isSelected ? "bg-highlight" : "";
                return (
                  <li key={friend.id}>
                    <Button
                      className={`w-full justify-start text-left ${highlight}`}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedId(friend.id)}
                    >
                      <span className="flex w-full flex-col gap-1">
                        <span className="flex items-center gap-2">
                          <StatusDot online={onlineIds.has(friend.id)} />
                          <span>@{friend.username}</span>
                        </span>
                        {last && (
                          <span className="label-text truncate font-normal normal-case">
                            {last.body}
                          </span>
                        )}
                      </span>
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section
          className="rounded-box flex min-h-96 flex-col bg-content-bg p-4"
          aria-label="Conversation"
        >
          {selectedFriend ? (
            <>
              <h2 className="intro-text mb-4 flex items-center gap-2">
                <StatusDot online={onlineIds.has(selectedFriend.id)} />@{selectedFriend.username}
              </h2>
              <ul className="flex flex-1 flex-col gap-3 overflow-y-auto">
                {messages.map((message) => {
                  const fromMe = message.sender_id === userId;
                  const bubble = fromMe ? "self-end bg-highlight" : "self-start bg-page-bg";
                  return (
                    <li key={message.id} className={`max-w-[80%] rounded-box px-3 py-2 ${bubble}`}>
                      <span className="label-text block">
                        {fromMe ? "You" : `@${selectedFriend.username}`}
                      </span>
                      <span className="body-text break-words">{message.body}</span>
                    </li>
                  );
                })}
              </ul>
              <form onSubmit={handleSubmit} className="option-list mt-4">
                <input
                  className="field-input focus-ring min-h-11 flex-1 px-3"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder={`Message @${selectedFriend.username}...`}
                  aria-label="Message"
                  maxLength={2000}
                />
                <Button type="submit" disabled={!connected}>
                  Send
                </Button>
              </form>
            </>
          ) : (
            <p className="body-text">Choose a friend to start chatting.</p>
          )}
        </section>
      </div>
    </main>
  );
}
