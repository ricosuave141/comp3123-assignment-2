import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { createEmployee, getEmployee, updateEmployee } from '../api/employees';
import Avatar from '../components/Avatar';
import { getErrorMessage, getFieldErrors } from '../utils/errors';
import { toInputDate } from '../utils/format';
import { validateEmployee, validateImage } from '../utils/validation';

const EMPTY = { first_name: '', last_name: '', email: '', position: '', department: '', salary: '', date_of_joining: '' };

export default function EmployeeForm({ mode }) {
  const isEdit = mode === 'edit';
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInput = useRef(null);

  const [values, setValues] = useState(EMPTY);
  const [existing, setExisting] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [removePicture, setRemovePicture] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Pre-fill the form when editing.
  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    getEmployee(id)
      .then((emp) => {
        if (!active) return;
        setExisting(emp);
        setValues({
          first_name: emp.first_name || '',
          last_name: emp.last_name || '',
          email: emp.email || '',
          position: emp.position || '',
          department: emp.department || '',
          salary: emp.salary ?? '',
          date_of_joining: toInputDate(emp.date_of_joining),
        });
      })
      .catch((err) => active && setLoadError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id, isEdit]);

  // Object URL for the local preview; revoke it to avoid memory leaks.
  useEffect(() => {
    if (!file) { setPreview(null); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const onChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  const onFile = (e) => {
    const f = e.target.files?.[0] || null;
    const msg = validateImage(f);
    if (msg) {
      setErrors((er) => ({ ...er, profile_picture: msg }));
      setFile(null);
      e.target.value = '';
      return;
    }
    setErrors((er) => ({ ...er, profile_picture: undefined }));
    setFile(f);
    setRemovePicture(false);
  };

  const clearFile = () => {
    setFile(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const found = validateEmployee(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitting(true);
    try {
      const payload = { ...values, first_name: values.first_name.trim(), last_name: values.last_name.trim(), email: values.email.trim() };
      if (isEdit) {
        await updateEmployee(id, payload, file, removePicture);
        toast.success('Employee updated.');
        navigate(`/employees/${id}`);
      } else {
        const res = await createEmployee(payload, file);
        toast.success('Employee added.');
        navigate(`/employees/${res.employee_id}`);
      }
    } catch (err) {
      setErrors(getFieldErrors(err));
      const msg = getErrorMessage(err);
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-5" role="status"><Spinner animation="border" /></div>;
  }
  if (loadError) {
    return (
      <Container className="py-4">
        <Alert variant="danger">{loadError}</Alert>
        <Button as={Link} to="/employees" variant="secondary">Back to list</Button>
      </Container>
    );
  }

  const field = (name, label, props = {}) => (
    <Form.Group as={Col} xs={12} md={6} className="mb-3" controlId={name}>
      <Form.Label>{label}</Form.Label>
      <Form.Control name={name} value={values[name]} onChange={onChange} isInvalid={Boolean(errors[name])} {...props} />
      <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
    </Form.Group>
  );

  const showExisting = isEdit && existing?.profile_picture && !removePicture && !file;

  return (
    <Container className="py-4" style={{ maxWidth: 820 }}>
      <h1 className="h3 mb-3">{isEdit ? 'Update Employee' : 'Add Employee'}</h1>
      <Card className="page-card">
        <Card.Body className="p-4">
          {serverError && <Alert variant="danger" role="alert">{serverError}</Alert>}
          <Form noValidate onSubmit={onSubmit}>
            <Row>
              {field('first_name', 'First name', { autoComplete: 'off' })}
              {field('last_name', 'Last name', { autoComplete: 'off' })}
              {field('email', 'Email', { type: 'email', autoComplete: 'off' })}
              {field('position', 'Position')}
              {field('department', 'Department')}
              {field('salary', 'Salary (CAD)', { type: 'number', min: 0, step: '0.01', inputMode: 'decimal' })}
              {field('date_of_joining', 'Date of joining', { type: 'date' })}
            </Row>

            <Form.Group className="mb-3" controlId="profile_picture">
              <Form.Label>Profile picture <span className="text-muted small">(JPEG, PNG or WebP, max 2 MB)</span></Form.Label>
              <div className="d-flex align-items-center gap-3 flex-wrap">
                {preview ? (
                  <img src={preview} alt="Selected profile preview" className="avatar preview-img" />
                ) : showExisting ? (
                  <Avatar employee={existing} size={96} />
                ) : (
                  <Avatar employee={values} size={96} />
                )}
                <div className="flex-grow-1">
                  <Form.Control
                    ref={fileInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={onFile}
                    isInvalid={Boolean(errors.profile_picture)}
                  />
                  <Form.Control.Feedback type="invalid">{errors.profile_picture}</Form.Control.Feedback>
                  <div className="mt-2 d-flex gap-2">
                    {file && <Button size="sm" variant="outline-secondary" onClick={clearFile}>Remove selected file</Button>}
                    {showExisting && (
                      <Button size="sm" variant="outline-danger" onClick={() => setRemovePicture(true)}>Remove current picture</Button>
                    )}
                    {removePicture && !file && (
                      <span className="small text-danger">Picture will be removed on save. <Button size="sm" variant="link" className="p-0" onClick={() => setRemovePicture(false)}>Undo</Button></span>
                    )}
                  </div>
                </div>
              </div>
            </Form.Group>

            <div className="d-flex gap-2 justify-content-end mt-4">
              <Button variant="secondary" onClick={() => navigate(-1)} disabled={submitting}>Cancel</Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <><Spinner size="sm" animation="border" className="me-2" />Saving…</> : isEdit ? 'Save changes' : 'Add employee'}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}
