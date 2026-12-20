import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router";
import axios from "axios";
import { AlertCircle, Check, Loader2, Pencil, X } from "lucide-react";
import { addUser } from "../utils/userSlice";
import { BASE_URL, FALLBACK_AVATAR } from "../utils/constants";
import {
  GENDERS,
  LIMITS,
  validateEditProfile,
  validateSkill,
} from "../utils/validation";
import PhotoUploader from "../components/PhotoUploader";

const SKILL_SUGGESTIONS = [
  "React",
  "Node.js",
  "MongoDB",
  "Redux",
  "TypeScript",
  "Express",
  "JavaScript",
  "Tailwind CSS",
  "Python",
  "Git",
  "c",
  "linux",
  "git",
  "kernel",
  "shell",
];
const VISIBLE_SUGGESTIONS = 100;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const capitalize = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");

const sameList = (a, b) =>
  a.length === b.length && a.every((s, i) => s === b[i]);

// API user -> form state (everything is a string except `skills`)
const toFormValues = (user) => ({
  firstName: user.firstName ?? "",
  lastName: user.lastName ?? "",
  age: user.age != null ? String(user.age) : "",
  gender: (user.gender ?? "").toLowerCase(),
  bio: user.bio ?? "",
  photoURL: user.photoURL ?? "",
  skills: Array.isArray(user.skill) ? user.skill : [],
});

/**
 * Builds the PATCH payload: only fields that have a value AND differ from
 * what the user already has. An empty field means "leave it alone", so
 * clearing a field is never sent. Key names match the API (`skill`).
 */
function buildPatch(values, initial) {
  const patch = {};

  for (const key of ["firstName", "lastName", "bio", "photoURL"]) {
    const next = values[key].trim();
    if (next && next !== initial[key].trim()) patch[key] = next;
  }

  const age = values.age.trim();
  if (age && age !== initial.age.trim()) patch.age = Number(age);

  if (values.gender && values.gender !== initial.gender) {
    patch.gender = values.gender;
  }

  if (values.skills.length > 0 && !sameList(values.skills, initial.skills)) {
    patch.skill = values.skills;
  }

  return patch;
}

// The PATCH response shape isn't fixed, so accept { user }, { data } or the
// user object itself. Anything else falls back to the payload we sent.
const pickUser = (body) => {
  const candidate = body?.user ?? body?.data ?? body;
  return candidate &&
    typeof candidate === "object" &&
    !Array.isArray(candidate) &&
    "firstName" in candidate
    ? candidate
    : {};
};

const getErrorMessage = (err) => {
  const data = err.response?.data;
  if (typeof data === "string" && data && data.length < 200) return data;
  if (data?.message) return data.message;
  if (data?.error) return data.error;
  return err.response
    ? "Couldn't save your changes. Try again."
    : "Can't reach the server. Check your connection and try again.";
};

const inputClass = (invalid) =>
  `h-12 w-full rounded-full border bg-base-100 px-5 text-sm outline-none transition placeholder:text-base-content/40 disabled:opacity-60 focus:ring-2 ${
    invalid
      ? "border-error focus:border-error focus:ring-error/25"
      : "border-base-content/20 focus:border-primary focus:ring-primary/25"
  }`;

/* ------------------------------------------------------------------ */
/*  Small presentational pieces                                        */
/* ------------------------------------------------------------------ */

function Section({ title, description, children }) {
  return (
    <section className="grid gap-5 border-b border-base-content/10 p-6 md:grid-cols-[200px_minmax(0,1fr)] md:gap-6">
      <div>
        <h2 className="text-sm font-bold">{title}</h2>
        <p className="mt-1 text-sm text-base-content/60">{description}</p>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function Field({ label, id, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-xs font-bold">
        {label}
      </label>
      {children}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-xs text-error"
        >
          {error}
        </p>
      )}
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:py-10">
      <div className="skeleton h-9 w-48" />
      <div className="skeleton mt-3 h-5 w-72" />
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="skeleton h-[408px] rounded-2xl" />
        <div className="skeleton h-[560px] rounded-2xl" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Form                                                               */
/* ------------------------------------------------------------------ */

function ProfileForm({ user }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const skillInputRef = useRef(null);

  const initial = toFormValues(user);
  const [values, setValues] = useState(() => toFormValues(user));
  const [touched, setTouched] = useState({});
  const [skillDraft, setSkillDraft] = useState("");
  const [skillError, setSkillError] = useState("");
  const [showPhotoField, setShowPhotoField] = useState(false);
  const [failedPhoto, setFailedPhoto] = useState("");
  const [status, setStatus] = useState({ state: "idle", message: "" });

  const { errors } = validateEditProfile(values);
  const patch = buildPatch(values, initial);
  const loading = status.state === "loading";
  const canSave =
    Object.keys(patch).length > 0 &&
    Object.keys(errors).length === 0 &&
    !loading;

  const setField = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    // an old success/error message is about the previous save, not this edit
    setStatus((s) =>
      s.state === "loading" ? s : { state: "idle", message: "" },
    );
  };
  const touch = (name) => setTouched((t) => ({ ...t, [name]: true }));
  const fieldError = (name) => (touched[name] ? errors[name] : "");
  const bind = (name) => ({
    id: name,
    name,
    value: values[name],
    disabled: loading,
    onChange: (e) => setField(name, e.target.value),
    onBlur: () => touch(name),
    "aria-invalid": Boolean(fieldError(name)),
    "aria-describedby": fieldError(name) ? `${name}-error` : undefined,
  });

  /* ------------------------------ skills ----------------------------- */

  const atSkillLimit = values.skills.length >= LIMITS.skills.max;

  const addSkill = (raw) => {
    const name = raw.trim();
    if (!name) {
      setSkillDraft("");
      return;
    }
    const message = validateSkill(name, values.skills);
    if (message) {
      setSkillError(message);
      return;
    }
    setField("skills", [...values.skills, name]);
    setSkillDraft("");
    setSkillError("");
  };

  const removeSkill = (index) => {
    setField(
      "skills",
      values.skills.filter((_, i) => i !== index),
    );
    setSkillError("");
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault(); // Enter must not submit the form
      addSkill(skillDraft);
    } else if (e.key === "Backspace" && !skillDraft && values.skills.length) {
      removeSkill(values.skills.length - 1);
    }
  };

  const suggestions = atSkillLimit
    ? []
    : SKILL_SUGGESTIONS.filter(
        (s) => !values.skills.some((x) => x.toLowerCase() === s.toLowerCase()),
      ).slice(0, VISIBLE_SUGGESTIONS);

  /* ------------------------------ preview ---------------------------- */

  const photoInput = values.photoURL.trim();
  const photoCandidate =
    photoInput && !errors.photoURL ? photoInput : user.photoURL;
  const hasPhoto = Boolean(photoCandidate) && photoCandidate !== failedPhoto;
  const previewName =
    `${values.firstName} ${values.lastName}`.trim() || "Your name";
  const previewMeta = [
    values.age.trim() && `${values.age.trim()} years`,
    capitalize(values.gender),
  ]
    .filter(Boolean)
    .join(" • ");

  /* ------------------------------ actions ---------------------------- */

  const uploadPhoto = async (file) => {
    const formData = new FormData();
    formData.append("photo", file); // naam backend ke upload.single("photo") se match karta hai

    try {
      // Content-Type khud mat set karna, axios boundary ke saath khud laga deta hai
      const res = await axios.post(`${BASE_URL}/profile/photo`, formData, {
        withCredentials: true,
      });
      // DB me save ho chuka hai, Redux ko bhi update kar do
      dispatch(addUser({ ...user, photoURL: res.data.photoURL }));
      return res.data.photoURL;
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
      }
      throw new Error(getErrorMessage(err));
    }
  };

  const handleUploaded = (url) => {
    setFailedPhoto("");
    setField("photoURL", url); // preview turant update, "Save changes" se DB me save
  };

  const handleCancel = () => {
    // "default" = this is the first entry in history (e.g. page opened directly)
    if (location.key === "default") navigate("/explore");
    else navigate(-1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSave) return;

    setStatus({ state: "loading", message: "" });
    try {
      const res = await axios.patch(`${BASE_URL}/profile`, patch, {
        withCredentials: true,
      });
      const next = { ...user, ...patch, ...pickUser(res.data) };
      dispatch(addUser(next));
      setValues(toFormValues(next));
      setStatus({ state: "success", message: "Changes saved." });
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
        return;
      }
      setStatus({ state: "error", message: getErrorMessage(err) });
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:py-10">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Edit profile</h1>
        <p className="mt-1 text-base-content/60">
          This is how other developers see you on devConnect.
        </p>
      </header>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* ------------------------- live preview ------------------------ */}
        <aside className="overflow-hidden rounded-2xl border border-base-content/10 bg-base-100 text-center">
          <div className="h-24 bg-linear-to-r from-primary/40 to-secondary/30" />

          <div className="-mt-14 px-6 pb-6">
            <div className="relative mx-auto size-28">
              <div className="size-28 overflow-hidden rounded-full bg-base-300 ring-4 ring-base-200">
                <img
                  alt=""
                  src={hasPhoto ? photoCandidate : FALLBACK_AVATAR}
                  onError={() => setFailedPhoto(photoCandidate)}
                  className={`size-full object-cover ${hasPhoto ? "" : "scale-[1.4]"}`}
                />
              </div>
              <button
                type="button"
                onClick={() => setShowPhotoField((s) => !s)}
                aria-label="Change photo"
                className="absolute bottom-0 right-0 grid size-8 place-items-center rounded-full border-4 border-base-100 bg-primary text-primary-content transition hover:brightness-110"
              >
                <Pencil size={13} />
              </button>
            </div>

            <h2 className="mt-4 break-words text-xl font-bold">
              {previewName}
            </h2>
            {previewMeta && (
              <p className="mt-1 text-sm text-base-content/60">{previewMeta}</p>
            )}
            {values.bio.trim() && (
              <p className="mt-4 whitespace-pre-line break-words text-sm leading-relaxed text-base-content/80">
                {values.bio.trim()}
              </p>
            )}
            {values.skills.length > 0 && (
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {values.skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-base-content/40 px-2.5 py-0.5 text-xs"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6">
              <PhotoUploader
                upload={uploadPhoto}
                onUploaded={handleUploaded}
                disabled={loading}
              />
            </div>

            {showPhotoField && (
              <div
                id="photo-panel"
                className="mt-5 border-t border-base-content/10 pt-5 text-left"
              >
                <Field
                  label="Photo URL"
                  id="photoURL"
                  error={
                    fieldError("photoURL") ||
                    (failedPhoto && failedPhoto === photoInput
                      ? "We couldn't load an image from that link."
                      : "")
                  }
                >
                  <input
                    {...bind("photoURL")}
                    type="url"
                    inputMode="url"
                    placeholder="https://…"
                    className={inputClass(Boolean(fieldError("photoURL")))}
                  />
                </Field>
              </div>
            )}
          </div>
        </aside>

        {/* --------------------------- form card ------------------------- */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="overflow-hidden rounded-2xl border border-base-content/10 bg-base-100"
        >
          <Section
            title="Basic info"
            description="Your name and personal details."
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="First name"
                id="firstName"
                error={fieldError("firstName")}
              >
                <input
                  {...bind("firstName")}
                  autoComplete="given-name"
                  className={inputClass(Boolean(fieldError("firstName")))}
                />
              </Field>
              <Field
                label="Last name"
                id="lastName"
                error={fieldError("lastName")}
              >
                <input
                  {...bind("lastName")}
                  autoComplete="family-name"
                  className={inputClass(Boolean(fieldError("lastName")))}
                />
              </Field>
              <Field label="Age" id="age" error={fieldError("age")}>
                <input
                  {...bind("age")}
                  type="number"
                  inputMode="numeric"
                  min={LIMITS.age.min}
                  max={LIMITS.age.max}
                  step={1}
                  className={inputClass(Boolean(fieldError("age")))}
                />
              </Field>

              <fieldset disabled={loading}>
                <legend className="mb-2 block text-xs font-bold">Gender</legend>
                <div className="grid h-12 grid-cols-3 overflow-hidden rounded-full border border-base-content/20">
                  {GENDERS.map((g) => (
                    <label key={g} className="cursor-pointer">
                      <input
                        type="radio"
                        name="gender"
                        value={g}
                        checked={values.gender === g}
                        onChange={() => setField("gender", g)}
                        className="peer sr-only"
                      />
                      <span className="flex h-full items-center justify-center text-sm font-bold transition peer-checked:bg-primary peer-checked:text-primary-content peer-focus-visible:ring-2 peer-focus-visible:ring-inset peer-focus-visible:ring-primary/60">
                        {capitalize(g)}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          </Section>

          <Section title="About" description="A short intro for your profile.">
            <Field label="Bio" id="bio" error={fieldError("bio")}>
              <textarea
                {...bind("bio")}
                rows={4}
                className={`min-h-[120px] w-full resize-y rounded-3xl border bg-base-100 px-5 py-3 text-sm outline-none transition placeholder:text-base-content/40 disabled:opacity-60 focus:ring-2 ${
                  fieldError("bio")
                    ? "border-error focus:border-error focus:ring-error/25"
                    : "border-base-content/20 focus:border-primary focus:ring-primary/25"
                }`}
              />
              <div className="mt-1.5 flex justify-between text-xs text-base-content/50">
                <span>Keep it short and specific.</span>
                <span
                  className={
                    values.bio.length > LIMITS.bio.max ? "text-error" : ""
                  }
                >
                  {values.bio.length}/{LIMITS.bio.max}
                </span>
              </div>
            </Field>
          </Section>

          <Section
            title="Skills"
            description="Add the technologies you work with."
          >
            <div>
              {/* clicking anywhere in the box focuses the input */}
              <div
                onClick={() => skillInputRef.current?.focus()}
                className={`flex min-h-12 cursor-text flex-wrap items-center gap-2 rounded-3xl border bg-base-100 px-3 py-2 transition focus-within:ring-2 ${
                  skillError || errors.skills
                    ? "border-error focus-within:border-error focus-within:ring-error/25"
                    : "border-base-content/20 focus-within:border-primary focus-within:ring-primary/25"
                }`}
              >
                {values.skills.map((s, i) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1 rounded-full bg-primary py-1 pl-3 pr-1.5 text-sm font-semibold text-primary-content"
                  >
                    {s}
                    <button
                      type="button"
                      onClick={() => removeSkill(i)}
                      disabled={loading}
                      aria-label={`Remove ${s}`}
                      className="grid size-5 place-items-center rounded-full transition hover:bg-black/20"
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
                <input
                  ref={skillInputRef}
                  value={skillDraft}
                  onChange={(e) => {
                    setSkillDraft(e.target.value);
                    setSkillError("");
                  }}
                  onKeyDown={handleSkillKeyDown}
                  onBlur={() => addSkill(skillDraft)}
                  disabled={loading || atSkillLimit}
                  placeholder={
                    atSkillLimit
                      ? `Limit of ${LIMITS.skills.max} reached`
                      : values.skills.length
                        ? "Add another…"
                        : "Add a skill…"
                  }
                  aria-label="Add a skill"
                  aria-invalid={Boolean(skillError)}
                  aria-describedby={skillError ? "skills-error" : undefined}
                  className="min-w-32 flex-1 bg-transparent px-2 py-1 text-sm outline-none placeholder:text-base-content/40"
                />
              </div>

              {(skillError || errors.skills) && (
                <p
                  id="skills-error"
                  role="alert"
                  className="mt-1.5 text-xs text-error"
                >
                  {skillError || errors.skills}
                </p>
              )}

              {suggestions.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-base-content/60">
                    Suggestions:
                  </span>
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => addSkill(s)}
                      disabled={loading}
                      className="rounded-full border border-base-content/40 px-3 py-1 text-xs font-semibold transition hover:border-primary hover:text-primary"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Section>

          <footer className="flex flex-wrap items-center gap-x-4 gap-y-3 px-6 py-5">
            <div
              className="min-h-5 flex-1 text-sm"
              role="status"
              aria-live="polite"
            >
              {status.state === "success" && (
                <p className="flex items-center gap-2 text-success">
                  <Check size={16} /> {status.message}
                </p>
              )}
              {status.state === "error" && (
                <p className="flex items-center gap-2 text-error">
                  <AlertCircle size={16} className="shrink-0" />{" "}
                  {status.message}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="px-2 text-sm font-bold transition hover:text-primary disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="btn btn-primary h-12 min-h-0 rounded-full px-8 text-base"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? "Saving…" : "Save changes"}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export function EditProfile() {
  const user = useSelector((store) => store.user);

  // Body fetches the user on load; wait for it so the form starts with real data.
  if (!user) return <ProfileSkeleton />;
  return <ProfileForm key={user._id} user={user} />;
}

export default EditProfile;
