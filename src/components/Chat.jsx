import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { ArrowLeft, Send, MessageCircle } from "lucide-react";
import { useSelector } from "react-redux";
import { createSocketConnection } from "../utils/socket";
import { BASE_URL } from "../utils/constants";

const formatTime = (date) =>
  new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const Avatar = ({ user }) =>
  user?.photoURL ? (
    <div className="avatar">
      <div className="w-10 rounded-full ring ring-primary ring-offset-2 ring-offset-base-100">
        <img src={user.photoURL} alt={user?.firstName} />
      </div>
    </div>
  ) : (
    <div className="avatar avatar-placeholder">
      <div className="w-10 rounded-full bg-neutral text-neutral-content">
        <span>{user?.firstName?.[0]?.toUpperCase() ?? "?"}</span>
      </div>
    </div>
  );

const Chat = () => {
  const { targetUser } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  // target user ki details (naam + photo)
  const [target, setTarget] = useState(location.state?.user ?? null);

  const listRef = useRef(null);
  const socketRef = useRef(null);
  const user = useSelector((store) => store.user);
  const userId = user?._id;

  const isValidTarget = target?._id === targetUser;

  useEffect(() => {
    if (userId && targetUser === userId) navigate("/chat", { replace: true });
  }, [userId, targetUser]);

  useEffect(() => {
    if (!userId || !isValidTarget) return;

    const getMessages = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/chat/${targetUser}`, {
          withCredentials: true,
        });

        setMessages(
          (res.data.messages ?? []).map((m) => ({
            id: m._id,
            text: m.text,
            mine: m.senderId === userId,
            time: m.time ?? m.createdAt,
          })),
        );
      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    };

    getMessages();
  }, [userId, targetUser]);

  // target user ki details (naam + photo)
  useEffect(() => {
    if (target?._id === targetUser) return;

    axios
      .get(`${BASE_URL}/user/friends`, { withCredentials: true })
      .then((res) => {
        const found = (res.data.friends ?? []).find(
          (f) => f._id === targetUser,
        );

        if (!found) {
          navigate("/chat", { replace: true });
          return;
        }
        
        setTarget(found);
      })
      .catch((err) => console.error("Error fetching chat user:", err));
  }, [targetUser]);

  useEffect(() => {
    if (!userId || !isValidTarget) return;

    const socket = createSocketConnection();
    socketRef.current = socket;

    socket.emit("joinChat", { userId, targetUser });

    socket.on("receiveMessage", ({ senderId, text, time }) => {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          text,
          mine: senderId === userId,
          time: time ?? Date.now(),
        },
      ]);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [userId, targetUser]);

  // sirf message list ko scroll karo, poore page ko nahi
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !socketRef.current) return;

    const id = crypto.randomUUID();

    // turant screen par dikhao

    setMessages((prev) => [
      ...prev,
      { id, text: trimmed, mine: true, time: Date.now(), status: "sending" },
    ]);
    setText("");

    socketRef.current.emit(
      "sendMessage",
      { userId, targetUser, text: trimmed },
      (res) => {
        // server ka jawab aane par status update
        setMessages((prev) =>
          prev.map((m) =>
            m.id === id ? { ...m, status: res?.ok ? "sent" : "failed" } : m,
          ),
        );
      },
    );
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-10rem)] w-full max-w-2xl flex-col overflow-hidden px-4 py-3">
      {/* Header: fixed, scroll nahi hota */}
      <header className="flex shrink-0 items-center gap-3 rounded-box border border-base-content/10 bg-base-200 p-3">
        <button
          className="btn btn-ghost btn-circle btn-sm"
          aria-label="Go back"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={18} />
        </button>

        <Avatar user={target} />

        <p className="min-w-0 flex-1 truncate font-semibold">
          {target ? `${target.firstName} ${target.lastName ?? ""}` : "Chat"}
        </p>
      </header>

      {/* Messages: sirf ye scroll hota hai */}
      <div
        ref={listRef}
        className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-box bg-base-100 px-2 py-3"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-base-content/60">
            <MessageCircle size={40} />
            <p>No messages yet. Say hi!</p>
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`chat ${m.mine ? "chat-end" : "chat-start"}`}
            >
              <div
                className={`chat-bubble ${m.mine ? "chat-bubble-primary" : ""}`}
              >
                {m.text}
              </div>
              <div className="chat-footer text-xs opacity-60">
                {formatTime(m.time)}
                {m.status === "sending" && " · Sending..."}
                {m.status === "sent" && " · Sent"}
                {m.status === "failed" && (
                  <span className="text-error"> · Failed to send</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={sendMessage}
        className="mt-3 flex shrink-0 items-center gap-2"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message"
          className="input input-bordered flex-1"
          aria-label="Message"
        />
        <button
          type="submit"
          className="btn btn-primary btn-circle"
          aria-label="Send message"
          disabled={!text.trim()}
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};

export default Chat;
