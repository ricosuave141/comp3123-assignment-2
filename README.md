# COMP 3123 Assignment 2: Employee Management App

**Aaron Balayo, 101575606**

A full-stack app where users sign up, log in and manage their own employees: add, view, update, delete, search by department or position, and upload a profile picture.

## Technologies

- **Frontend:** React (Vite), React Router, React-Bootstrap, Axios
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcrypt, Multer
- **Deployment:** Docker Compose (MongoDB, mongo-express, backend, frontend)

## Architecture

The React app calls the Express API with Axios and sends the JWT in the `Authorization` header. Only the backend talks to MongoDB. Profile pictures are stored on disk in `uploads/` and served by the backend. MongoDB only stores the file path.

## Running

```
docker compose up --build
```

- Frontend: http://localhost:8082
- Backend: http://localhost:3000
- Database viewer: http://localhost:8081

Settings come from a `.env` file. See `.env.example` for the variables.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/user/signup` | Create an account |
| POST | `/api/v1/user/login` | Log in with username or email, returns a JWT |
| GET | `/api/v1/emp/employees` | List your employees |
| POST | `/api/v1/emp/employees` | Add an employee (with an optional picture) |
| GET | `/api/v1/emp/employees/:eid` | Get one employee |
| PUT | `/api/v1/emp/employees/:eid` | Update an employee (can replace the picture) |
| DELETE | `/api/v1/emp/employees?eid=` | Delete an employee |
| GET | `/api/v1/emp/employees/search?department=&position=` | Search your employees |
| GET | `/health` | Health check |

All `/emp` routes require a login.

## Authentication

Passwords are hashed with bcrypt. Logging in returns a JWT, which the frontend stores in localStorage and attaches to every request through an Axios interceptor. If the token expires (401), the user is logged out and sent to the login page. Each user can only see and change their own employees, because the server reads the user id from the token, never from the request.

## Security

- Helmet security headers
- CORS limited to the frontend's address
- Rate limiting on login and signup
- Input validation on all requests
- Search input is escaped before it is used in a database query
- Picture uploads: JPEG, PNG or WebP only, 2 MB max, saved under random filenames
- Secrets are kept in `.env` and never committed

## Testing

API tests are in the Postman collection in the `postman/` folder.

## Known Limitations

- Tokens are stored in localStorage. An httpOnly cookie would be safer against XSS attacks.
- Users have to log in again after 1 hour, because there are no refresh tokens.
- Pictures are stored on local disk, not on cloud storage.
