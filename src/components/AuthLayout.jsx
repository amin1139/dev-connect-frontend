export const inputClass =
  "w-full rounded-lg border border-white/15 bg-white/[0.02] px-4 py-3 text-[15px] text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20";

export function Field({ label, id, error, className = "", ...props }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-[15px] text-slate-200">
        {label}
      </label>
      <input
        id={id}
        name={id}
        aria-invalid={!!error}
        className={`${inputClass} ${
          error ? "border-red-400/70 focus:border-red-400 focus:ring-red-400/20" : ""
        }`}
        {...props}
      />
      {error && <p className="mt-1.5 text-sm text-red-400">{error}</p>}
    </div>
  );
}

export function Logo({ className = "" }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 40 40" className="h-9 w-9" fill="none">
        <defs>
          <linearGradient id="dc-logo" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22d3ee" />
            <stop offset="1" stopColor="#818cf8" />
          </linearGradient>
        </defs>
        <ellipse cx="20" cy="20" rx="16" ry="7" transform="rotate(45 20 20)" stroke="url(#dc-logo)" strokeWidth="1.6" />
        <ellipse cx="20" cy="20" rx="16" ry="7" transform="rotate(-45 20 20)" stroke="url(#dc-logo)" strokeWidth="1.6" />
        <circle cx="20" cy="20" r="2.5" fill="url(#dc-logo)" />
      </svg>
      <span className="text-[22px] tracking-tight text-slate-100">
        dev<span className="font-light">Connect</span>
      </span>
    </div>
  );
}

export default function AuthLayout({ children }) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#070714]">
      {children}
    </div>
  );
}