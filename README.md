# 🗂️ Team Task Manager — Ethara.AI Assignment

A full-stack web application for managing projects, assigning tasks, and tracking team progress — built with role-based access control for Admins and Members.

🔗 **Live Demo:** [ethara-ai-task-hg6u.vercel.app](https://ethara-ai-task-hg6u.vercel.app)

---

## 📌 Features

- 🔐 **Authentication** — Secure Signup & Login with JWT-based sessions
- 👥 **Role-Based Access Control** — Admin and Member roles with different permissions
- 📁 **Project Management** — Create, view, and manage projects and teams
- ✅ **Task Management** — Create tasks, assign them to team members, and update status
- 📊 **Dashboard** — Overview of tasks by status, overdue tasks, and team activity
- 🛡️ **Input Validation** — Server-side validation on all API endpoints

---

## 🧱 Tech Stack

### Frontend
- React.js
- CSS (custom styling)
- Axios (API communication)

### Backend
- Node.js + Express.js
- MongoDB (NoSQL database via Mongoose)
- JWT (JSON Web Tokens) for authentication
- bcrypt for password hashing

### Deployment
- **Frontend:** Vercel
- **Backend:** Railway

---

## 📂 Project Structure

```
Ethara.Ai-Task/
├── Backend/
│   ├── controllers/        # Route handler logic
│   ├── models/             # Mongoose schemas (User, Project, Task)
│   ├── routes/             # Express API routes
│   ├── middleware/         # Auth & role-based access middleware
│   ├── config/             # DB connection and environment config
│   └── server.js           # Entry point
│
├── Frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route-level page components
│   │   ├── context/        # Auth context / state management
│   │   └── App.js          # Root component with routing
│   └── public/
│
└── package-lock.json
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm

---

### 1. Clone the Repository

```bash
git clone https://github.com/AyushVerma24/Ethara.Ai-Task.git
cd Ethara.Ai-Task
```

---

### 2. Backend Setup

```bash
cd Backend
npm install
```

Create a `.env` file in the `Backend/` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

Start the backend server:

```bash
npm start
```

The API will be running at `http://localhost:5000`.

---

### 3. Frontend Setup

```bash
cd ../Frontend
npm install
```

Create a `.env` file in the `Frontend/` directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start the frontend dev server:

```bash
npm start
```

The app will be running at `http://localhost:3000`.

---

## 🔌 API Overview

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/signup` | Register a new user | Public |
| POST | `/api/auth/login` | Login and get JWT token | Public |
| GET | `/api/projects` | Get all projects | Admin/Member |
| POST | `/api/projects` | Create a new project | Admin |
| GET | `/api/projects/:id` | Get project details | Admin/Member |
| DELETE | `/api/projects/:id` | Delete a project | Admin |
| GET | `/api/tasks` | Get all tasks | Admin/Member |
| POST | `/api/tasks` | Create a new task | Admin |
| PATCH | `/api/tasks/:id` | Update task status | Admin/Member |
| DELETE | `/api/tasks/:id` | Delete a task | Admin |

---

## 👤 Roles & Permissions

| Action | Admin | Member |
|--------|-------|--------|
| Create/Delete Project | ✅ | ❌ |
| View Projects | ✅ | ✅ |
| Create/Delete Task | ✅ | ❌ |
| View Assigned Tasks | ✅ | ✅ |
| Update Task Status | ✅ | ✅ |
| View Dashboard | ✅ | ✅ |

---

## 🌐 Deployment

The application is deployed and fully functional:

- **Frontend:** [Vercel](https://vercel.com) — [ethara-ai-task-hg6u.vercel.app](https://ethara-ai-task-hg6u.vercel.app)
- **Backend:** [Railway](https://railway.app) — REST API hosted and connected to the live frontend

---

## 📸 Screenshots

> _Add screenshots of your Dashboard, Task Board, and Login page here._

---

## 🤝 Contributing

This project was built as an assignment submission. Feel free to fork and explore!

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

---

**Built with ❤️ by [Ayush Verma](https://github.com/AyushVerma24)**
