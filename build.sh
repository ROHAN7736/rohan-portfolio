#!/usr/bin/env bash
set -o errexit
(cd frontend && npm install && npm run build)
cd backend
pip install -r requirements.txt
python manage.py collectstatic --noinput
python manage.py migrate --noinput
# creates the admin once, from DJANGO_SUPERUSER_USERNAME/EMAIL/PASSWORD env vars; ignored if it exists
python manage.py createsuperuser --noinput || true
