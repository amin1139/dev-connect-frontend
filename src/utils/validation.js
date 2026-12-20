import isEmail from "validator/lib/isEmail";
import isStrongPassword from "validator/lib/isStrongPassword";
import isURL from "validator/lib/isURL";

/* ------------------------------------------------------------------ */
/*  Shared validation for Sign Up and Edit Profile                     */
/*                                                                     */
/*  One rule per field lives in RULES. The two public validators just  */
/*  pick which fields to run and whether blank values are allowed:     */
/*    - validateSignUp       -> every field required                   */
/*    - validateEditProfile  -> a field is checked only when non-empty */
/* ------------------------------------------------------------------ */

export const GENDERS = ["male", "female", "other"];

export const LIMITS = Object.freeze({
  firstName: { min: 2, max: 50 },
  lastName: { min: 1, max: 50 },
  age: { min: 18, max: 120 },
  bio: { min: 5, max: 300 },
  skill: { min: 1, max: 30 }, // length of each skill
  skills: { max: 10 }, // number of skills
  photoURL: { max: 2048 },
  email: { max: 254 },
  password: { min: 8, max: 64 },
});

export const SIGN_UP_FIELDS = [
  "firstName",
  "lastName",
  "email",
  "password",
  "age",
  "gender",
];

export const EDIT_PROFILE_FIELDS = [
  "firstName",
  "lastName",
  "age",
  "gender",
  "bio",
  "skills",
  "photoURL",
];

const LABELS = {
  firstName: "First name",
  lastName: "Last name",
  email: "Email",
  password: "Password",
  age: "Age",
  gender: "Gender",
  bio: "Bio",
  skills: "Skills",
  photoURL: "Photo URL",
};

const REQUIRED_MESSAGES = {
  gender: "Select a gender.",
};

const PASSWORD_OPTIONS = {
  minLength: LIMITS.password.min,
  minLowercase: 1,
  minUppercase: 1,
  minNumbers: 1,
  minSymbols: 1,
};

const PASSWORD_MESSAGE = `Use ${LIMITS.password.min}–${LIMITS.password.max} characters with an uppercase letter, a lowercase letter, a number and a symbol.`;

const SKILL_LENGTH_MESSAGE = `Each skill must be ${LIMITS.skill.min}–${LIMITS.skill.max} characters.`;

/* ------------------------------ helpers ----------------------------- */

const asText = (value) =>
  typeof value === "string" ? value.trim() : String(value ?? "").trim();

const isBlank = (value) =>
  value === undefined ||
  value === null ||
  (Array.isArray(value) ? value.length === 0 : asText(value) === "");

const lengthMessage = (label, value, { min, max }) => {
  const length = asText(value).length;
  return length < min || length > max
    ? `${label} must be ${min}–${max} characters.`
    : "";
};

/* ------------------------------- rules ------------------------------ */
/* Each rule receives a NON-blank value and returns "" or an error.     */

const RULES = {
  firstName: (v) => lengthMessage(LABELS.firstName, v, LIMITS.firstName),

  lastName: (v) => lengthMessage(LABELS.lastName, v, LIMITS.lastName),

  email: (v) => {
    const email = asText(v);
    return email.length <= LIMITS.email.max && isEmail(email)
      ? ""
      : "Enter a valid email address.";
  },

  // Passwords are never trimmed: leading/trailing spaces are part of them.
  password: (v) =>
    typeof v === "string" &&
    v.length <= LIMITS.password.max &&
    isStrongPassword(v, PASSWORD_OPTIONS)
      ? ""
      : PASSWORD_MESSAGE,

  age: (v) => {
    const text = asText(v);
    const { min, max } = LIMITS.age;
    const valid = /^\d+$/.test(text) && Number(text) >= min && Number(text) <= max;
    return valid ? "" : `Enter age as a whole number between ${min} and ${max}.`;
  },

  gender: (v) =>
    GENDERS.includes(asText(v).toLowerCase()) ? "" : "Select Male, Female or Other.",

  bio: (v) => lengthMessage(LABELS.bio, v, LIMITS.bio),

  skills: (v) => {
    if (!Array.isArray(v)) return "Skills must be a list.";
    if (v.length > LIMITS.skills.max) {
      return `Add up to ${LIMITS.skills.max} skills.`;
    }
    const { min, max } = LIMITS.skill;
    const allValid = v.every(
      (s) => typeof s === "string" && asText(s).length >= min && asText(s).length <= max,
    );
    return allValid ? "" : SKILL_LENGTH_MESSAGE;
  },

  // Any http(s) link. We deliberately don't require a ".png"/".jpg" ending:
  // image CDNs (Cloudinary, Unsplash, GitHub avatars...) often serve images
  // from extension-less URLs.
  photoURL: (v) => {
    const url = asText(v);
    const valid =
      url.length <= LIMITS.photoURL.max &&
      isURL(url, {
        protocols: ["http", "https"],
        require_protocol: true,
        require_valid_protocol: true,
        require_tld: false, // lets http://localhost:3000/... work in dev
      });
    return valid ? "" : "Enter a valid image link starting with http:// or https://.";
  },
};

/* ---------------------------- public API ---------------------------- */

/**
 * Validate one field.
 * - blank + required  -> "<Label> is required."
 * - blank + optional  -> "" (nothing to check)
 * - otherwise         -> the rule's error message, or ""
 */
export function validateField(name, value, { required = false } = {}) {
  const rule = RULES[name];
  if (!rule) return "";
  if (isBlank(value)) {
    return required
      ? (REQUIRED_MESSAGES[name] ?? `${LABELS[name]} is required.`)
      : "";
  }
  return rule(value);
}

/**
 * Validate a single skill before adding it to the list.
 * `existing` is the current skills array (used for the limit and duplicates).
 */
export function validateSkill(skill, existing = []) {
  const name = asText(skill);
  const { min, max } = LIMITS.skill;

  if (existing.length >= LIMITS.skills.max) {
    return `You can add up to ${LIMITS.skills.max} skills.`;
  }
  if (name.length < min || name.length > max) return SKILL_LENGTH_MESSAGE;
  if (existing.some((s) => s.toLowerCase() === name.toLowerCase())) {
    return `${name} is already added.`;
  }
  return "";
}

function run(values, fields, required) {
  const errors = {};
  for (const field of fields) {
    const message = validateField(field, values?.[field], { required });
    if (message) errors[field] = message;
  }
  return { errors, isValid: Object.keys(errors).length === 0 };
}

/** Sign Up: every field is required. Returns { errors, isValid }. */
export const validateSignUp = (values) => run(values, SIGN_UP_FIELDS, true);

/** Edit Profile: only non-empty fields are validated. Returns { errors, isValid }. */
export const validateEditProfile = (values) =>
  run(values, EDIT_PROFILE_FIELDS, false);