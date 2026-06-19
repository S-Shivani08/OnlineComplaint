# OnlineComplaint
## 📌 Project Overview

OnlineComplaint is a full-stack grievance management system built with a React + Vite frontend and an Express + MongoDB backend. It supports multiple user roles, complaint submission, officer assignment, department workflows, admin analytics, notifications, and profile management.

## ✨ Key Features

- ✅ User authentication: register, login, password reset
- ✅ Role-based dashboards for Users, Officers, Department Heads, and Admins
- ✅ Complaint submission with attachments and complaint type selection
- ✅ Complaint lifecycle management: schedule visits, add notes, resolve, reassign, close
- ✅ Department and complaint type administration
- ✅ Admin analytics and report data endpoints
- ✅ Notifications with read/read-all support
- ✅ Profile management and password update
- ✅ Security middleware: Helmet, CORS, rate limiting, sanitization, XSS protection
- ✅ Dark mode support and toast notifications
- ✅ Error pages: `404` and generic error handling

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router DOM, Tailwind CSS, react-hot-toast |
| Backend | Node.js, Express, MongoDB, Mongoose |
| Auth & Security | JSON Web Tokens, bcryptjs, helmet, express-rate-limit, express-mongo-sanitize, xss-clean |
| File Upload / Export | multer, exceljs, pdfkit |
| Email | nodemailer |

## 📁 Folder Structure

```text
OnlineComplaint/
├─ client/
│  ├─ public/
│  ├─ src/
│  │  ├─ assets/
│  │  ├─ components/
│  │  │  ├─ common/
│  │  │  └─ complaints/
│  │  ├─ context/
│  │  ├─ hooks/
│  │  ├─ pages/
│  │  ├─ services/
│  │  └─ utils/
│  ├─ package.json
│  ├─ tailwind.config.js
│  └─ vite.config.js
├─ server/
│  ├─ config/
│  ├─ controllers/
│  ├─ middleware/
│  ├─ models/
│  ├─ routes/
│  ├─ utils/
│  ├─ server.js
│  └─ package.json
└─ README.md
```

## 🚀 Installation

### 1. Backend

```bash
cd server
npm install
```

### 2. Frontend

```bash
cd ../client
npm install
```

### 3. Start Development

```bash
# Backend
cd server
npm run dev

# Frontend
cd ../client
npm run dev
```

## 🔧 Environment Variables

Create a `.env` file in the `server/` directory with these values:

```bash
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_email_password
CORS_ORIGIN=http://localhost:5173,http://localhost:5174
```


## 🌐 API Endpoints

### Auth

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Authenticate user |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password/:token` | Reset password via token |
| GET | `/api/auth/test` | Verify auth route availability |

### User

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/me` | Get logged-in user profile |
| PATCH | `/api/users/me` | Update profile details |
| PATCH | `/api/users/update-password` | Change current password |

### Complaints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/complaints/departments` | List available departments |
| GET | `/api/complaints/types` | List supported complaint categories |
| POST | `/api/complaints` | Create a complaint with attachments |
| GET | `/api/complaints/my-complaints` | List complaints for current user |
| GET | `/api/complaints/officer/assigned` | Officer assigned complaints |
| PATCH | `/api/complaints/:id/schedule-visit` | Schedule a field visit |
| PATCH | `/api/complaints/:id/visit-notes` | Add officer visit notes |
| PATCH | `/api/complaints/:id/resolve` | Resolve complaint with attachments |
| PATCH | `/api/complaints/:id/reassign` | Reassign complaint (Department Head/Admin) |
| PATCH | `/api/complaints/:id/status` | Update complaint status |
| PATCH | `/api/complaints/:id/close` | Close complaint |
| GET | `/api/complaints/test` | Verify complaint route availability |

### Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/analytics` | App analytics for Admin/Department Head |
| GET | `/api/admin/users` | List all users |
| PATCH | `/api/admin/users/:id/role` | Update user role |
| POST | `/api/admin/departments` | Create a department |
| GET | `/api/admin/departments` | List departments |
| PUT | `/api/admin/departments/:id` | Update department details |
| POST | `/api/admin/complaint-types` | Create complaint type |
| GET | `/api/admin/complaint-types` | List complaint types |
| POST | `/api/admin/officers` | Register officer profile |
| GET | `/api/admin/officers` | List registered officers |
| GET | `/api/admin/reports` | Get admin report data |

### Departments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/departments` | Get department list |
| POST | `/api/departments` | Create a new department |

### Notifications

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notifications` | Fetch authenticated user notifications |
| PATCH | `/api/notifications/:id/read` | Mark a notification as read |
| PATCH | `/api/notifications/read-all` | Mark all notifications as read |

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API health check |

## 🗄️ Database Collections

The backend uses MongoDB collections based on the following models:

- `users`
- `complaints`
- `complainttypes`
- `departments`
- `feedbacks`
- `notifications`
- `officers`

## 🔐 Security Features

- `helmet` for secure HTTP headers
- `cors` with origin allowlist support
- `express-rate-limit` to throttle requests
- `express-mongo-sanitize` to prevent NoSQL injection
- `xss-clean` to sanitize input against XSS attacks
- JWT-based authentication middleware
- `bcryptjs` for password hashing
- File upload handling with `multer`

## 📌 Future Enhancements

- Add deployment guides for Vercel / Render / MongoDB Atlas
- Add end-to-end tests for frontend and backend flows
- Improve dashboard analytics and filtering
- Add export downloads for reports and complaint history
- Add role-specific notification summaries