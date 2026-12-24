# KalaSetu 🎨

> **Where Art Finds Its People.**

KalaSetu is a full-stack marketplace that connects **Indian artisans with people who appreciate authentic, handmade art**.

The goal is not just to sell products, but to give artisans a platform to **showcase their craft, share their stories, and reach a wider audience**, while allowing buyers to discover meaningful handmade creations.

---

## ✨ Features

### 🔐 Authentication & Authorization

* Buyer and Artisan registration
* Secure login using JWT
* Role-based access control
* Protected routes
* Artisan-specific permissions
* Secure product ownership validation
* Change password functionality

### 🎨 Artisan

* Artisan dashboard
* Add new products
* Edit products
* Delete products
* View their product collection
* Manage product stock
* Add product descriptions and stories
* Artisan profile and story
* Manage customer orders

### 🛍️ Buyer

* Browse handmade products
* Search products
* Filter by category/art form
* View detailed product information
* Read the story behind a product
* Explore artisan profiles
* Add products to cart
* Manage cart quantities
* Checkout
* Place orders
* View order history

### 📖 Artisan Stories

KalaSetu puts the **person behind the craft** at the center.

Buyers can explore artisan stories and learn about:

* Artisan background
* Craft specialization
* Location
* Experience
* Personal story
* Their handmade products

### 📦 Orders

* Create orders
* View order details
* Track order status
* Artisan order management
* Order status updates

Supported statuses:

```text
Pending
Confirmed
Shipped
Delivered
Cancelled
```

---

## 🏗️ Tech Stack

### Frontend

* React
* React Router
* Tailwind CSS
* Axios
* Lucide React

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT
* bcrypt

### Development

* Vite
* Nodemon
* Git & GitHub

---

## 📂 Project Structure

```text
KalaSetu/
│
├── frontend/
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── ProductCard.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── AuthPage.jsx
│   │   │   ├── Marketplace.jsx
│   │   │   ├── ProductDetails.jsx
│   │   │   ├── ArtisanDashboard.jsx
│   │   │   ├── AddProduct.jsx
│   │   │   ├── EditProduct.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── Stories.jsx
│   │   │   ├── ArtisanProfile.jsx
│   │   │   └── Profile.jsx
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── api/
│   │   │   └── axios.js
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── ...
│
├── backend/
│   │
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── product.controller.js
│   │   │   └── order.controller.js
│   │   │
│   │   ├── models/
│   │   │   ├── user.js
│   │   │   ├── product.js
│   │   │   └── order.js
│   │   │
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── product.routes.js
│   │   │   └── order.routes.js
│   │   │
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js
│   │   │   └── role.middleware.js
│   │   │
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── package.json
│   └── ...
│
└── README.md
```

---

## 🔄 Application Flow

### Artisan Flow

```text
Landing Page
      ↓
Signup as Artisan
      ↓
Login
      ↓
Artisan Dashboard
      ↓
Add Product
      ↓
MongoDB
      ↓
Product Published
      ↓
Edit / Delete Product
      ↓
Manage Orders
```

### Buyer Flow

```text
Landing Page
      ↓
Signup as Buyer
      ↓
Login
      ↓
Marketplace
      ↓
Search / Filter
      ↓
Product Details
      ↓
Read Artisan Story
      ↓
Add to Cart
      ↓
Checkout
      ↓
Place Order
      ↓
Order Confirmation
      ↓
Order History
```

### Story Flow

```text
Stories
   ↓
Artisan Story
   ↓
Artisan Profile
   ↓
Artisan's Products
   ↓
Product Details
```

---

## 🔑 Authentication

KalaSetu uses **JWT-based authentication**.

After successful login:

```text
Buyer
  ↓
Marketplace

Artisan
  ↓
Artisan Dashboard
```

Protected backend routes verify the JWT before allowing access.

Role-based authorization ensures that an artisan cannot modify another artisan's products.

---

## 🗄️ Database

KalaSetu uses **MongoDB** with **Mongoose**.

Core relationships:

```text
User
 │
 ├── Artisan
 │     │
 │     └── Products
 │
 └── Buyer
       │
       └── Orders
```

Products contain information such as:

```text
title
description
price
category
artForm
image
material
dimensions
stock
story
model3D
status
artistId
```

---

## ⚙️ Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in the values.

| Where | Variable | What it is |
| --- | --- | --- |
| Backend | `MONGO_URI` | MongoDB connection string (required) |
| Backend | `JWT_SECRET` | Long random value used to sign logins (required) |
| Backend | `NODE_ENV` | `production` on the live server |
| Backend | `CLIENT_ORIGIN` | Address of the website, required in production. Separate several with commas |
| Frontend | `VITE_API_URL` | Backend address ending in `/api/v1`. Only needed on the live site |

**Never commit your `.env` file to GitHub.** It is already in `.gitignore`.

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/KalaSetu.git

cd KalaSetu
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create:

```text
backend/.env
```

and add your MongoDB and JWT configuration.

### 4. Start the backend

```bash
npm run dev
```

The backend should run on:

```text
http://localhost:5000
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

Vite will provide the local frontend URL.

---

## 🌍 Deployment

The backend runs on Render, the website on Vercel and the database on MongoDB Atlas.

1. **Atlas:** under Network Access, allow connections from Render. The free plan has no fixed address, so this means `0.0.0.0/0` with a strong database password.
2. **Render:** choose New > Blueprint and pick this repository. It reads `render.yaml` and asks for:
   - `MONGO_URI`: your Atlas connection string
   - `CLIENT_ORIGIN`: your website address. Enter `https://example.com` for now and correct it in step 4
3. **Vercel:** import this repository, set Root Directory to `frontend`, and add `VITE_API_URL` = `https://<your-render-address>/api/v1`.
4. **Render again:** set `CLIENT_ORIGIN` to the address Vercel gave you, for example `https://kalasetu.vercel.app`.

Check that `https://<your-render-address>/health` answers, then open the website and log in.

- On Render's free plan the backend sleeps when unused, so the first visit after a quiet period is slow.
- Changing `VITE_API_URL` needs a new Vercel deployment to take effect.
- Vercel preview addresses are refused by the backend unless you add them to `CLIENT_ORIGIN`.

---

## 🧪 Testing the Application

### Artisan

```text
✓ Create artisan account
✓ Login
✓ Open dashboard
✓ Add product
✓ Verify product in MongoDB
✓ Verify product appears on dashboard
✓ Edit product
✓ Delete product
```

### Buyer

```text
✓ Create buyer account
✓ Login
✓ Open marketplace
✓ Browse products
✓ Search products
✓ Filter products
✓ Open product details
✓ Read artisan story
✓ Add product to cart
✓ Checkout
✓ Place order
✓ View order
```

### Security

```text
✓ Unauthenticated user cannot access protected routes
✓ Buyer cannot access artisan dashboard
✓ Artisan cannot modify another artisan's product
✓ Buyer can only access their own orders
```

---

## 🎨 Design Philosophy

KalaSetu intentionally uses a warm, earthy visual language inspired by traditional Indian art and craftsmanship.

The design uses:

* Deep brown
* Cream
* Terracotta
* Antique gold
* Serif typography
* Large artwork imagery
* Subtle borders
* Minimal animations

The intention is to make the interface feel less like a generic e-commerce website and more like a **digital gallery for handmade art**.

---

## 🌱 Future Improvements

Planned improvements include:

* [ ] Cloudinary image uploads
* [ ] Online payment integration
* [ ] Product reviews & ratings
* [ ] Wishlist
* [ ] Artisan verification
* [ ] Advanced product filtering
* [ ] Notifications
* [ ] Email order updates
* [ ] Personalized recommendations
* [ ] Artisan analytics
* [ ] Admin dashboard
* [ ] Production deployment

---

## 💡 Why KalaSetu?

Many handmade products have a story that gets lost when they are reduced to a product listing.

KalaSetu is built around a simple idea:

> **A handmade product is more than what you buy — it is the story, skill, and tradition behind it.**

The platform aims to create a direct connection between **the person who makes the art and the person who values it**.

---

## 👨‍💻 Author

**Abhinav**

Built as a full-stack project to explore:

* React
* Node.js
* Express
* MongoDB
* JWT Authentication
* REST APIs
* Role-based authorization
* Full-stack application architecture

---

## ⭐ Support

If you like the idea behind KalaSetu, consider giving the repository a ⭐ on GitHub.

**KalaSetu — Where Art Finds Its People.**
