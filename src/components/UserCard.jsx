import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

const VISIBLE_SKILLS = 3;
const STEP = 14; // px: har peeche wala card itna upar jhaankta hai
const SHRINK = 0.05; // har level par itna chhota

const Chip = ({ children, className = "" }) => (
  <span className={`rounded-full px-3 py-1 text-xs font-medium ${className}`}>
    {children}
  </span>
);

// depth 0 = top card, 1 / 2 = peeche wale cards
const UserCard = ({ user, depth = 0 }) => {
  const [expanded, setExpanded] = useState(false);
  const cardRef = useRef(null);
  const sheetRef = useRef(null);

  useEffect(() => {
    if (sheetRef.current) sheetRef.current.inert = !expanded;
  }, [expanded]);


  useEffect(() => {
    if (cardRef.current) cardRef.current.inert = depth > 0;
  }, [depth]);

  if (!user) return null;

  const { firstName, photoURL, bio } = user;
  const skill = Array.isArray(user.skill) ? user.skill : [];
  const extra = skill.length - VISIBLE_SKILLS;
  const hasDetails = Boolean(bio) || skill.length > 0;

  return (
    <article
      ref={cardRef}
      style={{
        transform: `translateY(${-depth * STEP}px) scale(${1 - depth * SHRINK})`,
        zIndex: 10 - depth,
      }}
      className={`absolute inset-0 origin-top overflow-hidden rounded-3xl bg-base-300 shadow-xl transition-all duration-300 ease-out motion-reduce:transition-none ${
        depth > 0 ? "brightness-75" : ""
      }`}
    >
      {/* photo */}
      {photoURL ? (
        <img
          src={photoURL}
          alt={firstName}
          fetchPriority={depth === 0 ? "high" : "auto"}
          decoding="async"
          draggable={false}
          className="h-full w-full select-none object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-primary/30 to-base-300 text-8xl font-bold text-base-content/30">
          {firstName?.[0]}
        </div>
      )}

      {/* collapsed info */}
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 via-black/60 to-transparent px-4 pb-4 pt-20 text-white sm:px-5 sm:pb-5">
        <h2 className="truncate text-2xl font-bold capitalize sm:text-3xl">
          {firstName}
        </h2>

        {bio && <p className="mt-2 line-clamp-2 text-sm text-white/85">{bio}</p>}

        {skill.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {skill.slice(0, VISIBLE_SKILLS).map((s, i) => (
              <Chip
                key={`${s}-${i}`}
                className="bg-white/20 text-white backdrop-blur-md"
              >
                {s}
              </Chip>
            ))}
            {extra > 0 && (
              <Chip className="bg-white/10 text-white/70">+{extra}</Chip>
            )}
          </div>
        )}

        {hasDetails && (
          <button
            onClick={() => setExpanded(true)}
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary"
          >
            See more <ChevronDown size={16} />
          </button>
        )}
      </div>

      {/* tap outside the sheet to close */}
      {expanded && (
        <button
          aria-label="Close details"
          onClick={() => setExpanded(false)}
          className="absolute inset-0 bg-black/30"
        />
      )}

      {/* expanded sheet */}
      <section
        ref={sheetRef}
        className={`absolute inset-x-0 bottom-0 flex max-h-[85%] flex-col rounded-t-3xl border-t border-base-content/10 bg-base-200/95 backdrop-blur-xl transition-all duration-300 ease-out motion-reduce:transition-none ${
          expanded ? "translate-y-0" : "invisible translate-y-full"
        }`}
      >
        <button
          onClick={() => setExpanded(false)}
          aria-label="Show less"
          className="flex w-full justify-center py-3"
        >
          <span className="h-1.5 w-12 rounded-full bg-base-content/30" />
        </button>

        <div className="min-h-0 overflow-y-auto px-5 pb-6 [scrollbar-width:none]">
          <h2 className="text-2xl font-bold capitalize">{firstName}</h2>

          {bio && (
            <>
              <h3 className="mt-4 text-xs font-semibold uppercase tracking-wider text-base-content/50">
                About
              </h3>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">
                {bio}
              </p>
            </>
          )}

          {skill.length > 0 && (
            <>
              <h3 className="mt-4 text-xs font-semibold uppercase tracking-wider text-base-content/50">
                Skills
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {skill.map((s, i) => (
                  <Chip key={`${s}-${i}`} className="bg-primary/15 text-primary">
                    {s}
                  </Chip>
                ))}
              </div>
            </>
          )}

          <button
            onClick={() => setExpanded(false)}
            className="btn btn-ghost btn-sm mt-5 w-full"
          >
            Show less
          </button>
        </div>
      </section>
    </article>
  );
};

export default UserCard;