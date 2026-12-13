import axios from "axios";
import { useEffect, useState } from "react";
import { BASE_URL } from "../utils/constants";
import ListSkeleton from "./Skeleton";
import { Users, Check, X, Inbox, MessageSquare } from "lucide-react";
import { Link } from "react-router";

const Avatar = ({ user }) =>
  user?.photoURL ? (
    <div className="avatar">
      <div className="w-14 rounded-full ring ring-primary ring-offset-2 ring-offset-base-100">
        <img src={user.photoURL} alt={user?.firstName} />
      </div>
    </div>
  ) : (
    <div className="avatar avatar-placeholder">
      <div className="w-14 rounded-full bg-neutral text-neutral-content">
        <span className="text-xl">{user?.firstName?.[0]?.toUpperCase()}</span>
      </div>
    </div>
  );

const EmptyState = ({ icon: Icon, text }) => (
  <div className="flex flex-col items-center gap-3 py-16 text-base-content/60">
    <Icon size={40} />
    <p>{text}</p>
  </div>
);

const Skills = ({ skills = [] }) => (
  <div className="mt-2 flex flex-wrap gap-1.5">
    {skills.slice(0, 4).map((s) => (
      <span key={s} className="badge badge-primary badge-soft badge-sm">
        {s}
      </span>
    ))}
    {skills.length > 4 && (
      <span className="badge badge-ghost badge-sm">+{skills.length - 4}</span>
    )}
  </div>
);

const UserRow = ({ user, actions, chatbtn }) => (
  <li className="flex items-center gap-4 rounded-box border border-base-content/10 bg-base-200/60 p-4 transition hover:border-primary/40 hover:bg-base-200">
    <Avatar user={user} />
    <div className="min-w-0 flex-1">
      <p className="truncate font-semibold">
        {user?.firstName} {user?.lastName}
      </p>
      <p className="line-clamp-2 text-sm text-base-content/70">
        {user?.bio || "No bio yet"}
      </p>
      <Skills skills={user?.skill} />
    </div>
    {chatbtn && (
      <Link to={`/chat/${user._id}`} state={{ user: user }}>
        <button
          className="btn btn-primary btn-sm"
          aria-label="Chat"
        >
          <MessageSquare size={16} />
        </button>
      </Link>
    )}
    {actions}
  </li>
);


const Friends = () => {
  const [friends, setFriends] = useState([]);
  const [requestList, setRequestList] = useState([]);
  const [currentSection, setCurrentSection] = useState("friends");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const friendList = async () => {
    try {
      setLoading(true);
      const list = await axios.get(`${BASE_URL}/user/friends`, {
        withCredentials: true,
      });
      setFriends(list.data.friends ?? []);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  const newRequest = async () => {
    try {
      setLoading(true);
      const list = await axios.get(`${BASE_URL}/user/requests/received`, {
        withCredentials: true,
      });
      setRequestList(list?.data?.data ?? []);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  const reviewRequest = async (status, requestId) => {
    try {
      await axios.post(
        `${BASE_URL}/requests/review/${status}/${requestId}`,
        {},
        { withCredentials: true },
      );
      // user sirf success hone par list se hataya jaayega
      setRequestList((prev) => prev.filter((r) => r._id !== requestId));
      showToast(
        "success",
        status === "accepted" ? "Request accepted" : "Request rejected",
      );
    } catch (err) {
      // error par list se user nahi hatega
      showToast(
        "error",
        err?.response?.data?.message || "Something went wrong",
      );
    }
  };

  useEffect(() => {
    if (currentSection === "newReq") {
      newRequest();
    } else {
      friendList();
    }
  }, [currentSection]);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 pb-24">
      <div role="tablist" className="tabs tabs-box mb-6">
        <button
          role="tab"
          className={`tab flex-1 ${currentSection === "friends" ? "tab-active" : ""}`}
          onClick={() => setCurrentSection("friends")}
        >
          Friend
        </button>
        <button
          role="tab"
          className={`tab flex-1 ${currentSection === "newReq" ? "tab-active" : ""}`}
          onClick={() => setCurrentSection("newReq")}
        >
          New request
        </button>
      </div>

      {loading ? (
        <ul>
          {[1, 2, 3].map((i) => {
            return (
              <li className="mb-4" key={i}>
                <ListSkeleton />
              </li>
            );
          })}
        </ul>
      ) : currentSection === "friends" ? (
        friends.length === 0 ? (
          <EmptyState icon={Users} text="No Friend Exprole to connect" />
        ) : (
          <ul className="space-y-3">
            {friends.map((f) => (
              <UserRow key={f._id} user={f} chatbtn={true} />
            ))}
          </ul>
        )
      ) : requestList.length === 0 ? (
        <EmptyState icon={Inbox} text="No Request" />
      ) : (
        <ul className="space-y-3">
          {requestList.map((r) => (
            <UserRow
              key={r._id}
              user={r.fromUserId}
              actions={
                <div className="flex shrink-0 gap-2">
                  <button
                    className="btn btn-circle btn-sm btn-success"
                    aria-label="Accept"
                    onClick={() => reviewRequest("accepted", r._id)}
                  >
                    <Check size={16} />
                  </button>
                  <button
                    className="btn btn-circle btn-sm btn-error btn-soft"
                    aria-label="Reject"
                    onClick={() => reviewRequest("rejected", r._id)}
                  >
                    <X size={16} />
                  </button>
                </div>
              }
              chatbtn={false}
            />
          ))}
        </ul>
      )}
      {toast && (
        <div className="toast toast-top toast-end z-50">
          <div
            className={`alert ${toast.type === "success" ? "alert-success" : "alert-error"}`}
          >
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Friends;
