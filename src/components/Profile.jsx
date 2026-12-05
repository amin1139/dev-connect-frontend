import { useSelector } from "react-redux";
import { Link } from "react-router";
import { Mail, Cake, User, Pencil } from "lucide-react";
import { FALLBACK_AVATAR } from "../utils/constants";

const capitalize = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-base-content/10 bg-base-200/50 p-4">
      <div className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-base-content/60">{label}</p>
        <p className="truncate text-sm font-semibold">{value || "Not added"}</p>
      </div>
    </div>
  );
}

const Profile = () => {
  const user = useSelector((store) => store.user);

  if (!user) {
    return (
      <div className="flex justify-center p-10">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  const fullName = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
  const skills = Array.isArray(user.skill) ? user.skill : [];

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 pb-24">
      <div className="overflow-hidden rounded-2xl border border-base-content/10 bg-base-100">
        {/* banner */}
        <div className="h-28 bg-linear-to-r from-primary/40 to-secondary/30" />

        <div className="-mt-14 px-6 pb-6">
          {/* avatar + edit button */}
          <div className="flex items-end justify-between">
            <div className="size-28 overflow-hidden rounded-full bg-base-300 ring-4 ring-base-100">
              <img
                alt={fullName}
                src={user.photoURL || FALLBACK_AVATAR}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_AVATAR;
                }}
                className="size-full object-cover"
              />
            </div>

            <Link
              to="/profile/edit"
              className="btn btn-primary btn-sm rounded-full px-5"
            >
              <Pencil size={14} />
              Edit profile
            </Link>
          </div>

          {/* name */}
          <h1 className="mt-4 break-words text-2xl font-bold">
            {fullName || "Your name"}
          </h1>

          {/* bio */}
          <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-base-content/80">
            {user.bio || "No bio added yet."}
          </p>

          {/* details */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <InfoRow icon={Mail} label="Email" value={user.email} />
            <InfoRow
              icon={Cake}
              label="Age"
              value={user.age ? `${user.age} years` : ""}
            />
            <InfoRow icon={User} label="Gender" value={capitalize(user.gender)} />
          </div>

          {/* skills */}
          <div className="mt-6">
            <h2 className="mb-3 text-sm font-bold">Skills</h2>
            {skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span
                    key={s}
                    className="badge badge-primary badge-soft px-3 py-3"
                  >
                    {s}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-base-content/60">No skills added yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;