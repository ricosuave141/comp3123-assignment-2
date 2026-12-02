# COMP 3123 – Assignment 2: Full-Stack Employee Management

A full-stack app where each user signs up, logs in and manages **their own** employees: list, add, view, update and delete them, search by department or position, and upload a profile picture for each employee.

| Layer | Tech |
|---|---|
| Frontend | React 18 (Vite), React Router 6, React-Bootstrap 5, Axios, react-toastify |
| Backend | Node.js 22, Express 4, Mongoose 8, JWT, bcrypt, Multer, Helmet, express-rate-limit, express-validator, Morgan |
| Database | MongoDB 7 (+ mongo-express UI) |
| Deployment | Docker Compose (4 services) |

> **Vite note:** the frontend uses Vite instead of Create React App. It runs on port 5173 in dev (`npm run dev`), and its environment variables must start with `VITE_`.

---

## Architecture

```
Browser (React SPA)  ──Axios + "Authorization: Bearer <JWT>"──▶  Express API (:3000)  ──Mongoose──▶  MongoDB
        ▲                                                            │
        └──────────────── <img src="http://localhost:3000/uploads/<uuid>.png"> ◀── express.static(uploads/)
```

- The React app never talks to MongoDB. Only the backend does.
- The backend reaches MongoDB by its Compose service name (`mongo`), not `localhost`.
- Every employee document has an `owner` (the user id), and every query filters by `owner = <id from the verified JWT>`. The client never sends a user id.

```
comp3123/
├── docker-compose.yml        # mongo, mongo-express, backend, frontend
├── .env.example              # compose variables (copy to .env)
├── postman/                  # Postman collection
├── backend/
│   ├── Dockerfile  .env.example
│   └── src/
│       ├── server.js  app.js
│       ├── config/env.js
│       ├── models/ (User, Employee)
│       ├── routes/ controllers/
│       ├── middleware/ (auth, upload, validate, errorHandler)
│       └── utils/ (logger, ApiError)
└── frontend/
    ├── Dockerfile  nginx.conf  .env.example
    └── src/
        ├── api/ (client.js = shared Axios instance + interceptors, auth.js, employees.js)
        ├── context/AuthContext.jsx
        ├── components/ (AppNavbar, ProtectedRoute, PublicOnlyRoute, Avatar, ConfirmDeleteModal)
        ├── pages/ (Login, Signup, EmployeeList, EmployeeForm, EmployeeDetails, NotFound)
        └── utils/ (errors, format, validation, useDebounce)
```

---

## Run with Docker (recommended)

```bash
git clone <your-repo-url> && cd comp3123
cp .env.example .env              # then edit: set real passwords + a long JWT_SECRET
docker compose up --build
```

| What | URL |
|---|---|
| React app | http://localhost:8082 |
| API | http://localhost:3000 (health: http://localhost:3000/health) |
| mongo-express (DB viewer) | http://localhost:8081 (log in with ME_USER / ME_PASSWORD) |

To stop everything: `docker compose down`. Add `-v` to also wipe the database and uploaded pictures.

**Volumes:**
- `mongo_data` keeps the database.
- `uploads_data` keeps the profile pictures.
- `logs_data` keeps the backend logs. To read them: `docker compose exec backend cat logs/app.log`.

MongoDB is **not** published to the host. Only the backend and mongo-express can reach it, over the internal Compose network. That keeps the database off your machine's open ports, and you can browse the data through mongo-express instead.

## Run locally (without Docker)

You need Node 20+ and a MongoDB running on `localhost:27017`.

```bash
# backend
cd backend
cp .env.example .env           # CORS_ORIGIN=http://localhost:5173
npm install
npm run dev                    # http://localhost:3000

# frontend (new terminal)
cd frontend
cp .env.example .env           # VITE_API_URL=http://localhost:3000
npm install
npm run dev                    # http://localhost:5173
```

## API tests

In Postman, import `postman/COMP3123_Assignment2_AaronBalayo_101575606.postman_collection.json` and run the folders in order.
- The login request saves `{{token}}`, and the create request saves `{{eid}}`.
- For the requests that upload a file, choose an image in the **Body** tab first.
- For the wrong-file-type request, choose a `.pdf` or `.txt` file instead.

---

## Environment variables

**Backend (`backend/.env`, or set by Compose)**

| Variable | Purpose | Example |
|---|---|---|
| `PORT` | API port | `3000` |
| `MONGODB_URI` | Mongo connection string | `mongodb://localhost:27017/comp3123_assignment2` |
| `JWT_SECRET` | Key used to sign JWTs (long and random) | — |
| `JWT_EXPIRES_IN` | Token lifetime | `1h` |
| `CORS_ORIGIN` | The only frontend origin allowed (`*` is rejected) | `http://localhost:5173` |
| `MAX_UPLOAD_BYTES` | Max picture size | `2097152` (2 MB) |
| `AUTH_RATE_LIMIT_MAX` / `AUTH_RATE_LIMIT_WINDOW_MS` | Login and signup attempts allowed per window | `10` / `900000` |

**Frontend (`frontend/.env`)**

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend base URL. It is visible in the browser, so it must never hold a secret. |

**Compose (`.env` at the root)**

`MONGO_ROOT_USER`, `MONGO_ROOT_PASSWORD`, `ME_USER`, `ME_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `VITE_API_URL` and `AUTH_RATE_LIMIT_MAX`. Placeholders for all of them are in `.env.example`.

---

## API endpoints

Base URL: `http://localhost:3000`. Every route under `/api/v1/emp` needs the header `Authorization: Bearer <jwt>`.

| Method | Path | Success | Notes |
|---|---|---|---|
| GET | `/health` | 200 | Reports API and DB status (503 if the DB is down) |
| POST | `/api/v1/user/signup` | 201 | `{username, email, password}`. Errors: 400 validation, 409 duplicate, 429 rate limit |
| POST | `/api/v1/user/login` | 200 | `{username or email, password}` returns `{jwt_token, user}`. Errors: 401, 429 |
| GET | `/api/v1/emp/employees` | 200 | Only the caller's employees |
| POST | `/api/v1/emp/employees` | 201 | `multipart/form-data`: the employee fields plus an optional `profile_picture` |
| GET | `/api/v1/emp/employees/search?department=&position=` | 200 | Partial, case-insensitive match, scoped to the caller. Returns `[]` if nothing matches. 400 if both params are missing |
| GET | `/api/v1/emp/employees/:eid` | 200 | 404 if the employee doesn't exist or isn't yours |
| PUT | `/api/v1/emp/employees/:eid` | 200 | multipart. A new `profile_picture` replaces the old file. `remove_picture=true` clears it |
| DELETE | `/api/v1/emp/employees?eid=:eid` | 204 | Also deletes the stored picture |

**Employee fields:**
- `first_name`, `last_name`, `email` (unique per owner), `position`, `department`
- `salary` (a number ≥ 0) and `date_of_joining` (YYYY-MM-DD)
- `profile_picture` (a path like `/uploads/<uuid>.png`)
- `created_at` and `updated_at`, which are set automatically

**Errors** always come back as JSON in the form `{ "status": false, "message": "...", "errors"?: [{field, message}] }`. Possible codes are 400, 401, 403, 404, 409, 429 and 500. Stack traces are never sent to the client.

---

## Authentication flow

1. **Signup.** The password is hashed with bcrypt (cost 12) before it is stored. The plain password is never stored or logged.
2. **Login.** The user logs in with a username or an email. The server checks the password with bcrypt and signs a JWT `{sub: userId, username}` that expires after 1h.
3. **Storage.** The frontend keeps the token in `localStorage` through `AuthContext`, so the session survives a page refresh. The token is never written to the console.
4. **Requests.** The shared Axios instance (`src/api/client.js`) has a request interceptor that adds `Authorization: Bearer <token>`.
5. **Expiry.** On any **401** from a protected endpoint, the response interceptor clears the session, shows a "session expired" toast and redirects to `/login`.
6. **Per-user data.** The `auth` middleware takes the user id **only** from the verified token. Every employee query includes `owner: req.user.id`, so another user's employee looks exactly like one that doesn't exist (404).
7. **Logout.** Logout clears the token and user, then navigates to `/login` with `replace`. `ProtectedRoute` checks the auth state on every render, so the back button can't reopen a protected page.

**localStorage vs. httpOnly cookies:**
- **localStorage** is simple and works across origins, but any script running on the page can read it. An XSS bug could therefore steal the token.
- **An httpOnly + SameSite cookie** can't be read by JavaScript at all. That's safer against XSS, but you need CSRF protection and CORS set up with credentials.
- **What this app does to limit the risk:** React escapes output by default, tokens expire after 1h, and no third-party scripts are loaded.

## Security measures

- **Passwords:** bcrypt hashes, and the password field is stripped from every JSON response.
- **JWT:** tokens are signed with the secret from the environment, expire, and must be sent as a Bearer header.
- **Ownership:** checked on the server for every list, get, update, delete and search.
- **Validation:** `express-validator` checks all request bodies, params and queries. Mongoose schema validation and per-owner unique indexes back this up.
- **Helmet:** sets the security headers. `crossOriginResourcePolicy: cross-origin` lets the React origin display images from `/uploads`.
- **CORS:** only the origins listed in `CORS_ORIGIN` are allowed, and `*` is refused at startup. The `Authorization` header and the GET/POST/PUT/DELETE methods are allowed.
- **Rate limiting:** `/user/login` and `/user/signup` are limited (10 per 15 min by default). Over the limit the API returns a JSON 429, and the frontend shows that message.
- **Search safety:** user input is regex-escaped before it goes into a `$regex`, so `.*` is matched literally. Both inputs are limited to 60 characters.
- **Upload safety:**
  - Only JPEG, PNG and WebP files are accepted, checked by both MIME type **and** the file's magic bytes.
  - Files over 2 MB are rejected.
  - Each file is saved under a random UUID name, and the user's original filename is never used.
  - The file extension is derived from the MIME type.
  - Files are served with `express.static`, with directory listing and dotfiles turned off.
  - Deletes use `path.basename` to block path traversal.
  - A file is removed when its employee is deleted, when its picture is replaced, or when its request fails validation.
- **Images in MongoDB:** only the image path is stored, never the image bytes.

## Frontend routing and Axios

| Route | Access |
|---|---|
| `/login`, `/signup` | Public. Logged-in users are redirected to `/employees` |
| `/employees` | Protected. The list, with search |
| `/employees/add` | Protected |
| `/employees/:id` | Protected. Details |
| `/employees/:id/edit` | Protected. Update form, pre-filled |
| `*` | Not Found page |

- **Search** calls the backend search API. It waits 400 ms after typing stops, cancels any older request still in flight, and has a Clear button.
- **Pictures:** the forms check the file type and size before upload and show a preview. An employee without a picture shows their initials instead.
- **States:** pages show loading, empty and error states, and success or failure toasts.
- **Errors:** every error goes through `utils/errors.js`, which turns 400, 401, 403, 404, 409, 413, 429, 5xx and network errors into friendly messages.

## Logging and health

- **`logs/app.log`:** a JSON app log with signups, logins (user id only), failed logins and server errors.
- **`logs/access.log`:** a Morgan "combined" access log, which doesn't include the Authorization header or request bodies.
- **Never logged:** passwords, JWTs and secrets.
- **Health check:** `GET /health` returns `{status, db, uptime}`. The Docker health check calls it.

## Known limitations

- The JWT is kept in localStorage (see the trade-off above), and there are no refresh tokens. Users log in again after 1h.
- The rate-limit counters are kept in memory, so they reset when the server restarts and aren't shared between instances.
- Pictures are stored on a Docker volume on the local disk. In the cloud you would use S3 or Cloudinary instead.
- There are no automated unit tests. Testing is done manually through Postman and the UI.
