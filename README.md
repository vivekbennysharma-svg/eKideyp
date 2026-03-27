# eKideyp — Teaching & Learning Platform

A full-stack web application for teachers and students to manage classes, notes, quizzes, assignments, grades, and private messaging.

---

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, React Router v6, Vite     |
| Backend  | Node.js, Express                    |
| Email    | Nodemailer (SMTP)                   |
| Auth     | express-session + bcryptjs          |
| Data     | In-memory (resets on server restart)|

---

## Project Structure

```
eKideyp/
├── server/               # Express backend
│   ├── index.js          # App entry point
│   ├── db.js             # In-memory data store
│   ├── mailer.js         # Nodemailer OTP sender
│   └── routes/
│       ├── auth.routes.js
│       ├── class.routes.js
│       ├── post.routes.js
│       ├── grade.routes.js
│       └── message.routes.js
├── client/               # React frontend (Vite)
│   ├── public/
│   │   ├── logo.png      # eKideyp logo
│   │   └── dorji.png     # Dorji symbol
│   └── src/
│       ├── api/          # Axios API client
│       ├── context/      # AuthContext
│       ├── pages/        # Route-level components
│       ├── components/   # Reusable UI + modals + posts
│       └── styles/       # globals.css design system
├── .env                  # Environment variables (create from .env.example)
├── .env.example
└── package.json
```

---

## Local Development Setup

### 1. Clone and install dependencies

```bash
git clone <your-repo-url>
cd eKideyp

# Install server dependencies
npm install

# Install client dependencies
cd client && npm install && cd ..
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` with your SMTP credentials:

```env
PORT=3000
SESSION_SECRET=change_this_to_a_long_random_string

# Gmail example — use an App Password, not your real password
# Google Account → Security → 2-Step Verification → App Passwords
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_char_app_password
EMAIL_FROM="eKideyp <your_email@gmail.com>"
```

> **Free alternative:** [Brevo](https://brevo.com) gives 300 free emails/day.
> ```
> EMAIL_HOST=smtp-relay.brevo.com
> EMAIL_PORT=587
> EMAIL_USER=your_brevo_login_email
> EMAIL_PASS=your_brevo_smtp_key
> ```

### 3. Run in development

Open two terminals:

**Terminal 1 — Backend:**
```bash
npm run dev
# Express runs on http://localhost:3000
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
# Vite runs on http://localhost:5173
# /api requests are proxied to localhost:3000
```

Open `http://localhost:5173` in your browser.

---

## Demo Accounts

The server seeds these accounts on startup (password: `password`):

| Name              | Email                  | Role    |
|-------------------|------------------------|---------|
| Dr. Ananya Krishnan | ananya@school.edu    | Teacher |
| Ravi Shankar      | ravi@student.edu       | Student |
| Meena Pillai      | meena@student.edu      | Student |

---

## Production Deployment

### Build the frontend

```bash
cd client
npm run build
# Produces client/dist/
```

### Set environment variable

```bash
NODE_ENV=production
```

Express will serve `client/dist/` as static files and handle all `/api/*` routes. One process, one port.

### Deploy to Render (recommended — free tier)

1. Push your code to GitHub.
2. Go to [render.com](https://render.com) → New → Web Service.
3. Connect your repo.
4. Set:
   - **Build Command:** `npm install && cd client && npm install && npm run build`
   - **Start Command:** `npm start`
   - **Environment:** Add all variables from `.env.example`
5. Deploy.

### Deploy to Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

railway login
railway init
railway up
```

Add environment variables in the Railway dashboard under your project settings.

### Deploy to Fly.io

```bash
# Install flyctl
brew install flyctl   # or see fly.io/docs/hands-on/install-flyctl

fly auth login
fly launch
fly secrets set SESSION_SECRET=... EMAIL_USER=... EMAIL_PASS=...
fly deploy
```

---

## Features

### Authentication
- Register with name, email, password, and role (teacher/student)
- Email OTP verification on registration only (10-minute expiry)
- Login with email + password — no OTP needed
- Session-based auth via express-session

### Classes
- Teachers create classes with a unique code, colour, and term name
- Students join using the class code
- Both teachers and students can be in multiple classes
- Teacher can manage (remove) students per class

### Posts
- **Notes** — rich text content for students to read
- **Quizzes** — configurable timer, start/end window, one attempt, one-at-a-time or all-at-once display
- **Assignments** — text or offline submission, teacher can grade any student at any time regardless of submission status

### Gradebook
- Full table view: all students × all graded posts
- Colour-coded cells: green (graded), amber (submitted/pending), red (not submitted), grey (not applicable)
- Per-student quiz breakdown with answer review

### Term Management
- Teacher ends term → final report generated and frozen as a snapshot
- Past classes archived in sidebar (read-only for everyone)
- Teacher can permanently delete a past class record
- Students see their own results in past classes

### Private Messaging
- Students ask teachers directly without other students seeing
- Full conversation threads per class

---

## Notes on In-Memory Data

All data is stored in `server/db.js` in RAM. **It resets every time the server restarts.** This is intentional for the current version. To add persistence, replace `db.js` with a database like:

- **SQLite** (file-based, no server needed) — good for small deployments
- **PostgreSQL** (via Render's free PostgreSQL add-on) — recommended for production
- **MongoDB Atlas** (free tier) — flexible document store

The service layer in `routes/` is already cleanly separated from `db.js`, so swapping the data layer requires changes only in `db.js` and the route files.
