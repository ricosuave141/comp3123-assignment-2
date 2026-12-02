import { Button, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NotFound() {
  const { isAuthenticated } = useAuth();
  return (
    <Container className="py-5 text-center">
      <h1 className="display-4">404</h1>
      <p className="lead">Sorry, that page doesn’t exist.</p>
      <Button as={Link} to={isAuthenticated ? '/employees' : '/login'}>
        {isAuthenticated ? 'Go to employees' : 'Go to login'}
      </Button>
    </Container>
  );
}
