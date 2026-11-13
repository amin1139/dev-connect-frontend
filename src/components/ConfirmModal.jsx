import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary: "btn-primary",
  error: "btn-error",
  warning: "btn-warning",
  success: "btn-success",
};

const ConfirmModal = ({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "primary",
  icon: Icon,
  loading = false,
}) => {
  const dialogRef = useRef(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setClosing(false);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      setClosing(true); // play the minimize animation first
    }
  }, [open]);

  // runs when the modal-box finishes animating
  const handleAnimationEnd = (e) => {
    if (e.target !== e.currentTarget) return; // ignore child animations (e.g. spinner)
    if (closing) {
      dialogRef.current?.close();
      setClosing(false);
    }
  };

  const requestClose = () => {
    if (!loading) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={`modal modal-middle mac-modal ${closing ? "is-closing" : ""}`}
      onCancel={(e) => {
        e.preventDefault(); // stop instant close on Esc, animate instead
        requestClose();
      }}
    >
      <div className="modal-box" onAnimationEnd={handleAnimationEnd}>
        <div className="flex items-start gap-4">
          {Icon && (
            <div
              className={`rounded-full p-3 bg-base-300 ${
                variant === "error" ? "text-error" : "text-primary"
              }`}
            >
              <Icon size={22} />
            </div>
          )}
          <div>
            <h3 className="font-bold text-lg">{title}</h3>
            <p className="py-2 text-base-content/70">{message}</p>
          </div>
        </div>

        <div className="modal-action">
          <button className="btn btn-ghost" onClick={requestClose} disabled={loading}>
            {cancelText}
          </button>
          <button
            className={`btn ${VARIANTS[variant]}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {confirmText}
          </button>
        </div>
      </div>


      <form
        method="dialog"
        className="modal-backdrop"
        onSubmit={(e) => {
          e.preventDefault();
          requestClose();
        }}
      >
        <button>close</button>
      </form>
    </dialog>
  );
};

export default ConfirmModal;

