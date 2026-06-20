# Campus Connect - University Event & Resource Management System

Campus Connect is a production-ready, full-stack university management platform designed to facilitate collaboration between students and academic administrators. 

This repository is split into two completely separate, decoupled applications:
1. **`/backend`**: Node.js & Express API server matching standard MVC routes layout with a MongoDB/Mongoose data layer.
2. **`/frontend`**: Vite-React SPA featuring a glassmorphism responsive design system using Tailwind CSS, Framer Motion, and TanStack React Query.

---

## 🛠️ Tech Stack Recap

* **Frontend**: React, React Router DOM, Tailwind CSS, Axios, React Hook Form, Zod Validation, Framer Motion, TanStack Query (React Query), Lucide Icons.
* **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT, Bcrypt, Multer, Cloudinary.
* **Database**: MongoDB Atlas (or local fallback).

---

## 📁 Project Folder Structure

### Backend
```
backend/
├── public/uploads/       # Fallback local directory for uploaded files
├── src/
│   ├── config/           # Database connections & Cloudinary initialization
│   ├── controllers/      # Route logic handlers (business rules)
│   ├── middleware/       # Auth validation, file parsing, and error interception
│   ├── models/           # Mongoose schemas (User, Event, Resource, Assignment, Feedback)
│   ├── routes/           # Router controllers bindings
│   ├── services/         # Storage uploading orchestration (Cloudinary vs Local)
│   ├── utils/            # Standard structures (APIResponse, APIError)
│   └── app.js            # App initiator (middleware registers & database hook)
├── .env                  # Environment configurations
└── package.json          # Node dependencies
```

### Frontend
```
frontend/
├── public/
├── src/
│   ├── api/              # Axios instance and TanStack Query hooks (queries.ts)
│   ├── components/       # Layouts, protected boundaries, and glassmorphic UI controls
│   ├── context/          # User authentication state (AuthContext)
│   ├── pages/            # Public catalogs and Dashboard sections
│   │   ├── public/       # Home, About, Events, Login, Register
│   │   ├── student/      # Overview, Enrolled events, Submissions, Feedbacks, Settings
│   │   └── admin/        # Overview, Users, Events CRUD, Approvals, Grading, Feedback
│   ├── index.css         # Styling system base, backdrop-blur classes, font imports
│   ├── main.tsx          # React StrictMode mounter
│   └── App.tsx           # Router mappings & Query Client configurations
├── tailwind.config.js    # Tailwind glassmorphic theme tokens
├── postcss.config.js     # PostCSS configuration
└── package.json          # Frontend dependencies
```

---

## 🎓 Defense Preparation: Core Implementation Guide

These explanations are structured to provide a professional defense during the MSc final viva:

### 1. JWT Authentication Flow
* **Concept**: stateless session tracking.
* **Flow**:
  1. During registration or login, the client submits plain text credentials to `POST /api/v1/auth/register` or `/login`.
  2. The controller validates inputs, queries the database, compares hashes via bcrypt, and signs a JWT payload (containing the user database `_id` and role).
  3. The token is sent in the JSON response, and the client saves it in `localStorage`.
  4. Subsequent requests add an interceptor in Axios, adding `Authorization: Bearer <token>` header automatically.
  5. The backend middleware `protect` extracts the token, verifies the signature using `jsonwebtoken`, resolves the user from database, and attaches it to `req.user`.

### 2. Role-Based Authorization
* **Concept**: scope restriction based on user status attributes.
* **Flow**:
  * We use a curried helper function middleware `restrictTo(...roles)`:
    ```javascript
    const restrictTo = (...roles) => {
      return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
          return next(new APIError(403, 'Unauthorized access'));
        }
        next();
      };
    };
    ```
  * Admins enjoy access to grading interfaces and resource library approvals. Students can submit coursework. Unregistered users can only browse public events.

### 3. Verification Pipeline (Double-Sided Validation)
* **Concept**: defending server boundaries against invalid inputs.
* **Flow**:
  * **Frontend**: Forms use `react-hook-form` coupled with `zodResolver`. Schema checks block API calls early, giving the student immediate visual feedback.
  * **Backend**: An Express middleware `validate({ body: zodSchema })` intercepts requests, runs validation, and maps validation errors into a standardized `APIError`. This prevents database pollution.

### 4. File Upload & Fallback Storage Engine
* **Concept**: dual-capability asset manager.
* **Flow**:
  1. Requests hit the endpoint with multipart/form-data. Multer parses it in memory (`multer.memoryStorage()`).
  2. The upload service checks if Cloudinary is configured (checking env keys).
  3. **Cloudinary Active**: streams the buffer to Cloudinary and yields a secure web URL.
  4. **Local Fallback**: writes the buffer to the static `public/uploads/` directory on disk, resolving a static HTTP asset URL (`http://localhost:8000/uploads/filename`).
  This ensures out-of-the-box operations without external cloud dependencies.

### 5. Standardized API Protocol
* **Concept**: consistent responses for integration efficiency.
* **Flow**:
  * Successes always output: `{ success: true, statusCode: X, data: {...}, message: "..." }`
  * Failures caught by the global error handler always output: `{ success: false, message: "...", errors: [...] }`
  This reduces frontend parsing discrepancies.

---

## ⚡ Running the Project

### Prerequisites
- Node.js installed
- MongoDB installed locally and running (or a MongoDB Atlas connection string)

### 1. Database Setup
Ensure your local MongoDB instance is running:
```bash
mongod
```
If using a custom Atlas URI, open `backend/.env` and modify the `MONGODB_URI` line.

### 2. Start the Backend Server
```bash
cd backend
npm install
npm run dev
```
The server will bind to `http://localhost:8000/api/v1`.

### 3. Start the Frontend client
```bash
cd frontend
npm install
npm run dev
```
The application will launch on `http://localhost:5173`.
