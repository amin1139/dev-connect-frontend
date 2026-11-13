import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import axios from "axios";
import { addFeed } from "../utils/exploreSlice";
import UserCard from "./UserCard";
import CardStack from "./CardStack";

const Explore = () => {
  const feed = useSelector((store) => store.explore);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const getFeed = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:3000/feed", {
        withCredentials: true,
      });
      const users = Array.isArray(res.data) ? res.data : res.data?.data;
      dispatch(addFeed(users ?? []));
    } catch (err) {
      if (err.response?.status === 401) navigate("/login");
      else setError(err.response?.data?.message || "Could not load feed");
    }
  }, [dispatch, navigate]);

  useEffect(() => {
    if (feed || error) return;
    getFeed();
  }, [feed, error, getFeed]);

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

  const currentUser = feed[0];

  return (
    <div className="h-full p-3 sm:p-4">
      <CardStack users={feed} />
    </div>
  );
};

export default Explore;
