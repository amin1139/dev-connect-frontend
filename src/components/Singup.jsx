import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router";
import AuthLayout, { Field } from "./AuthLayout";
import { validateSignUp } from "../utils/validation";
import { BASE_URL } from "../utils/constants";


const points = [
  [20, 260],
  [110, 150],
  [190, 60],
  [290, 40],
  [380, 110],
  [330, 200],
  [220, 230],
  [130, 330],
  [40, 400],
  [60, 520],
  [160, 470],
  [250, 380],
  [340, 330],
  [390, 260],
  [300, 470],
  [210, 580],
  [120, 610],
  [320, 590],
  [380, 470],
  [190, 360],
];

const edges = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 1],
  [0, 7],
  [7, 6],
  [6, 2],
  [3, 5],
  [5, 13],
  [13, 4],
  [6, 11],
  [11, 12],
  [12, 5],
  [12, 13],
  [7, 19],
  [19, 6],
  [19, 11],
  [7, 8],
  [8, 9],
  [9, 10],
  [10, 7],
  [10, 19],
  [10, 14],
  [14, 11],
  [11, 10],
  [14, 12],
  [14, 18],
  [18, 12],
  [18, 13],
  [14, 15],
  [15, 10],
  [15, 9],
  [15, 16],
  [16, 9],
  [15, 17],
  [17, 14],
  [17, 18],
  [0, 8],
  [8, 10],
];

const bright = [5, 11, 19, 14, 7];

function MeshArt() {
  return (
    <svg
      viewBox="0 0 400 700"
      preserveAspectRatio="xMaxYMid slice"
      className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[46%] md:block"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <filter
          id="dc-mesh-glow"
          x="-100%"
          y="-100%"
          width="300%"
          height="300%"
        >
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g stroke="#a5b4fc" strokeOpacity="0.3" strokeWidth="0.8">
        {edges.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={points[a][0]}
            y1={points[a][1]}
            x2={points[b][0]}
            y2={points[b][1]}
          />
        ))}
      </g>
      {points.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={bright.includes(i) ? 4.5 : 2.5}
          fill="#c7d2fe"
          fillOpacity={bright.includes(i) ? 1 : 0.7}
          filter={bright.includes(i) ? "url(#dc-mesh-glow)" : undefined}
        />
      ))}
    </svg>
  );
}

const genders = ["Male", "Female", "Other"];

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  age: "",
  gender: "",
};

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const key = e.target.name || e.target.id;
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: "" })); 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const { errors: validationErrors, isValid } = validateSignUp(form);
    setErrors(validationErrors);
    if (!isValid) return;

    try {
      setLoading(true);
      await axios.post(
        `${BASE_URL}/signup`,
        {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          password: form.password, // password trim nahi karte
          age: Number(form.age),
          gender: form.gender,
        },
        { withCredentials: true },
      );
      navigate("/login");
    } catch (err) {
      const data = err.response?.data;
      setServerError(
        typeof data === "string" ? data : data?.message || "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  };

  console.log(setErrors)

  return (
    <AuthLayout>
      <div className="relative flex min-h-screen items-center">
        <MeshArt />

        <div className="relative w-full px-8 py-10 md:w-[58%] md:px-14 lg:pl-[10%]">
          <div className="w-full max-w-[520px]">
            <p className="font-mono text-[13px] uppercase tracking-wider text-slate-400">
              02 // Join the mesh
            </p>
            <h1 className="mt-3 font-serif text-4xl leading-[1.05] tracking-tight text-white md:text-[46px]">
              Connect with
              <br />
              your peers.
            </h1>

            <form className="mt-7 space-y-4" onSubmit={handleSubmit} noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="First Name"
                  id="firstName"
                  type="text"
                  placeholder="Harry"
                  value={form.firstName}
                  onChange={handleChange}
                  error={errors.firstName}
                />
                <Field
                  label="Last Name"
                  id="lastName"
                  type="text"
                  placeholder="Potter"
                  value={form.lastName}
                  onChange={handleChange}
                  error={errors.lastName}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Email"
                  id="email"
                  type="email"
                  placeholder="dev@example.com"
                  value={form.email}
                  onChange={handleChange}
                  error={errors.email}
                />
                <Field
                  label="Password"
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  error={errors.password}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-[110px_1fr]">
                <Field
                  label="Age"
                  id="age"
                  type="number"
                  min="18"
                  placeholder="24"
                  value={form.age}
                  onChange={handleChange}
                  error={errors.age}
                />

                <fieldset>
                  <legend className="mb-2 block text-[15px] text-slate-200">
                    Gender
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {genders.map((g) => (
                      <label key={g} className="cursor-pointer">
                        <input
                          type="radio"
                          name="gender"
                          value={g.toLowerCase()}
                          checked={form.gender === g.toLowerCase()}
                          onChange={handleChange}
                          className="peer sr-only"
                        />
                        <span className="inline-flex items-center gap-2.5 rounded-full border border-cyan-400/40 px-4 py-[11px] text-[15px] leading-none text-slate-200 transition peer-checked:border-cyan-300 peer-checked:bg-cyan-400/10 peer-checked:shadow-[0_0_14px_-2px_rgba(34,211,238,0.6)] peer-focus-visible:ring-2 peer-focus-visible:ring-cyan-400/50">
                          {g}
                          <i className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#22d3ee]" />
                        </span>
                      </label>
                    ))}
                  </div>
                  {errors.gender && (
                    <p className="mt-1 text-sm text-red-400">{errors.gender}</p>
                  )}
                </fieldset>
              </div>

              {serverError && (
                <p className="text-center text-sm text-red-400">{serverError}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-full border border-cyan-400/50 bg-gradient-to-r from-blue-600/80 via-indigo-600/80 to-violet-600/80 py-3.5 text-[15px] text-white shadow-[0_0_30px_-6px_rgba(99,102,241,0.7)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Joining..." : "Join or Establish Connection"}
              </button>
            </form>
            <p className="mt-5 text-center text-[15px] text-slate-400">
              Already in the mesh?{" "}
              <Link
                to="/login"
                className="underline underline-offset-2 hover:text-slate-200"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}