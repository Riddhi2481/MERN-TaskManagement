import Button from "./Button";

const ConfirmDialog = ({
  isOpen,
  title = "Confirm Action",
  message,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>{title}</h2>

        <p>{message}</p>

        <div className="modal-actions">
          <Button onClick={onCancel}>
            Cancel
          </Button>

          <Button onClick={onConfirm}>
            Confirm
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;