import { useState } from 'react';
import { Alert, Button, Card, Form, Spinner } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/errors';
import { EMAIL_RE } from '../utils/validation';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  const validate = () => {
    const e = {};
    const id = values.identifier.trim();
    if (!id) e.identifier = 'Username or email is required.';
    else if (id.includes('@') && !EMAIL_RE.test(id)) e.identifier = 'Enter a valid email address.';
    if (!values.password) e.password = 'Password is required.';
    return e;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitting(true);
    try {
      const data = await login(values.identifier, values.password);
      toast.success(`Welcome back, ${data.user?.username || ''}!`);
      const to = location.state?.from?.pathname || '/employees';
      navigate(to, { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <Card className="page-card auth-card">
        <Card.Body className="p-4">
          <h1 className="h3 mb-1">Log in</h1>
          <p className="text-muted mb-4">Manage your employees.</p>
          {serverError && <Alert variant="danger" role="alert">{serverError}</Alert>}
          <Form noValidate onSubmit={onSubmit}>
            <Form.Group className="mb-3" controlId="identifier">
              <Form.Label>Username or email</Form.Label>
              <Form.Control
                name="identifier"
                autoComplete="username"
                value={values.identifier}
                onChange={onChange}
                isInvalid={Boolean(errors.identifier)}
                autoFocus
              />
              <Form.Control.Feedback type="invalid">{errors.identifier}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-4" controlId="password">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                name="password"
                autoComplete="current-password"
                value={values.password}
                onChange={onChange}
                isInvalid={Boolean(errors.password)}
              />
              <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
            </Form.Group>
            <Button type="submit" className="w-100" disabled={submitting}>
              {submitting ? <><Spinner size="sm" animation="border" className="me-2" />Logging in…</> : 'Log in'}
            </Button>
          </Form>
          <p className="mt-3 mb-0 text-center">
            No account? <Link to="/signup">Sign up</Link>
          </p>
        </Card.Body>
      </Card>
    </div>
  );
}
