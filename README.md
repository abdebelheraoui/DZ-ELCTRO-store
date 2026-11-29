# DZ ElectroStore — Full-Stack E-Commerce Platform

**Student:** BELHERAOUI ABDERRAHMANE  
**Course:** Web Applications & Mobile Development (WAMD)  
**Institution:** École Nationale Supérieure de Technologie et d'Ingénierie (ENSTA)  
**Project:** TD-TP 4 — Backend Integration & JWT Authentication  

---

## 🔗 Live Deployments & Project Links

- **Live Application (Frontend on Vercel):**  
  [https://dz-elctro-store-belheraoui-abderrahmane-s-projects.vercel.app](https://dz-elctro-store-belheraoui-abderrahmane-s-projects.vercel.app)
- **Live Backend REST API (Deployed on Railway):**  
  [https://backend-production-0e2df2d7.up.railway.app](https://backend-production-0e2df2d7.up.railway.app)
- **API Health Check:**  
  [https://backend-production-0e2df2d7.up.railway.app/api/health](https://backend-production-0e2df2d7.up.railway.app/api/health)
- **GitHub Repository:**  
  [https://github.com/abdebelheraoui/DZ-ELCTRO-store](https://github.com/abdebelheraoui/DZ-ELCTRO-store)
- **Database Engine:**  
  MongoDB Atlas Cloud Database (Cluster0 — Database: `dz_electrostore`)

---

## 📖 Application Description

**DZ ElectroStore** is a modern, responsive full-stack e-commerce web application specialized in electronics, audio gear, and lifestyle tech accessories.

Initially conceived as a frontend React prototype with static mock data, this fourth practical work (TP4) establishes a complete full-stack architecture. The React user interface is now connected to an Express.js backend and a cloud-hosted MongoDB Atlas database. The application features a dynamic product catalog with real-time text search, category filtering, and sorting, along with shopping cart management, complete user authentication via JSON Web Tokens (JWT), and role-based access control allowing administrators to perform CRUD operations on products directly from the interface.

---

## 🛠️ Technologies Used

### Frontend Architecture
- **React 19:** Component-based UI rendering with functional components and modern React hooks (`useState`, `useEffect`, `useCallback`).
- **Vite:** High-performance frontend build tool and local development server.
- **Redux:** Centralized state management for shopping cart items, wishlist, user authentication, and product catalogs.
- **Custom Redux Thunk Middleware:** Lightweight asynchronous action handler managing API lifecycles (`REQUEST`, `SUCCESS`, `FAILURE`).
- **Axios:** Promise-based HTTP client equipped with request interceptors to automatically attach JWT authorization tokens.
- **Lucide React:** Icon pack for interface elements.
- **CSS3:** Custom styles with responsive design, grid layouts, animations, and modal overlays.

### Backend Architecture
- **Node.js:** Server-side JavaScript runtime environment.
- **Express.js:** Lightweight web application framework providing RESTful routing and middleware pipelines.
- **Mongoose (v8):** Object Data Modeling (ODM) library for MongoDB, providing schema validation and asynchronous query helpers.
- **jsonwebtoken (JWT):** Stateless token-based authentication mechanism.
- **bcryptjs:** Cryptographic password hashing using salt rounds to secure user credentials before database persistence.
- **CORS:** Cross-Origin Resource Sharing configuration enabling secure communication between the frontend client and backend API.
- **dotenv:** Environment variable isolation management.

### Cloud Infrastructure & Testing
- **MongoDB Atlas:** Cloud-hosted NoSQL document database with replica sets and automated backups.
- **Railway:** Continuous cloud deployment platform running the Express Node.js container with automated GitHub triggers.
- **Vercel:** Edge-hosted cloud platform serving the optimized Vite React build.
- **Postman:** Comprehensive test collection for endpoint validation, role authorization testing, and automated assertions.

---

## 🗄️ Database Models

The database contains two collections: `users` and `products`.

### 1. User Model (`backend/models/User.js`)

Manages user accounts, authentication data, and access permissions.

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | String | Yes | Trimmed | User's full display name |
| `email` | String | Yes | Unique, Lowercase, Trimmed | Unique login email address |
| `password` | String | Yes | Minimum 6 characters | Cryptographically hashed password (never stored plain) |
| `role` | String | Yes | `['user', 'admin']` (Default: `user`) | Authorization role for route access |
| `createdAt` | Date | Auto | Timestamps enabled | Account creation date |
| `updatedAt` | Date | Auto | Timestamps enabled | Last account update date |

> **Security Feature:** A Mongoose `pre('save')` hook automatically intercepts new or modified passwords, generates a cryptographic salt (`bcrypt.genSalt(10)`), and replaces the plain-text password with its hash. A custom instance method `comparePassword(candidatePassword)` securely verifies credentials using `bcrypt.compare`.

### 2. Product Model (`backend/models/Product.js`)

Represents catalog items displayed in the storefront.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | String | Yes | — | Product title |
| `category` | String | Yes | — | Item category (e.g., Electronics, Audio, Wearables) |
| `price` | Number | Yes | Min: 0 | Current sale price |
| `originalPrice` | Number | No | — | Pre-discount price (used to calculate discount percentage) |
| `rating` | Number | No | 0 (Range: 0–5) | Customer review average |
| `reviewsCount` | Number | No | 0 | Total number of customer reviews |
| `image` | String | Yes | — | Public URL to high-resolution product image |
| `description` | String | Yes | — | Detailed product overview |
| `inStock` | Boolean | No | `true` | Inventory availability flag |
| `tag` | String | No | `""` | Promotional badge (e.g., "Best Seller", "Trending") |

---

## 🌐 API Endpoints & Access Levels

Base URL (Production): `https://backend-production-0e2df2d7.up.railway.app/api`  
Base URL (Development): `http://localhost:5000/api`

| HTTP Method | Route | Access Level | Description |
|---|---|---|---|
| `GET` | `/health` | **Public** | Health check probe returning API status |
| `GET` | `/products` | **Public** | Retrieve products list with optional search, category, and sorting |
| `GET` | `/products/:id` | **Public** | Retrieve detailed information for a single product by MongoDB ID |
| `POST` | `/products` | **Admin Only** | Create and persist a new product to the catalog |
| `PUT` | `/products/:id` | **Admin Only** | Update an existing product's fields |
| `DELETE` | `/products/:id` | **Admin Only** | Remove a product permanently from the database |
| `POST` | `/auth/register` | **Public** | Register a new user account (role forced to `user`) |
| `POST` | `/auth/login` | **Public** | Authenticate credentials and return signed JWT + user profile |
| `GET` | `/auth/me` | **Authenticated** | Return profile details for the currently logged-in user |

### Query Parameters for `GET /api/products`

- `search`: Case-insensitive text search querying across `name`, `description`, and `category` (e.g., `?search=keyboard`).
- `category`: Filter products by exact category (e.g., `?category=Audio`).
- `sort`: Order results by attribute:
  - `price-asc`: Lowest price first.
  - `price-desc`: Highest price first.
  - `rating`: Highest customer rating first.

---

## 🔐 JWT Authentication Architecture

The application implements a stateless **JSON Web Token (JWT)** security architecture:

```
[ Client: Browser ]                                    [ Server: Express API ]
       │                                                          │
       │ 1. POST /api/auth/login { email, password }              │
       ├─────────────────────────────────────────────────────────>│
       │                                                          │ 2. Find user & verify bcrypt hash
       │                                                          │ 3. Sign JWT with JWT_SECRET
       │ 4. Response: { token: "ey...", user: { name, role } }    │
       │<─────────────────────────────────────────────────────────┤
       │                                                          │
       │ (Token saved to localStorage & Redux store)              │
       │                                                          │
       │ 5. GET /api/auth/me or POST /api/products                │
       │    Headers: { Authorization: "Bearer ey..." }            │
       ├─────────────────────────────────────────────────────────>│
       │                                                          │ 6. protect middleware: jwt.verify()
       │                                                          │ 7. adminOnly middleware: check role
       │ 8. Success Response (200 / 201)                          │
       │<─────────────────────────────────────────────────────────┤
```

### Detailed Security Breakdown

1. **Password Hashing with Bcrypt:**  
   Plain-text passwords are never stored in the database. During registration, `bcryptjs` hashes the password using 10 rounds of salt generation. During login, `bcrypt.compare` securely verifies the candidate password against the stored hash.

2. **Stateless Token Generation:**  
   Upon successful authentication, the server creates a signed token containing the user's MongoDB `_id` as payload, signed with a secret key (`JWT_SECRET`) and a 7-day expiration time (`JWT_EXPIRES_IN=7d`). Because the token is signed and verified cryptographically, the server does not need to store active sessions in memory or in a session database.

3. **Client-Side Storage & Axios Interceptors:**  
   The client stores the JWT in the browser's `localStorage` and inside the Redux state tree. An Axios request interceptor (`src/api/axios.js`) automatically inspects `localStorage` before every HTTP request and attaches the header:
   ```http
   Authorization: Bearer <your_jwt_token>
   ```

4. **Middleware Protection Pipeline:**
   - **`protect` Middleware (`backend/middleware/auth.js`):** Extracts the token from the `Authorization` header, validates its cryptographic signature using `jwt.verify()`, ensures it has not expired, retrieves the corresponding user document from MongoDB (excluding the password), and binds it to `req.user`.
   - **`adminOnly` Middleware (`backend/middleware/auth.js`):** Runs immediately after `protect`. It inspects `req.user.role`. If the role is not `admin`, execution is halted with an `HTTP 403 Forbidden` response (`{"message": "Admin access required"}`).

5. **Privilege Escalation Prevention:**  
   When a user registers via `/api/auth/register`, any `role` attribute passed in the request body is intentionally ignored. New accounts are programmatically assigned `role: 'user'` by the server to prevent malicious elevation of privileges.

---

## 🚀 Development & Implementation Steps Followed

The project was built following a structured, progressive development workflow:

1. **Step 1 — Backend Infrastructure:** Created the Express server, CORS configurations, environment variable loader, and the `/api/health` monitoring probe.
2. **Step 2 — Data Modeling:** Defined Mongoose schemas for `User` and `Product` with strict validation rules and bcrypt hashing hooks.
3. **Step 3 — Database Seeding:** Created `backend/seed.js` to automatically clear and populate the catalog with 6 structured products and a bootstrap administrator account (`admin@dzelectro.com`).
4. **Step 4 — Products REST API:** Implemented full CRUD operations and query parameter filtering (regex search, category matching, and sorting).
5. **Step 5 — Authentication System:** Developed registration, login, and user profile endpoints protected by custom `protect` and `adminOnly` middleware guards.
6. **Step 6 — Postman Test Automation:** Authored and executed a 17-test Postman collection validating both positive paths and edge-case error scenarios (missing tokens, expired tokens, duplicate emails, invalid ObjectIDs, and unauthorized admin attempts).
7. **Step 7 — Frontend API Integration:** Enhanced the React application with Axios interceptors, custom Redux thunk middleware, dynamic catalog loading with error retry handling, modal authentication UI, and role-based administrator controls.
8. **Step 8 — Cloud Deployment:** Configured MongoDB Atlas cloud networking, deployed the backend container on Railway, and published the frontend to Vercel.

---

## 💻 Local Installation & Setup Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (Version 18 or higher)
- [Git](https://git-scm.com/)
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cloud cluster (or a local MongoDB instance running on port 27017).

---

### 1. Clone the Repository

```bash
git clone https://github.com/abdebelheraoui/DZ-ELCTRO-store.git
cd DZ-ELCTRO-store
```

---

### 2. Backend Configuration & Setup

1. Navigate to the backend directory and install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create your environment configuration file:
   ```bash
   cp .env.example .env
   ```

3. Open `backend/.env` in your editor and configure your variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/dz_electrostore?retryWrites=true&w=majority
   JWT_SECRET=your_super_secret_cryptographic_key_here
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   ADMIN_EMAIL=admin@dzelectro.com
   ADMIN_PASSWORD=Admin123!
   ```

   *(To generate a cryptographically strong JWT secret, run:)*
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Seed the database with the product catalog and administrator:
   ```bash
   npm run seed
   ```

5. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The API will be available at:* `http://localhost:5000`

---

### 3. Frontend Configuration & Setup

1. Open a new terminal window, navigate to the project root, and install dependencies:
   ```bash
   npm install
   ```

2. Create your frontend environment configuration file:
   ```bash
   cp .env.example .env
   ```

3. Ensure `.env` points to your backend:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
   *(Or point directly to the live Railway backend: `https://backend-production-0e2df2d7.up.railway.app/api`)*

4. Launch the Vite development server:
   ```bash
   npm run dev
   ```
   *The application will open at:* `http://localhost:5173`

---

## ☁️ MongoDB Atlas Configuration Details

1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. **Database Access:** Create a database user (e.g., `abdebelhe_db_user`) with Read and Write privileges.
3. **Network Access:** Under Security ➔ Network Access, add IP address `0.0.0.0/0` (Allow Access from Anywhere) to permit connections from local development machines, Railway containers, and Vercel functions.
4. **Connection String:** Retrieve your SRV connection string from Atlas (Connect ➔ Drivers ➔ Node.js) and paste it into `backend/.env` under `MONGO_URI`.

---

## 🧪 Postman API Testing Suite

The complete Postman test collection is exported and located at:  
📂 **`backend/docs/DZ_ElectroStore_API.postman_collection.json`**

### Tested Scenarios
- **Health Check:** `GET /api/health` ➔ Status 200 OK.
- **Registration Success:** `POST /api/auth/register` ➔ Status 201 Created, returns JWT token.
- **Duplicate Registration Rejection:** Duplicate email registration ➔ Status 400 Bad Request.
- **Login Success:** `POST /api/auth/login` ➔ Status 200 OK, saves token to collection variables.
- **Invalid Credentials:** Wrong password or unregistered email ➔ Status 401 Unauthorized.
- **Protected Profile:** `GET /api/auth/me` with Bearer token ➔ Status 200 OK.
- **Protected Profile Rejection:** `GET /api/auth/me` without token ➔ Status 401 Unauthorized.
- **Product Retrieval:** `GET /api/products` with query filtering (`search`, `category`, `sort`) ➔ Status 200 OK.
- **Single Product Lookup:** Valid ID ➔ Status 200 OK; Malformed ID ➔ Status 400 Bad Request.
- **Role Guard Verification:** Regular user attempting `POST /api/products` ➔ Status 403 Forbidden.
- **Admin Product CRUD:** Admin creating, updating, and deleting products ➔ Status 201 Created and 200 OK.

---

## 👤 Default Administrator Credentials

To test the administrator dashboard and management capabilities:

- **Email:** `admin@dzelectro.com`
- **Password:** `Admin123!`
- **Capabilities:** Adding new products, editing pricing/descriptions, deleting items, and accessing admin badges.
