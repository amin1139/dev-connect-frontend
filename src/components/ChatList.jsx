import axios from "axios";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { MessageCircle, Users, ChevronRight } from "lucide-react";
import { BASE_URL } from "../utils/constants";
import ListSkeleton from "./Skeleton";

const Avatar = ({ user }) =>
  user?.photoURL ? (
    <div className="avatar">
      <div className="w-12 rounded-full ring ring-primary ring-offset-2 ring-offset-base-100">
        <img src={user.photoURL} alt={user?.firstName} />
      </div>
    </div>
  ) : (
    <div className="avatar avatar-placeholder">
      <div className="w-12 rounded-full bg-neutral text-neutral-content">
        <span className="text-lg">{user?.firstName?.[0]?.toUpperCase()}</span>
      </div>
    </div>
  );

const ChatList = () => {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const friendList = async () => {
    try {
      setLoading(true);
      setError(false);
      const list = await axios.get(`${BASE_URL}/user/friends`, {
        withCredentials: true,
      });
      setFriends(list.data.friends ?? []);
    } catch (err) {
      console.error("Error fetching friend list:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    friendList();
  }, []);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 pb-24">
      <h2 className="mb-4 text-lg font-semibold">Chats</h2>

      {loading ? (
        <ul>
          {[1, 2, 3].map((i) => (
            <li className="mb-4" key={i}>
              <ListSkeleton />
            </li>
          ))}
        </ul>
      ) : error ? (
        <div role="alert" className="alert alert-error alert-soft">
          <span>Couldn't load your friends.</span>
          <button className="btn btn-sm" onClick={friendList}>
            Try again
          </button>
        </div>
      ) : friends.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-base-content/60">
          <Users size={40} />
          <p>No friends to chat with yet.</p>
          <Link to="/explore" className="btn btn-primary btn-sm">
            Find developers
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {friends.map((f) => (
            <li key={f._id}>
              <Link
                to={`/chat/${f._id}`}
                state={{ user: f }}
                className="flex items-center gap-4 rounded-box border border-base-content/10 bg-base-200/60 p-4 transition hover:border-primary/40 hover:bg-base-200"
              >
                <Avatar user={f} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {f.firstName} {f.lastName}
                  </p>
                  <p className="flex items-center gap-1 truncate text-sm text-base-content/70">
                    <MessageCircle size={14} className="shrink-0" />
                    <span className="truncate">Start a conversation</span>
                  </p>
                </div>
                <ChevronRight size={18} className="shrink-0 text-base-content/50" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ChatList;