import Modal from './Modal';

type Props = {
  title?: string;
  message: string;
  onConfirm: () => void;
  onClose: () => void;
  loading?: boolean;
};

export default function ConfirmDialog({
  title = 'Confirm',
  message,
  onConfirm,
  onClose,
  loading,
}: Props) {
  return (
    <Modal title={title} onClose={onClose}>
      <p>{message}</p>
      <div className="modal-footer">
        <button className="btn btn-outline" onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
          {loading ? <span className="spinner" /> : 'Delete'}
        </button>
      </div>
    </Modal>
  );
}
