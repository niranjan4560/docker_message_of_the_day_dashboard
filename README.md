# 🚀 Docker Message of the Day Cloud Dashboard

A modern full-stack cloud dashboard built using:

- 🐍 Flask (Backend API)
- 🌐 Nginx (Frontend)
- 🐳 Docker
- 🐳 Docker Compose
- ☁ Docker Hub

---

## 📸 Dashboard Preview

![Dashboard Screenshot](docker-assignment/assets/dashboard.png)

---

## 🧱 Project Architecture

Frontend (Nginx) → Backend (Flask API) → JSON Response

The frontend communicates with the backend via a REST API endpoint:

```
GET /api
```

---

## 🔥 Features

- Daily rotating message
- Live server time
- Date from backend
- Runtime environment detection
- API call counter
- Service status indicator
- Auto refresh option
- Modern responsive dashboard UI
- Dockerized backend & frontend
- Docker Compose orchestration
- Docker Hub image deployment

---

## ▶️ Run Locally

Clone the repository:

```
git clone git@github.com:niranjan4560/docker_message_of_the_day_dashboard.git
cd docker_message_of_the_day_dashboard/docker-assignment
```

Build and start containers:

```
docker-compose up --build
```

Open in browser:

```
http://localhost:8080
```

---

## 🐳 Docker Hub Images

Backend and frontend images are available on Docker Hub.

---

## 📚 Academic Assignment

This project was developed as part of Docker Assignment 1 demonstrating:

- Containerization
- REST API development
- Frontend–Backend communication
- Docker Compose usage
- Docker Hub deployment

---

## 👨‍💻 Author

Niranjan N S
