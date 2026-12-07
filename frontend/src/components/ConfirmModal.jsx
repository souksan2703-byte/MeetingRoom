
import {
  AlertTriangle,
  CheckCircle,
  X
} from "lucide-react";
import "./ConfirmModal.css";

function ConfirmModal({
  open,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  loading = false,
  variant = "danger",
}) {
  if (!open) return null;

  const isSuccess = variant === "success";

  return (
    <div className="confirm-overlay">
      <div className="confirm-modal">
        <div className={`confirm-icon ${variant}`}>
          {isSuccess ? (
            <CheckCircle size={30} />
          ) : (
            <AlertTriangle size={30} />
          )}
        </div>

        <button
          type="button"
          className="confirm-close"
          onClick={onCancel}
          disabled={loading}
        >
          <X size={19} />
        </button>

        <h3>{title}</h3>
        <p>{message}</p>

        <div className="confirm-actions">
          {cancelText && (
            <button
              type="button"
              className="confirm-cancel"
              onClick={onCancel}
              disabled={loading}
            >
              {cancelText}
            </button>
          )}

          <button
            type="button"
            className={`confirm-submit ${variant}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
