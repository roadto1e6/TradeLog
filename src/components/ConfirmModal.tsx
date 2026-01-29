interface ConfirmModalProps {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmStyle?: "danger" | "primary";
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  title,
  message,
  confirmText = "确定",
  cancelText = "取消",
  confirmStyle = "danger",
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div
        className="modal-content w-full max-w-sm m-4 p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-semibold mb-2" style={{ color: "var(--text-primary)" }}>
          {title}
        </h3>
        <p className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>
          {message}
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="btn btn-secondary px-4 py-2 rounded-md text-sm"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className="btn px-4 py-2 rounded-md text-sm text-white"
            style={{
              background: confirmStyle === "danger" ? "var(--down)" : "var(--accent)",
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
