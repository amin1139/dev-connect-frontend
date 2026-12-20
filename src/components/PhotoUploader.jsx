import { useRef, useState } from "react";
import { AlertCircle, Loader2, Upload } from "lucide-react";

const MAX_SIZE_MB = 5; // backend compress karega, par bahut bhari file ka upload bekaar hai
const MAX_SIZE = MAX_SIZE_MB * 1024 * 1024;

/**
 * Local storage se image select karwata hai aur `upload(file)` ko call karta hai.
 *
 * Props:
 *  - upload(file): async function, jo final image URL (string) return kare
 *  - onUploaded(url): upload hone ke baad URL ke saath call hota hai
 *  - disabled: bahar se disable karne ke liye
 */
export default function PhotoUploader({ upload, onUploaded, disabled = false }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // same file dobara select karne par bhi onChange chale
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError(`Image must be smaller than ${MAX_SIZE_MB} MB.`);
      return;
    }

    setError("");
    setUploading(true);
    try {
      const url = await upload(file);
      onUploaded(url);
    } catch (err) {
      setError(err?.message || "Couldn't upload the image. Try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose a photo from your device"
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || uploading}
        className="inline-flex items-center gap-2 text-sm font-bold transition hover:text-primary disabled:opacity-60"
      >
        {uploading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Upload size={16} />
        )}
        {uploading ? "Uploading…" : "Upload new photo"}
      </button>

      {error && (
        <p role="alert" className="mt-2 flex items-center justify-center gap-1.5 text-xs text-error">
          <AlertCircle size={13} className="shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}