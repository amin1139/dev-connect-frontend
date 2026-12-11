import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import axios from "axios";
import { addFeed, removeFeedUser, addMoreFeed } from "../utils/exploreSlice";
import CardStack from "./CardStack";
import { BASE_URL } from "../utils/constants";

const Explore = () => {
  const feed = useSelector((store) => store.explore);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const getFeed = useCallback(
    async (more = false) => {
      try {
        const res = await axios.get(`${BASE_URL}/feed`, {
          withCredentials: true,
        });
        const users = Array.isArray(res.data) ? res.data : res.data?.data;

        dispatch(more ? addMoreFeed(users ?? []) : addFeed(users ?? []));
      } catch (err) {
        if (err.response?.status === 401) navigate("/login");
        else if (!more)
          setError(err.response?.data?.message || "Could not load feed");
      }
    },
    [dispatch, navigate],
  );

  useEffect(() => {
    if (feed || error) return;
    getFeed();
  }, [feed, error, getFeed]);

  const feedLength = feed?.length;

  useEffect(() => {
    if (feedLength === 3) getFeed(true);
  }, [feedLength, getFeed]);

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 p-10">
        <p className="text-error">{error}</p>
        <button className="btn btn-primary btn-sm" onClick={() => setError("")}>
          Retry
        </button>
      </div>
    );
  }

  if (!feed) {
    return (
      <div className="flex justify-center p-10">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (feed.length === 0) {
    return (
      <p className="p-10 text-center text-base-content/60">
        No more developers to show.
      </p>
    );
  }

  const sendRequest = async (status, userId) => {
    if (sending) return;
    try {
      setSending(true);
      await axios.post(
        `${BASE_URL}/requests/${status}/${userId}`,
        {},
        { withCredentials: true },
      );
      dispatch(removeFeedUser(userId));
    } catch (err) {
      const code = err.response?.status;

      if (code === 401) {
        navigate("/login");
      } else if (code === 409) {
        // request pehle se exist karti hai, feed stale hai -> naya feed lao
        await getFeed();
      } else {
      }
    } finally {
      setSending(false);
    }
  };

  const currentUser = feed[0];

  return (
    <div className="h-full p-3 sm:p-4">
      <CardStack
        users={feed}
        disabled={sending}
        onLike={() => sendRequest("interested", currentUser._id)}
        onPass={() => sendRequest("ignored", currentUser._id)}
      />
    </div>
  );
};

export default Explore;
