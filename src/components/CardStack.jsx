import { Heart, X } from "lucide-react";
import UserCard from "./UserCard";

const STACK_SIZE = 3; // top card + 2 peeche

const CardStack = ({ users, onPass, onLike, disabled}) => ( 
  <div className="mx-auto flex h-full w-full max-w-md flex-col gap-3">
    {/* mt-6: peeche wale cards ke jhaankne ke liye upar jagah */}
    <div className="relative mt-6 min-h-0 flex-1">
      {users.slice(0, STACK_SIZE).map((user, i) => (
        <UserCard key={user._id} user={user} depth={i} />
      ))}
    </div>

    <div className="flex shrink-0 items-center justify-center gap-8">
      <button
        disabled={disabled}
        onClick={onPass}
        aria-label="Pass"
        className="btn btn-circle size-14 border-base-content/10 bg-base-200 text-error shadow-lg active:scale-90 sm:size-16"
      >
        <X size={28} strokeWidth={2.5} />
      </button>
      <button
        disabled={disabled}
        onClick={onLike}
        aria-label="Like"
        className="btn btn-circle btn-primary size-14 shadow-lg active:scale-90 sm:size-16"
      >
        <Heart size={26} fill="currentColor" />
      </button>
    </div>
  </div>
);

export default CardStack;