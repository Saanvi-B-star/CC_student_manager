# Student Record Management System

A MERN stack web app for managing student records with full CRUD operations, search, filters, and a sleek modern UI.

## Tech Stack
- **MongoDB Atlas** — cloud database
- **Express** — REST API
- **React** — SPA frontend with router
- **Node.js** — runtime

## Structure
```
student/
├── backend/    Node.js + Express API (port 5002)
└── frontend/   React SPA (port 3002)
```

## Features
- Add, view, edit, delete student records
- Search by name, email, or roll number
- Filter by course and year
- Dashboard with live stats (total students, courses, average year, new this month)
- Detailed student profile view
- Toast notifications for actions
- Responsive sleek design with indigo/purple theme

## Local Development

### Backend
```bash
cd backend
npm install
npm run dev
```
Runs at `http://localhost:5002`.

### Frontend
```bash
cd frontend
npm install
npm start
```
Runs at `http://localhost:3002`.

---

## AWS EC2 Deployment

### 1. Launch EC2 Instance
- **AMI:** Ubuntu Server 22.04 LTS
- **Type:** t2.micro (free tier)
- **Security Group inbound rules:**
  | Type  | Port | Source     |
  |-------|------|------------|
  | SSH   | 22   | My IP      |
  | HTTP  | 80   | 0.0.0.0/0  |

### 2. MongoDB Atlas Network Access
Atlas → Network Access → Add EC2 public IP (or `0.0.0.0/0` for testing).

### 3. SSH and install dependencies
```bash
ssh -i your-key.pem ubuntu@<EC2_IP>

sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs git nginx
sudo npm install -g pm2
```

### 4. Clone and configure
```bash
git clone <your-repo-url> student
cd ~/student/backend
npm install
nano .env
# Set:
#   PORT=5002
#   MONGO_URI=mongodb+srv://shrutilap:<PASSWORD>@cluster0.1ogwo.mongodb.net/studentdb?...
pm2 start server.js --name student-backend
pm2 save
pm2 startup

cd ~/student/frontend
nano .env
# Set: REACT_APP_API_URL=http://<EC2_IP>/api
npm install
npm run build
```

### 5. Nginx reverse proxy
```bash
sudo nano /etc/nginx/sites-available/student
```
```nginx
server {
    listen 80;
    server_name _;
    root /home/ubuntu/student/frontend/build;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:5002/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```
```bash
sudo ln -s /etc/nginx/sites-available/student /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl restart nginx
```

Open `http://<EC2_IP>` — done.

---

## API Endpoints

| Method | Endpoint                | Description                          |
|--------|-------------------------|--------------------------------------|
| GET    | `/api/students`         | List all students (supports `?search=&course=&year=`) |
| GET    | `/api/students/:id`     | Get one student                      |
| POST   | `/api/students`         | Create a student                     |
| PUT    | `/api/students/:id`     | Update a student                     |
| DELETE | `/api/students/:id`     | Delete a student                     |
| GET    | `/api/health`           | Health check                         |

## Student Schema
```js
{
  name: String (required),
  email: String (required, unique),
  rollNumber: String (required, unique),
  course: String (required),
  year: Number (1-5),
  grade: String,
  phone: String,
  address: String
}
```
