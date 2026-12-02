import { useState } from 'react';
import { Alert, Button, Card, Form, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, getFieldErrors } from '../utils/errors';
import { EMAIL_RE, PASSWORD_RE, USERNAME_RE } from '../utils/validation';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ username: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!values.username.trim()) e.username = 'Username is required.';
    else if (!USERNAME_RE.test(values.username.trim())) e.username = '3-30 characters: letters, numbers, _ . -';
    if (!values.email.trim()) e.email = 'Email is required.';
    else if (!EMAIL_RE.test(values.email.trim())) e.email = 'Enter a valid email address.';
    if (!values.password) e.password = 'Password is required.';
    else if (!PASSWORD_RE.test(values.password)) e.password = 'At least 8 characters, with a letter and a number.';
    if (values.confirm !== values.password) e.confirm = 'Passwords do not match.';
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
      await signup({ username: values.username.trim(), email: values.email.trim(), password: values.password });
      toast.success('Account created! Please log in.');
      navigate('/login', { replace: true });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, type = 'text', autoComplete, help) => (
    <Form.Group className="mb-3" controlId={name}>
      <Form.Label>{label}</Form.Label>
      <Form.Control
        type={type}
        name={name}
        autoComplete={autoComplete}
        value={values[name]}
        onChange={onChange}
        isInvalid={Boolean(errors[name])}
        aria-describedby={help ? `${name}-help` : undefined}
      />
      {help && !errors[name] && <Form.Text id={`${name}-help`} muted>{help}</Form.Text>}
      <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
    </Form.Group>
  );

  return (
    <div className="auth-wrapper">
      <Card className="page-card auth-card">
        <Card.Body className="p-4">
          <h1 className="h3 mb-1">Create an account</h1>
          <p className="text-muted mb-4">It only takes a minute.</p>
          {serverError && <Alert variant="danger" role="alert">{serverError}</Alert>}
          <Form noValidate onSubmit={onSubmit}>
            {field('username', 'Username', 'text', 'username')}
            {field('email', 'Email', 'email', 'email')}
            {field('password', 'Password', 'password', 'new-password', 'At least 8 characters, with a letter and a number.')}
            {field('confirm', 'Confirm password', 'password', 'new-password')}
            <Button type="submit" className="w-100 mt-2" disabled={submitting}>
              {submitting ? <><Spinner size="sm" animation="border" className="me-2" />Creating…</> : 'Sign up'}
            </Button>
          </Form>
          <p className="mt-3 mb-0 text-center">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </Card.Body>
      </Card>
    </div>
  );
}
