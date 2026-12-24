import { useEffect, useRef } from "react";

/** Native modal dialog: the browser handles focus trapping and Escape. */
const ConfirmDialog = ({ open, title, confirmLabel, busy, onConfirm, onClose, children }) => {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="confirm-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-white/10 bg-panel p-7 text-cream shadow-2xl backdrop:bg-black/70"
    >
      <h2 id="confirm-title" className="font-display text-4xl">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-dust">{children}</p>
      <div className="mt-7 flex justify-end gap-3">
        <button type="button" onClick={onClose} className="btn btn-ghost-dark">Keep It</button>
        <button type="button" onClick={onConfirm} disabled={busy} className="btn btn-danger">
          {busy ? "Please wait..." : confirmLabel}
        </button>
      </div>
    </dialog>
  );
};

export default ConfirmDialog;
