# Rohan K P – Portfolio (React + Tailwind + Django)

Django serves: `GET /api/projects/`, `POST /api/contact/` (saved to DB, view in /admin), `GET /api/resumes/resume/` (PDF download).
Django also serves the built React app.

## Dev (two terminals)
    cd backend && python -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt && python manage.py migrate
    python manage.py createsuperuser && python manage.py runserver      # :8000
    cd frontend && npm install && npm run dev                            # :5173 (proxies /api)

## Production-style (single server)
    cd frontend && npm install && npm run build      # -> frontend/dist
    cd ../backend && python manage.py runserver      # http://127.0.0.1:8000
Env vars: DJANGO_SECRET_KEY, DJANGO_DEBUG=0, DJANGO_ALLOWED_HOSTS=example.com
Edit projects in /admin (Portfolio > Projects). Replace PDFs in backend/resumes/ (same file name) to update downloads.

## Deploy (Render)
1. Push this repo to GitHub. 2. Render > New > Blueprint > pick the repo (uses `render.yaml`: web service + free Postgres).
3. Set `DJANGO_SUPERUSER_PASSWORD` when prompted, and `DJANGO_ALLOWED_HOSTS` to your domain if you have one (the onrender.com host is added automatically).
4. After deploy: https://<app>.onrender.com, admin at /admin.
