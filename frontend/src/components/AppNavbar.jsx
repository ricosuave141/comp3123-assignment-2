import { Button, Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AppNavbar() {
  const { isAuthenticated, user, logout } = useAuth();
  return (
    <Navbar bg="primary" variant="dark" expand="md" sticky="top">
      <Container>
        <Navbar.Brand as={Link} to={isAuthenticated ? '/employees' : '/login'}>
          Employee Management
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          {isAuthenticated ? (
            <>
              <Nav className="me-auto">
                <Nav.Link as={NavLink} to="/employees" end>Employees</Nav.Link>
                <Nav.Link as={NavLink} to="/employees/add">Add Employee</Nav.Link>
              </Nav>
              <Nav className="align-items-md-center gap-2">
                <Navbar.Text className="text-white-50">
                  Signed in as <span className="text-white fw-semibold">{user?.username}</span>
                </Navbar.Text>
                <Button variant="outline-light" size="sm" onClick={logout}>Logout</Button>
              </Nav>
            </>
          ) : (
            <Nav className="ms-auto">
              <Nav.Link as={NavLink} to="/login">Login</Nav.Link>
              <Nav.Link as={NavLink} to="/signup">Sign up</Nav.Link>
            </Nav>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
