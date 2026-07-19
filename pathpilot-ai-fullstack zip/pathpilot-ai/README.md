# PathPilot AI — Career Roadmap Generator

A full-stack web app that collects a student's background through a form,
sends it to Claude for analysis, and returns a personalized, step-by-step
career roadmap — downloadable as a PDF. Free for the first 5 roadmaps per
account, then ₹10/roadmap via Razorpay.

```
pathpilot-ai/
├── backend/     FastAPI + SQLAlchemy + Claude + Razorpay + reportlab
└── frontend/    React + Vite + Tailwind CSS
```

## What's included

- **Auth**: email/password signup & login (JWT), forgot/reset password.
  Google login has a clearly marked stub in `auth_router.py` to wire up
  when you have OAuth credentials.
- **9 pages**: Home, About, Login/Register/Forgot Password, Dashboard,
  Career Roadmap Form, AI Result page (cards), Contact, Account.
- **AI roadmap generation** via the Claude API, strict JSON output.
- **Razorpay paywall**: first 5 roadmaps free, then ₹10 each, with
  server-side signature verification (never trust the client).
- **PDF export** of any saved roadmap (reportlab).
- **Dark mode**: a toggle in the nav, persisted per-browser, covering every page.
- **Account page**: upload/remove a profile photo (auto-resized server-side
  with Pillow), update your name, change your password.
- **Progress tracker**: check off individual roadmap steps; progress bar and
  per-card completion count on the dashboard.
- **Regenerate**: re-run the AI on the same saved profile for a fresh take
  (counts as a new generation under the same free/paid rules).
- **Rename & delete roadmaps** from the dashboard.
- **Draft autosave**: the roadmap form saves your in-progress answers to
  the browser as you type, so a refresh doesn't lose them.
- **Insights chart**: a small bar chart on the dashboard showing your most
  frequently recommended careers across all your roadmaps.
- **Database**: SQLite by default (Users, Roadmaps, Payments, UsageHistory,
  ContactMessages) — swap the connection string for Postgres/MySQL later.
- **Security**: bcrypt password hashing, JWT auth, per-IP rate limiting,
  Pydantic input validation on every endpoint, no secrets hard-coded.

## Prerequisites

- Python 3.11+
- Node.js 18+
- An Anthropic API key ([console.anthropic.com](https://console.anthropic.com))
- A Razorpay account (test mode is fine to start) for `Key ID` / `Key Secret`

## Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# now edit .env and fill in:
#   JWT_SECRET_KEY        (any long random string)
#   ANTHROPIC_API_KEY
#   RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET

uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000`. Interactive docs (Swagger UI) are
at `http://localhost:8000/docs`. The SQLite database file is created
automatically on first run.

## Frontend setup

```bash
cd frontend
npm install

cp .env.example .env
# VITE_API_BASE_URL should point at your backend, e.g. http://localhost:8000

npm run dev
```

The app runs at `http://localhost:5173`.

## Running both together

Open two terminals — one for `uvicorn app.main:app --reload` in `backend/`,
one for `npm run dev` in `frontend/`. Visit `http://localhost:5173`.

## Environment variables reference

**backend/.env**
| Variable | Purpose |
|---|---|
| `JWT_SECRET_KEY` | Signs auth tokens — must be a long random secret |
| `ANTHROPIC_API_KEY` | Claude API key for roadmap generation |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Razorpay dashboard credentials |
| `FREE_ROADMAP_ATTEMPTS` | Default `5` |
| `PRICE_PER_ROADMAP_PAISE` | Default `1000` (₹10.00) |
| `DATABASE_URL` | Default SQLite; set to a Postgres/MySQL URL for production |
| `FRONTEND_URL` | Used for CORS — set to your deployed frontend URL in production |

**frontend/.env**
| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Where the backend API is reachable |

## Deploying to AWS (outline)

1. **Backend**: containerize with a simple Dockerfile (`uvicorn` entrypoint)
   and deploy to Elastic Beanstalk, ECS/Fargate, or an EC2 instance behind
   Nginx. Set all `backend/.env` values as real environment variables in
   your deployment config — never commit `.env` itself.
2. **Database**: for production, point `DATABASE_URL` at an RDS Postgres
   instance instead of SQLite.
3. **Frontend**: run `npm run build` in `frontend/`, then serve the
   generated `dist/` folder via S3 + CloudFront, or Amplify Hosting.
4. **CORS**: set `FRONTEND_URL` in the backend to your deployed frontend's
   real domain.
5. **Secrets**: use AWS Secrets Manager or Parameter Store rather than
   plain environment variables where possible.

## Notes / what's intentionally left as a stub

- **Google login**: the button/flow isn't wired up yet — `auth_router.py`
  has a clear spot to add `google-auth` token verification once you have
  a Google OAuth client ID.
- **Email delivery**: `forgot-password` currently logs the reset token to
  the server console instead of emailing it — swap in SES/SendGrid when
  you're ready to send real emails.
- **Avatar storage**: uploaded profile photos are saved to `backend/static/avatars/`
  on local disk. Fine for local development and single-instance deployments;
  for a multi-instance/production deployment, swap this for S3 (or similar)
  so avatars survive redeploys and are shared across instances.
- **AWS deployment**: the outline above covers the shape of it, but actual
  Terraform/CDK/Beanstalk config depends on your AWS setup and wasn't
  generated, since it's account- and infra-specific.

## Next steps

Ask me to wire up Google login, email delivery, or write the Dockerfile/CI
config whenever you're ready — this covers everything from the original
spec end-to-end and runs locally as-is once your API keys are in place.
