import { useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Container, Row, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { deleteEmployee, getEmployee } from '../api/employees';
import Avatar from '../components/Avatar';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { getErrorMessage } from '../utils/errors';
import { formatDate, formatSalary, fullName } from '../utils/format';

export default function EmployeeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [emp, setEmp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getEmployee(id)
      .then((data) => active && setEmp(data))
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  const onDelete = async () => {
    setDeleting(true);
    try {
      await deleteEmployee(id);
      toast.success(`${fullName(emp)} was deleted.`);
      navigate('/employees', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleting(false);
    }
  };

  if (loading) return <div className="text-center py-5" role="status"><Spinner animation="border" /></div>;
  if (error) {
    return (
      <Container className="py-4">
        <Alert variant="danger">{error}</Alert>
        <Button as={Link} to="/employees" variant="secondary">Back to list</Button>
      </Container>
    );
  }

  const item = (label, value) => (
    <Col xs={12} sm={6} className="mb-3">
      <div className="detail-label">{label}</div>
      <div className="fs-6">{value || '—'}</div>
    </Col>
  );

  return (
    <Container className="py-4" style={{ maxWidth: 820 }}>
      <Button as={Link} to="/employees" variant="link" className="px-0 mb-2">← Back to employees</Button>
      <Card className="page-card">
        <Card.Body className="p-4">
          <div className="d-flex flex-column flex-sm-row align-items-center gap-4 mb-4 text-center text-sm-start">
            <Avatar employee={emp} size={120} />
            <div>
              <h1 className="h3 mb-1">{fullName(emp)}</h1>
              <div className="text-muted">{emp.position} · {emp.department}</div>
            </div>
          </div>
          <Row>
            {item('First name', emp.first_name)}
            {item('Last name', emp.last_name)}
            {item('Email', emp.email)}
            {item('Position', emp.position)}
            {item('Department', emp.department)}
            {item('Salary', formatSalary(emp.salary))}
            {item('Date of joining', formatDate(emp.date_of_joining))}
            {item('Employee ID', <code>{emp._id}</code>)}
            {item('Created', formatDate(emp.created_at))}
            {item('Last updated', formatDate(emp.updated_at))}
          </Row>
          <div className="d-flex gap-2 justify-content-end">
            <Button variant="outline-danger" onClick={() => setConfirming(true)}>Delete</Button>
            <Button as={Link} to={`/employees/${id}/edit`}>Update</Button>
          </div>
        </Card.Body>
      </Card>
      <ConfirmDeleteModal employee={confirming ? emp : null} busy={deleting} onCancel={() => setConfirming(false)} onConfirm={onDelete} />
    </Container>
  );
}
