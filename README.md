# DZ ElectroStore — Full-Stack Web & Mobile E-Commerce Platform

**Student:** BELHERAOUI ABDERRAHMANE  
**Course:** Web Applications & Mobile Development (WAMD)  
**Institution:** École Nationale Supérieure de Technologie et d'Ingénierie (ENSTA)  
**Scope:** Labs 2–5 — React Web Storefront, Express + MongoDB API, JWT Authentication, React Native Mobile App & Order Management

---

## Live Deployments & Project Links

- **Live Web Application (Vercel):**  
  [https://dz-elctro-store-belheraoui-abderrahmane-s-projects.vercel.app](https://dz-elctro-store-belheraoui-abderrahmane-s-projects.vercel.app)
- **Live Backend REST API (Railway):**  
  [https://backend-production-0e2df2d7.up.railway.app](https://backend-production-0e2df2d7.up.railway.app)
- **API Health Check Endpoint:**  
  [https://backend-production-0e2df2d7.up.railway.app/api/health](https://backend-production-0e2df2d7.up.railway.app/api/health)
- **Android APK Download (Expo EAS Build):**  
  [https://expo.dev/accounts/abdebelheraoui/projects/dz-electrostore/builds/568f5f40-92d7-4782-ac81-3429544556f7](https://expo.dev/accounts/abdebelheraoui/projects/dz-electrostore/builds/568f5f40-92d7-4782-ac81-3429544556f7)
- **GitHub Repository:**  
  [https://github.com/abdebelheraoui/DZ-ELCTRO-store](https://github.com/abdebelheraoui/DZ-ELCTRO-store)
- **Cloud Database:**  
  MongoDB Atlas (Cluster0 — Database: `dz_electrostore`)

---

## Application Description

**DZ ElectroStore** is a complete cross-platform e-commerce system built for selling electronics, audio equipment, wearables, and tech accessories.

The project evolved across several practical labs into a unified monorepo containing three connected parts:

1. **React Web Frontend (Root Directory):** A modern storefront with search, category filters, price/rating sorting, a Redux-powered shopping cart and favorites list, JWT login/registration, and inline admin product management.
2. **Express + MongoDB Backend (`backend/`):** A RESTful API deployed on Railway and connected to MongoDB Atlas, handling product CRUD, bcrypt password hashing, JWT authentication, role-based access control (`user` vs. `admin`), and customer order processing.
3. **React Native Mobile Application (`mobile/`):** A native Android/iOS mobile storefront built with Expo that **reuses the exact same Express backend, REST endpoints, JWT system, and MongoDB database**. It adapts the shopping experience to mobile screens and adds a full customer ordering workflow along with a dedicated mobile **Admin Dashboard** to track and manage incoming orders.

---

## Technologies Used

### Web Frontend
- **React 19 & Vite:** Fast component-based UI and bundler.
- **Redux & Custom Thunk Middleware:** Centralized state management for cart, wishlist, products, and user authentication.
- **Axios:** HTTP client with automatic JWT header injection.
- **Lucide React & CSS3:** Clean icons and responsive layout styles.

### Mobile Application (`mobile/`)
- **React Native & Expo (SDK 58):** Cross-platform mobile framework for Android and iOS.
- **React Navigation (Bottom Tabs & Native Stack):** Native screen transitions between the Shop, Product Details, Cart, Login/Account, and Admin Orders Dashboard.
- **React Context API + AsyncStorage:** Persistent mobile state for JWT tokens, logged-in user profiles, cart items, and favorites.
- **Axios:** Shared API communication pattern with request interceptors, timeouts, and clear network error handling.
- **@expo/vector-icons (Ionicons):** Native mobile iconography.

### Backend API & Database (`backend/`)
- **Node.js & Express.js:** REST API server and middleware architecture.
- **MongoDB Atlas & Mongoose:** Cloud NoSQL database and schema validation layer.
- **bcryptjs & jsonwebtoken (JWT):** Password salting/hashing and stateless authentication tokens.
- **CORS & dotenv:** Cross-origin security and environment variable management.

### Deployment & Testing
- **Railway:** Cloud hosting for the Express backend (auto-deployed from GitHub `main`).
- **Vercel:** Cloud hosting for the React web frontend.
- **Expo Go & EAS Build:** Mobile live preview on physical Android devices and cloud `.apk` packaging.
- **Postman:** Automated API test collection (`backend/docs/DZ_ElectroStore_API.postman_collection.json`).

---

## Main Features

### Web Storefront
- Product catalog with live search, category filters, and sorting by price or rating.
- Redux-powered shopping cart and favorites (wishlist) list.
- JWT-based registration and login with persistent sessions.
- Inline admin product management (add, edit, delete) for administrator accounts.

### Mobile Application
- Native Android/iOS storefront with a 2-column product grid, debounced search, category chips, and sort chips.
- Product details screen with fresh data from the API, stock badge, discount percentage, and quantity selector.
- Cart with a live item badge, plus a favorites list, both persisted with AsyncStorage.
- Sign In / Create Account with client-side validation and a JWT session check (`/api/auth/me`).
- Pull-to-refresh, loading indicators, and an offline/API error screen with a **Try Again** button.
- Admin tools: add, edit, and delete products directly from the app.

### Ordering & Admin Dashboard
- Customers place orders from the cart by entering their name and phone number.
- Order totals (`subtotal`, `shipping`, `tax`, `total`) are recalculated on the server from MongoDB prices, so they cannot be altered by the client.
- Mobile Admin Dashboard (admin-only **Orders** tab) with summary cards for total orders, pending orders, and revenue.
- Status filters (`All`, `Pending`, `Confirmed`, `Delivered`, `Cancelled`), a tappable phone number that opens the dialer, and actions to confirm, deliver, cancel, or delete orders.

### Backend & Security
- RESTful Express API with MongoDB Atlas and Mongoose schema validation.
- Password hashing with `bcryptjs` and stateless authentication with JSON Web Tokens.
- Role-based access control (`user` vs. `admin`) protecting product and order management routes.
- One shared backend, API, and database powering both the web and mobile clients.

---

## Database Models

The MongoDB database `dz_electrostore` contains three collections: `users`, `products`, and `orders`.

### 1. User Model (`backend/models/User.js`)

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | String | Yes | Trimmed | User's display name |
| `email` | String | Yes | Unique, Lowercase | Login email address |
| `password` | String | Yes | Min 6 characters | Hashed with `bcryptjs` in a `pre('save')` hook |
| `role` | String | Yes | `user` \| `admin` (default: `user`) | Controls access to protected admin routes |
| `createdAt` / `updatedAt` | Date | Auto | Timestamps | Account creation and update timestamps |

### 2. Product Model (`backend/models/Product.js`)

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | String | Yes | — | Product title |
| `category` | String | Yes | — | `Electronics`, `Audio`, `Accessories`, or `Wearables` |
| `price` | Number | Yes | Min `0` | Current selling price |
| `originalPrice` | Number | No | — | Previous price used to display discount percentage |
| `rating` | Number | No | `0` (`0–5`) | Average customer rating |
| `reviewsCount` | Number | No | `0` | Number of customer reviews |
| `image` | String | Yes | — | Public product image URL |
| `description` | String | Yes | — | Detailed product description |
| `inStock` | Boolean | No | `true` | Stock availability flag |
| `tag` | String | No | `""` | Promotional label (e.g., `Best Seller`, `Trending`) |

### 3. Order Model (`backend/models/Order.js`)

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `user` | ObjectId (User) | No | `null` | Optional reference to the authenticated user if logged in |
| `customerName` | String | Yes | — | Customer full name entered at checkout |
| `customerPhone` | String | Yes | — | Customer phone number for delivery confirmation |
| `items` | Array | Yes | Non-empty | Array of `{ product, name, price, quantity, image }` |
| `subtotal` | Number | Yes | Min `0` | Sum of item prices calculated on the server |
| `shipping` | Number | Yes | Min `0` | `$0` over `$100`, otherwise `$9.99` |
| `tax` | Number | Yes | Min `0` | `8%` estimated tax calculated on the server |
| `total` | Number | Yes | Min `0` | Final order total (`subtotal + tax + shipping`) |
| `status` | String | Yes | `pending` | Order state: `pending`, `confirmed`, `delivered`, or `cancelled` |

---

## API Endpoints & Access Levels

Base URL (Production): `https://backend-production-0e2df2d7.up.railway.app/api`  
Base URL (Local Development): `http://localhost:5000/api`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | **Public** | Confirms the API server is online |
| `GET` | `/products` | **Public** | Lists products (supports `?search=`, `?category=`, `?sort=`) |
| `GET` | `/products/:id` | **Public** | Retrieves a single product by its MongoDB `_id` |
| `POST` | `/products` | **Admin Only** | Adds a new product to MongoDB |
| `PUT` | `/products/:id` | **Admin Only** | Updates an existing product |
| `DELETE` | `/products/:id` | **Admin Only** | Removes a product from MongoDB |
| `POST` | `/auth/register` | **Public** | Registers a new user (always sets `role: "user"`) |
| `POST` | `/auth/login` | **Public** | Verifies credentials and returns a signed JWT |
| `GET` | `/auth/me` | **Authenticated** | Returns the profile of the currently authenticated user |
| `POST` | `/orders` | **Public / Optional JWT** | Creates a new order with customer name, phone, and items |
| `GET` | `/orders` | **Admin Only** | Lists all customer orders sorted from newest to oldest |
| `PUT` | `/orders/:id` | **Admin Only** | Updates an order status (`pending`, `confirmed`, `delivered`, `cancelled`) |
| `DELETE` | `/orders/:id` | **Admin Only** | Deletes an order from the database |

---

## JWT Authentication Mechanism

Both the web application and the mobile app use the same stateless **JSON Web Token (JWT)** flow:

1. **Password Security:** Passwords are never stored as plain text. Before saving a user, `User.js` generates a salt (`bcrypt.genSalt(10)`) and stores only the bcrypt hash. During login, `bcrypt.compare()` validates the password.
2. **Token Creation:** On login or registration, `authController.js` signs a JWT containing the user's `_id` using `JWT_SECRET` and an expiration of `7d`.
3. **Client Storage & Interceptors:**
   - On **Web**, the token is stored in `localStorage` and attached by `src/api/axios.js`.
   - On **Mobile**, the token is stored in `AsyncStorage` and attached by `mobile/src/api/axios.js` in the `Authorization: Bearer <token>` header.
4. **Middleware Guards (`backend/middleware/auth.js`):**
   - `protect`: Verifies the Bearer token with `jwt.verify()` and attaches the user (without password) to `req.user`, returning `401` if missing or expired.
   - `optionalProtect`: Attaches `req.user` when a valid token is present without blocking guest requests (used on `POST /api/orders`).
   - `adminOnly`: Runs after `protect` and rejects non-admin users with `403 Forbidden`.

---

## Mobile App Phase (React Native & Expo)

### How We Built It
Instead of creating a separate backend or database, we placed a new Expo React Native project inside `mobile/` and pointed its Axios client to our existing Railway REST API (`https://backend-production-0e2df2d7.up.railway.app/api`). By keeping the API contract identical, every product, user account, JWT token, and order is shared in real time between the web storefront and the mobile app.

### Mobile Project Structure & File Logic

- **`mobile/App.js`**  
  Root entry point that wraps the entire application in `SafeAreaProvider`, `AuthProvider`, and `CartProvider`, then renders `AppNavigator`.
- **`mobile/app.json` & `mobile/eas.json`**  
  Expo configuration defining the app name (`DZ ElectroStore`), Android package identifier (`com.abdebelheraoui.dzelectrostore`), and EAS Build `preview` profile configured to output a standalone Android `.apk`.
- **`mobile/src/constants/theme.js` & `mobile/src/utils/formatters.js`**  
  Defines the color palette matching the web storefront (`#4f46e5` primary indigo, `#ec4899` accent pink), category pills, sort options, and currency/discount helpers.
- **`mobile/src/api/axios.js`**  
  Creates the Axios instance with a 12-second timeout and an async request interceptor that reads the JWT from `AsyncStorage` and injects `Authorization: Bearer <token>`. Also exports `getErrorMessage()` to translate server responses (`400`, `401`, `403`, `404`) and offline timeouts into clear user-friendly messages.
- **`mobile/src/context/AuthContext.js`**  
  Manages `user`, `token`, `loading`, and `error` states. On startup, it restores the saved token from `AsyncStorage` and verifies it via `GET /api/auth/me` (clearing the session automatically if the backend returns `401`). Exposes `login()`, `register()`, `refreshProfile()`, `logout()`, and `isAdmin`.
- **`mobile/src/context/CartContext.js`**  
  Replicates the web Redux cart logic (`addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`, `toggleFavorite`) and persists cart/wishlist data locally in `AsyncStorage`. Calculates `subtotal`, `shipping`, `tax` (8%), and `grandTotal`.
- **`mobile/src/navigation/AppNavigator.js`**  
  Combines a Bottom Tab Navigator (`Shop`, `Cart` with live item badge, `Orders` visible only when `isAdmin` is true, and `Login`/`Account`) with a Native Stack Navigator inside the Shop tab (`Products` → `ProductDetails`).
- **`mobile/src/components/ProductCard.js` & `mobile/src/components/AdminProductModal.js`**  
  `ProductCard` renders a 2-column grid item with image, promotional tag, discount percentage, favorite toggle, rating, and quick **Add** button. `AdminProductModal` provides a mobile bottom-sheet form for admins to create (`POST /api/products`) or update (`PUT /api/products/:id`) products.
- **`mobile/src/screens/ProductsScreen.js`**  
  Fetches products from `GET /api/products` with debounced search, category chips, and sort chips. Includes pull-to-refresh (`RefreshControl`), a loading indicator, an offline/API error screen with a **Try Again** button, and an admin **+ Add** button.
- **`mobile/src/screens/ProductDetailsScreen.js`**  
  Fetches fresh details from `GET /api/products/:id`, shows full description, stock badge, discount, quantity selector, and sticky **Add to Cart** bar. Admin users also see **Edit Product** and **Delete** buttons with confirmation prompts.
- **`mobile/src/screens/LoginScreen.js`**  
  Provides a segmented **Sign In / Create Account** form with client-side validation, password visibility toggle, API error alert, and loading spinner. Once authenticated, it transforms into a profile view showing the user's role badge, JWT active status, a **Verify JWT Session (`/api/auth/me`)** button, a shortcut to the **Admin Orders Dashboard**, and **Sign Out**.
- **`mobile/src/screens/CartScreen.js` & `mobile/src/screens/AdminDashboardScreen.js`**  
  Implement the client ordering checkout flow and the mobile Admin Orders Dashboard described below.

---

## New Feature: Client Ordering & Mobile Admin Dashboard

To turn the mobile catalog into a real transactional store, we added an end-to-end ordering system across both the backend and the mobile app:

### 1. How Ordering Works (Client Flow)
1. A client browses products in `ProductsScreen` or `ProductDetailsScreen` and adds items to the cart.
2. In **`CartScreen.js`**, the client reviews quantities and totals, then taps **Place Order**.
3. A checkout modal opens requesting the client's **Full Name** (automatically pre-filled if logged in) and **Phone Number**.
4. Submitting sends `POST /api/orders` with `{ customerName, customerPhone, items: [{ productId, quantity }] }`.
5. **Server-Side Security (`orderController.js`):** The Express controller validates the name and phone number, looks up every `productId` directly in MongoDB so prices cannot be altered by the client, recalculates `subtotal`, `shipping`, `tax`, and `total` on the server, and stores the new order with status `pending`.
6. Once saved, the mobile app clears the cart and displays a confirmation dialog with the short order ID and total.

### 2. How Order Management Works (Mobile Admin Dashboard)
1. When an administrator signs in (`admin@dzelectro.com`), `AppNavigator` dynamically unlocks the **Orders** tab (`AdminDashboardScreen.js`), and `LoginScreen` displays an **Open Admin Orders Dashboard** shortcut.
2. `AdminDashboardScreen` sends a JWT-authenticated request to `GET /api/orders` (protected by `protect` + `adminOnly` middleware).
3. At the top, summary cards show **Total Orders**, **Pending Orders**, and **Total Revenue** (excluding cancelled orders).
4. Status filter pills (`All`, `Pending`, `Confirmed`, `Delivered`, `Cancelled`) let the admin filter the list quickly.
5. Each order card displays the order number, timestamp, status badge, customer name, a **tappable phone number** (opens the phone dialer via `Linking.openURL('tel:...')`), itemized products, and order total.
6. The admin can update any order's status (**Confirm**, **Delivered**, **Cancel**) via `PUT /api/orders/:id` or delete an order via `DELETE /api/orders/:id`, with pull-to-refresh and error retry support.

---

## How to Try & Test the Application

### Default Admin Credentials
Use these credentials to unlock Admin product management (Web & Mobile) and the Mobile Orders Dashboard:
- **Email:** `admin@dzelectro.com`
- **Password:** `Admin123!`

*(Or register any new normal user account directly from the Sign In / Register screen.)*

### Option A: Try the Deployed Web Storefront
1. Open [https://dz-elctro-store-belheraoui-abderrahmane-s-projects.vercel.app](https://dz-elctro-store-belheraoui-abderrahmane-s-projects.vercel.app).
2. Browse products, test search/categories/sort, add items to the cart, or sign in with the admin credentials to test Add / Edit / Delete.

### Option B: Try the Mobile App on Android with Expo Go
1. Install **Expo Go** from the Google Play Store on your Android smartphone.
2. Install mobile dependencies and start Expo from your computer:
   ```bash
   cd mobile
   npm install
   npx expo start
   ```
   *(If your phone and computer are on different networks, run `npx expo start --tunnel`.)*
3. Scan the QR code with **Expo Go**. The mobile app connects automatically to the live Railway backend (`https://backend-production-0e2df2d7.up.railway.app/api`).
4. **Testing Scenario:**
   - **Browse & Cart:** Load products, open a product's details page, add items to the cart, and verify badge counts and totals.
   - **Place Order:** In **Cart**, tap **Place Order**, enter your name and phone number, and confirm.
   - **Admin Dashboard:** Open **Login**, sign in as `admin@dzelectro.com` / `Admin123!`, and open the **Orders** tab to see your newly placed order and change its status.
   - **Error Handling:** Enable Airplane Mode on your phone and pull down to refresh on **Shop** to verify that network error alerts and the **Try Again** button appear and recover cleanly.

### Option C: Download the Android APK
Install the app directly on any Android phone by downloading the `.apk` file from the Expo EAS build page:  
[https://expo.dev/accounts/abdebelheraoui/projects/dz-electrostore/builds/568f5f40-92d7-4782-ac81-3429544556f7](https://expo.dev/accounts/abdebelheraoui/projects/dz-electrostore/builds/568f5f40-92d7-4782-ac81-3429544556f7)

---

## Local Installation & Environment Setup

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [Git](https://git-scm.com/)
- [MongoDB Atlas](https://www.mongodb.com/atlas) account (or local MongoDB)

### 1. Clone the Repository
```bash
git clone https://github.com/abdebelheraoui/DZ-ELCTRO-store.git
cd DZ-ELCTRO-store
```

### 2. Backend Setup (`backend/`)
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/dz_electrostore?retryWrites=true&w=majority
JWT_SECRET=your_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@dzelectro.com
ADMIN_PASSWORD=Admin123!
```
*(Generate a random secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`, and make sure `0.0.0.0/0` or your IP is allowed in MongoDB Atlas Network Access.)*

Seed initial products and admin account, then start the server:
```bash
npm run seed
npm run dev
```

### 3. Web Frontend Setup (Root)
```bash
cd ..
npm install
cp .env.example .env
npm run dev
```
Set `VITE_API_URL=http://localhost:5000/api` (local) or `https://backend-production-0e2df2d7.up.railway.app/api` (cloud) inside `.env`.

### 4. Mobile App Setup (`mobile/`)
```bash
cd mobile
npm install
cp .env.example .env
npx expo start
```
To test against a local backend instead of Railway, set `EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api` (Android emulator) or `http://<YOUR_PC_LAN_IP>:5000/api` (physical phone via Expo Go) in `mobile/.env`.
