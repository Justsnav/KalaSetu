# KalaSetu

**Where art finds its people.**

KalaSetu is a full-stack marketplace for handmade work by Indian artisans. Artisans list their pieces and tell the story behind them. Buyers explore, view some pieces in 3D, and order from the people who made them.

**[Visit the live site](https://kala-setu-rho.vercel.app)**

> The backend runs on a free server that sleeps when unused, so products can take up to a minute to appear on the first visit.

## Features

**For buyers**

- Search the marketplace, filter by category, art form and stock, and sort by date or price
- Turn selected pieces around in 3D, and place them in your room with AR on a supported phone
- Read artisans' stories and see everything they have made
- Fill a cart before signing in; it moves to your account when you log in
- Check out with cash on delivery and follow the status of each order

**For artisans**

- List, edit and remove products, with photos, stock, a story and an optional 3D model
- See orders and revenue on a dashboard
- Move orders from pending to confirmed, shipped and delivered, or cancel them
- Keep a public profile with craft, location, experience and story

**Under the hood**

- Stock is reserved when an order is placed and returned if the order is cancelled
- Passwords are hashed, and artisans' contact details stay out of public profiles
- Artisans can change only their own products, and update only orders that include their work
- Repeated failed logins are blocked for a while
- In production, browsers can use the API only from the approved website

## Built with

| Part | Tools |
| --- | --- |
| Frontend | React 19, React Router, Vite, Tailwind CSS 4, Framer Motion, Axios |
| 3D and AR | Google `<model-viewer>`, three.js |
| Backend | Node.js, Express 5, Mongoose, JSON Web Tokens, bcryptjs |
| Database | MongoDB Atlas |
| Hosting | Vercel (frontend), Render (backend) |

## Run it on your computer

You need Node.js 22.12 or newer and a MongoDB database. A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works.

**1. Get the code**

```bash
git clone https://github.com/Justsnav/KalaSetu.git
cd KalaSetu
```

**2. Start the backend**

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env`, fill in `MONGO_URI` and `JWT_SECRET`, then run:

```bash
npm run dev
```

The API starts on http://localhost:5000. Open http://localhost:5000/health to check it.

**3. Start the frontend** in a second terminal, from the `KalaSetu` folder

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The frontend needs no settings on your computer.

To try both sides, sign up once as an artisan and once as a buyer with a different email.

## Environment variables

| Used by | Name | Needed | Purpose |
| --- | --- | --- | --- |
| Backend | `MONGO_URI` | Always | MongoDB connection string |
| Backend | `JWT_SECRET` | Always | Long random value that signs logins |
| Backend | `NODE_ENV` | Live site | Set to `production` |
| Backend | `CLIENT_ORIGIN` | Live site | Website address allowed to use the API; separate several with commas |
| Backend | `PORT` | Optional | Defaults to `5000` |
| Backend | `JWT_EXPIRES_IN` | Optional | How long a login lasts; defaults to `7d` |
| Frontend | `VITE_API_URL` | Live site | Backend address ending in `/api/v1` |

Keep real values in `.env`, which Git ignores. Never commit them.

## Project structure

```text
KalaSetu/
├── backend/src/
│   ├── config/        Settings, database connection, allowed websites
│   ├── controllers/   Accounts, products and orders
│   ├── middleware/    Login checks, roles, rate limits, errors
│   ├── models/        User, Product and Order
│   ├── routes/        API addresses
│   └── server.js      Starts the backend
├── frontend/
│   ├── public/models/ 3D models
│   └── src/
│       ├── api/        Connection to the backend
│       ├── components/ Shared interface parts
│       ├── context/    Login, cart and notifications
│       └── pages/      One file per page
└── render.yaml        Render hosting setup
```

## API

Every address starts with `/api/v1`. Signed-in requests send `Authorization: Bearer <token>`.

| Method | Address | Who | What it does |
| --- | --- | --- | --- |
| POST | `/auth/signup` | Anyone | Create an account |
| POST | `/auth/login` | Anyone | Log in |
| GET | `/auth/me` | Signed in | Get your account |
| PATCH | `/auth/profile` | Signed in | Update your profile |
| PATCH | `/auth/change-password` | Signed in | Change your password |
| GET | `/auth/artisans` | Anyone | List artisans |
| GET | `/auth/artisans/:id` | Anyone | Get one artisan |
| GET | `/products` | Anyone | List products |
| GET | `/products/:id` | Anyone | Get one product |
| POST | `/products` | Artisan | Add a product |
| PUT | `/products/:id` | Product's artisan | Edit a product |
| DELETE | `/products/:id` | Product's artisan | Remove a product |
| POST | `/orders` | Signed in | Place an order |
| GET | `/orders` | Signed in | Buyers get their orders; artisans get orders for their work |
| GET | `/orders/:id` | Order's buyer or artisan | Get one order |
| PATCH | `/orders/:id/status` | Order's artisan | Update the status |

## Deploy your own

1. **MongoDB Atlas:** use a strong database password. Under Network Access, allow `0.0.0.0/0`, because Render's free plan has no fixed address.
2. **Render:** choose **New > Blueprint** and select your copy of this repository. Enter your `MONGO_URI`, and `https://example.com` as a temporary `CLIENT_ORIGIN`.
3. **Vercel:** import the repository as a single project with `frontend` as the Root Directory. Set `VITE_API_URL` to `https://<your-render-address>/api/v1`.
4. **Render again:** change `CLIENT_ORIGIN` to your Vercel address, then deploy.

If the site opens but products don't load, check that `CLIENT_ORIGIN` exactly matches the website address. After changing `VITE_API_URL`, redeploy on Vercel.

## What's next

- Photo uploads (products currently use image links)
- Online payments
- Password reset by email
- Order history for artisans who also buy
- Reviews and wishlists
- Automated tests

## Author

Made by **Abhinav Kumar** ([@Justsnav](https://github.com/Justsnav)).
