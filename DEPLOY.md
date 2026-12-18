# Deploy (GitHub + Render)

1. **GitHub**: create an empty repo, then in this folder:
   git init && git add . && git commit -m "Portfolio" && git branch -M main
   git remote add origin https://github.com/<you>/rohan-portfolio.git && git push -u origin main
2. **Render**: render.com > New > Blueprint > select the repo. It reads `render.yaml` and creates
   the Django web service and a free Postgres database.
3. Enter `DJANGO_SUPERUSER_PASSWORD` when asked. (Optional: set `DJANGO_ALLOWED_HOSTS` to your own domain.)
4. Wait for the build (~3-5 min). Public link: https://<service-name>.onrender.com
   - Admin (messages, projects): /admin  (user: admin)
5. Copy the link into your GitHub repo description (Settings > About) and the README.

Every `git push` to main redeploys automatically.
