# DZ ElectroStore

**[YOUR NAME]** — TP4 WAMD/ENSTA

> ⚠️ AI assistance was used during development (code generation and debugging). All code has been reviewed, understood, and validated by the student.

## Description

A full-stack e-commerce application for electronics and tech products. The React frontend connects to an Express + MongoDB backend with JWT-based authentication and role-based access control (admin/user).

## Technologies

| Layer    | Stack                                              |
|----------|----------------------------------------------------|
| Frontend | React 19, Vite, Redux, Axios, Lucide Icons         |
| Backend  | Node.js, Express, Mongoose, bcryptjs, jsonwebtoken  |
| Database | MongoDB (Atlas)                                     |

## Data Models

### User
| Field    | Type   | Notes                              |
|----------|--------|-------------------------------------|
| name     | String | Required                            |
| email    | String | Required, unique, lowercase         |
| password | String | Required, min 6 chars, hashed       |
| role     | String | `user` (default) or `admin`         |

### Product
| Field         | Type    | Notes                        |
|---------------|---------|------------------------------|
| name          | String  | Required                     |
| category      | String  | Required                     |
| price         | Number  | Required, min 0              |
| originalPrice | Number  | Optional                     |
| rating        | Number  | 0–5                          |
| reviewsCount  | Number  | Default 0                    |
| image         | String  | Required (URL)               |
| description   | String  | Required                     |
| inStock       | Boolean | Default true                 |
| tag           | String  | Optional (e.g. "Best Seller")|

## API Endpoints

| Method | Route              | Access  | Description                      |
|--------|--------------------|---------|----------------------------------|
| GET    | /api/health        | Public  | Server health check              |
| GET    | /api/products      | Public  | List products (search, category, sort) |
| GET    | /api/products/:id  | Public  | Get single product               |
| POST   | /api/products      | Admin   | Create a product                 |
| PUT    | /api/products/:id  | Admin   | Update a product                 |
| DELETE | /api/products/:id  | Admin   | Delete a product                 |
| POST   | /api/auth/register | Public  | Register a new user              |
| POST   | /api/auth/login    | Public  | Login and receive JWT            |
| GET    | /api/auth/me       | Auth    | Get current user profile         |

### Query Parameters for GET /api/products

| Param    | Example              | Description                 |
|----------|----------------------|-----------------------------|
| search   | `?search=headphones` | Search in name, description, category |
| category | `?category=Audio`    | Filter by category          |
| sort     | `?sort=price-asc`    | Sort: `price-asc`, `price-desc`, `rating` |

## JWT Authentication — How It Works

1. **Register/Login**: The client sends credentials to `/api/auth/register` or `/api/auth/login`.
2. **Token generation**: The server verifies credentials, then creates a **JWT (JSON Web Token)** signed with a secret key. The token contains the user's ID and an expiration date.
3. **Token storage**: The client stores the token in `localStorage` and attaches it to every API request via the `Authorization: Bearer <token>` header.
4. **Token verification**: For protected routes, the `protect` middleware extracts the token from the header, verifies it using `jwt.verify()`, and attaches the user object to `req.user`.
5. **Role check**: The `adminOnly` middleware checks `req.user.role === 'admin'` for admin-only routes (create, update, delete products).

Passwords are **never stored in plain text**. `bcryptjs` hashes them with a salt before saving. During login, `bcrypt.compare()` checks the password against the stored hash.

## Installation & Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd DZ-ELCTRO-store-main
```

### 2. Backend setup
```bash
cd backend
npm install
```

Create `backend/.env` based on `backend/.env.example`:
```
PORT=5000
MONGO_URI=mongodb+srv://your_user:your_password@cluster0.xxxxx.mongodb.net/dz_electrostore?retryWrites=true&w=majority
JWT_SECRET=your_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=YourAdminPassword123
```

> Generate a secure JWT_SECRET: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

### 3. Seed the database
```bash
npm run seed
```
This creates 6 products and 1 admin user using the ADMIN_EMAIL and ADMIN_PASSWORD from `.env`.

### 4. Start the backend
```bash
npm run dev
```
Server runs on http://localhost:5000

### 5. Frontend setup
```bash
cd ..
npm install
npm run dev
```
App runs on http://localhost:5173

### MongoDB Atlas Setup
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a database user with read/write access
3. Add your IP to the network access list (or `0.0.0.0/0` for development)
4. Copy the connection string and paste it in `backend/.env` as `MONGO_URI`
