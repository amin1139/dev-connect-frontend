import AuthLayout, { Field, Logo } from "./AuthLayout";
import { useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { addUser } from "../utils/userSlice";
import { useNavigate, Link } from "react-router";
import { BASE_URL } from "../utils/constants";

function UserNode({ cx, cy }) {
  return (
    <g filter="url(#dc-glow)">
      <circle cx={cx} cy={cy} r="16" fill="#22d3ee" opacity="0.15" />
      <circle
        cx={cx}
        cy={cy}
        r="11"
        fill="#07101f"
        stroke="#38bdf8"
        strokeWidth="1.2"
      />
      <circle cx={cx} cy={cy - 3} r="2.2" fill="#7dd3fc" />
      <path
        d={`M${cx - 4} ${cy + 5} q4 -6 8 0`}
        stroke="#7dd3fc"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

function LoginArt() {
  const right = [
    { a: 100, o: 0.9 },
    { a: 75, o: 0.7 },
    { a: 50, o: 0.5 },
  ];
  return (
    <svg
      viewBox="0 0 280 640"
      className="h-[76vh] max-h-[640px] w-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="dc-line"
          x1="0"
          y1="40"
          x2="0"
          y2="600"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#22d3ee" />
          <stop offset="0.5" stopColor="#38bdf8" stopOpacity="0.7" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
        <filter id="dc-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* centre dashed spine */}
      <line
        x1="140"
        y1="40"
        x2="140"
        y2="600"
        stroke="#38bdf8"
        strokeOpacity="0.5"
        strokeDasharray="3 6"
      />

      {/* curved connections */}
      {right.map(({ a, o }) => (
        <g key={a} stroke="url(#dc-line)" strokeOpacity={o} strokeWidth="1">
          <path d={`M140 40 C ${140 + a} 200, ${140 + a} 440, 140 600`} />
          <path d={`M140 40 C ${140 - a} 200, ${140 - a} 440, 140 600`} />
        </g>
      ))}
      {[120, 135, 150].map((a) => (
        <g key={a} stroke="#38bdf8" strokeOpacity="0.35" strokeDasharray="1 4">
          <path d={`M140 40 C ${140 + a} 200, ${140 + a} 440, 140 600`} />
          <path d={`M140 40 C ${140 - a} 200, ${140 - a} 440, 140 600`} />
        </g>
      ))}

      {/* end nodes */}
      <g filter="url(#dc-glow)" fill="#22d3ee">
        <circle cx="140" cy="40" r="6" />
        <circle cx="140" cy="600" r="6" />
      </g>
      <circle cx="140" cy="40" r="11" stroke="#22d3ee" strokeOpacity="0.4" />
      <circle cx="140" cy="600" r="11" stroke="#22d3ee" strokeOpacity="0.4" />

      {/* user nodes */}
      <UserNode cx={67} cy={272} />
      <UserNode cx={215} cy={312} />
      <UserNode cx={213} cy={408} />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function GitLabIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 21 3 14l2-8 2.6 6h8.8L19 6l2 8z" />
      <path d="M7.6 12 12 21l4.4-9" />
    </svg>
  );
}

const socialBtn =
  "flex items-center justify-center gap-2.5 rounded-md border border-white/15 bg-white/[0.02] px-3 py-2.5 text-sm text-slate-200 transition hover:border-white/30 hover:bg-white/[0.05]";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      setLoading(true);
      const res = await axios.post(
        `${BASE_URL}/login`,
        { email, password },
        { withCredentials: true },
      );
      dispatch(addUser(res.data.user));
      navigate("/explore");
    } catch (err) {
      setError(
        err.response?.data?.message || err.response?.data || "Login failed",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Logo className="absolute left-8 top-8 z-10 md:left-12 md:top-9" />

      <div className="grid min-h-screen md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)]">
        {/* left artwork */}
        <div className="hidden items-center justify-center pl-12 pt-10 md:flex">
          <LoginArt />
        </div>

        {/* form */}
        <div className="flex flex-col justify-center px-8 pb-10 pt-24 md:px-14 md:py-10 lg:pr-24">
          <div className="w-full max-w-[440px]">
            <p className="font-mono text-[13px] uppercase tracking-wider text-slate-400">
              01 // Login
            </p>
            <h1 className="mt-3 font-serif text-4xl leading-[1.05] tracking-tight text-white md:text-[46px]">
              Welcome back, dev.
            </h1>
            <p className="mt-3 font-mono text-[13px] text-slate-500">
              {"// console.log('make\u2019s a friend');"}
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3">
              <button type="button" className={socialBtn}>
                <GitHubIcon /> <span>Continue with GitHub</span>
              </button>
              <button type="button" className={socialBtn}>
                <GitLabIcon /> <span>Continue with GitLab</span>
              </button>
            </div>

            <div className="my-5 flex items-center gap-4 text-sm text-slate-400">
              <span className="h-px flex-1 bg-white/10" />
              or
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <form className="space-y-4" onSubmit={handleLogin}>
              <Field
                label="Email"
                id="email"
                type="email"
                placeholder="dev@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Field
                label="Password"
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              {error && <p className="text-sm text-red-400">{error}</p>}

              <div
                className={`rounded-md bg-gradient-to-r p-px transition ${
                  loading
                    ? "from-slate-600 to-slate-600 shadow-none"
                    : "from-cyan-400 to-violet-500 shadow-[0_0_28px_-6px_rgba(34,211,238,0.5)]"
                }`}
              >
                <button
                  disabled={loading}
                  type="submit"
                  className="w-full rounded-[5px] bg-[#060b1c] py-3 text-[15px] text-white transition enabled:hover:bg-[#0a1226] disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-400"
                >
                  {loading ? "Initializing..." : "Initialize Session"}
                </button>
              </div>
            </form>

            <p className="mt-5 text-center text-[15px] text-slate-400">
              New to the mesh?{" "}
              <Link
                to="/signup"
                className="underline underline-offset-2 hover:text-slate-200"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
