import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Container, Form, InputGroup, Row, Spinner, Table } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { deleteEmployee, getEmployees, searchEmployees } from '../api/employees';
import Avatar from '../components/Avatar';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { getErrorMessage } from '../utils/errors';
import { formatDate, formatSalary, fullName } from '../utils/format';
import useDebounce from '../utils/useDebounce';

export default function EmployeeList() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const debDepartment = useDebounce(department);
  const debPosition = useDebounce(position);
  const isSearching = Boolean(debDepartment.trim() || debPosition.trim());

  // Loads the full list, or calls the backend search API when a filter is set.
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    const request = isSearching
      ? searchEmployees({ department: debDepartment, position: debPosition }, controller.signal)
      : getEmployees();
    request
      .then((data) => setEmployees(Array.isArray(data) ? data : []))
      .catch((err) => {
        const msg = getErrorMessage(err);
        if (msg) setError(msg);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [debDepartment, debPosition, isSearching, reloadKey]);

  const clearSearch = () => {
    setDepartment('');
    setPosition('');
  };

  const confirmDelete = useCallback(async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteEmployee(toDelete._id);
      setEmployees((list) => list.filter((e) => e._id !== toDelete._id));
      toast.success(`${fullName(toDelete)} was deleted.`);
      setToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }, [toDelete]);

  return (
    <Container className="py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Employees</h1>
        <Button as={Link} to="/employees/add">+ Add Employee</Button>
      </div>

      <Card className="page-card mb-3">
        <Card.Body>
          <Form onSubmit={(e) => e.preventDefault()} role="search" aria-label="Search employees">
            <Row className="g-2 align-items-end">
              <Col xs={12} md={5}>
                <Form.Label htmlFor="search-department" className="small mb-1">Department</Form.Label>
                <InputGroup>
                  <Form.Control
                    id="search-department"
                    placeholder="e.g. Engineering"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    maxLength={60}
                  />
                </InputGroup>
              </Col>
              <Col xs={12} md={5}>
                <Form.Label htmlFor="search-position" className="small mb-1">Position</Form.Label>
                <Form.Control
                  id="search-position"
                  placeholder="e.g. Developer"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  maxLength={60}
                />
              </Col>
              <Col xs={12} md={2}>
                <Button variant="outline-secondary" className="w-100" onClick={clearSearch} disabled={!department && !position}>
                  Clear
                </Button>
              </Col>
            </Row>
          </Form>
          {isSearching && !loading && !error && (
            <div className="mt-2 small text-muted" aria-live="polite">
              <Badge bg="info" className="me-2">Search</Badge>
              {employees.length} result{employees.length === 1 ? '' : 's'}
              {debDepartment.trim() && <> · department contains “{debDepartment.trim()}”</>}
              {debPosition.trim() && <> · position contains “{debPosition.trim()}”</>}
            </div>
          )}
        </Card.Body>
      </Card>

      <Card className="page-card">
        <Card.Body className="p-0">
          {loading ? (
            <div className="text-center py-5" role="status">
              <Spinner animation="border" />
              <div className="mt-2 text-muted">Loading employees…</div>
            </div>
          ) : error ? (
            <Alert variant="danger" className="m-3 d-flex justify-content-between align-items-center">
              <span>{error}</span>
              <Button size="sm" variant="outline-danger" onClick={() => setReloadKey((k) => k + 1)}>Retry</Button>
            </Alert>
          ) : employees.length === 0 ? (
            <div className="text-center py-5 px-3">
              {isSearching ? (
                <>
                  <p className="h5">No employees match your search.</p>
                  <Button variant="link" onClick={clearSearch}>Clear search</Button>
                </>
              ) : (
                <>
                  <p className="h5">No employees yet</p>
                  <p className="text-muted">Add your first employee to get started.</p>
                  <Button as={Link} to="/employees/add">+ Add Employee</Button>
                </>
              )}
            </div>
          ) : (
            <Table responsive hover className="mb-0">
              <thead className="table-light">
                <tr>
                  <th scope="col">Employee</th>
                  <th scope="col">Position</th>
                  <th scope="col">Department</th>
                  <th scope="col" className="d-none d-lg-table-cell">Salary</th>
                  <th scope="col" className="d-none d-lg-table-cell">Joined</th>
                  <th scope="col" className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp._id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <Avatar employee={emp} size={40} />
                        <div>
                          <div className="fw-semibold">{fullName(emp)}</div>
                          <div className="small text-muted">{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{emp.position}</td>
                    <td>{emp.department}</td>
                    <td className="d-none d-lg-table-cell">{formatSalary(emp.salary)}</td>
                    <td className="d-none d-lg-table-cell">{formatDate(emp.date_of_joining)}</td>
                    <td className="text-end text-nowrap">
                      <Button size="sm" variant="outline-primary" className="me-1" onClick={() => navigate(`/employees/${emp._id}`)}>
                        View
                      </Button>
                      <Button size="sm" variant="outline-secondary" className="me-1" onClick={() => navigate(`/employees/${emp._id}/edit`)}>
                        Update
                      </Button>
                      <Button size="sm" variant="outline-danger" onClick={() => setToDelete(emp)}>
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      <ConfirmDeleteModal employee={toDelete} busy={deleting} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />
    </Container>
  );
}
