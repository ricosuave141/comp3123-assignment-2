import { Button, Modal, Spinner } from 'react-bootstrap';
import { fullName } from '../utils/format';

export default function ConfirmDeleteModal({ employee, onCancel, onConfirm, busy }) {
  return (
    <Modal show={Boolean(employee)} onHide={busy ? undefined : onCancel} centered>
      <Modal.Header closeButton={!busy}>
        <Modal.Title>Delete employee?</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        Are you sure you want to delete <strong>{fullName(employee)}</strong>? This cannot be undone.
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onCancel} disabled={busy}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm} disabled={busy}>
          {busy ? <Spinner size="sm" animation="border" /> : 'Delete'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
