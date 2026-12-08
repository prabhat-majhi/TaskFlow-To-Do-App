# TaskFlow — DevOps To-Do App

Flask task manager with responsive UI, SQLite persistence, Docker, and Jenkins Pipeline.

## Features
- Add, edit, delete, complete tasks
- All / Pending / Completed filters
- Dashboard counters and responsive layout
- SQLite data persisted in a Docker volume
- Health endpoint at `/health`

## Run locally
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```
Open http://localhost:5000

## Run with Docker
```bash
docker build -t taskflow-todo:latest .
docker volume create taskflow-data
docker run -d --name taskflow-todo -p 5000:5000 -v taskflow-data:/data taskflow-todo:latest
```

## Push to GitHub
Create an empty GitHub repository, then:
```bash
git init
git add .
git commit -m "Initial TaskFlow To-Do app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```
Replace the URL with your actual repository URL.

## Jenkins
1. Jenkins agent must have Docker installed and Jenkins user must be allowed to run Docker.
2. Create a Pipeline job and choose **Pipeline script from SCM**.
3. Select Git, enter your repository URL, branch `*/main`, script path `Jenkinsfile`.
4. Save and click **Build Now**.

Stages: Checkout → Python validation → Docker build → Deploy → Health verification.

The app listens on port 5000 of the Jenkins agent. Change `HOST_PORT` in Jenkinsfile if occupied. Docker volume `taskflow-data` preserves tasks when the container is replaced. For public EC2 access, allow inbound TCP 5000 in the Security Group (or configure Nginx).
