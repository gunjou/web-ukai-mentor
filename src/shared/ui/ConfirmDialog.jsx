import Button from "./Button";
import Modal from "./Modal";

export default function ConfirmDialog({
  onClose,
  onConfirm,
  confirmLabel,
  danger = false,
  busy = false,
  ...props
}) {
  return (
    <Modal
      size="sm"
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Batal
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            onClick={onConfirm}
            loading={busy}
          >
            {confirmLabel}
          </Button>
        </>
      }
      {...props}
    />
  );
}
