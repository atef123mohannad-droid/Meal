# 🍽️ Meal Restaurant — MERN Stack Website

A full-stack modern restaurant website built with **MongoDB, Express.js, React, and Node.js**.

## Features

### Public Website
- 🏠 **Home** — Hero section, featured items, and CTA
- 📋 **Menu** — Search + category filter, responsive cards grid
- ℹ️ **About** — Story, team, and values
- 📞 **Contact** — Form with validation + contact info
- 🌙 **Dark / Light Mode** — Persists via localStorage
- 📱 **Fully responsive** — Mobile-first design

### Admin Dashboard
- 🔐 **JWT Authentication** (login/logout)
- 📋 **Menu Items** — List, search, add, edit, delete
- 🔀 **Availability Toggle** — Per-item toggle switch
- 🖼️ **Image Upload** — Upload item images via Multer
- 📁 **Category Management** — CRUD for categories
- ✉️ **Messages** — View contact submissions, mark as read

---

## Quick Start

### Prerequisites
- **Node.js** 18+
- **MongoDB** running locally on port 27017

---

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

Edit `backend/.env` (already created with defaults):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/meal_restaurant
JWT_SECRET=meal_restaurant_super_secret_jwt_key_2024
NODE_ENV=development
```

### 3. Seed the Database

```bash
cd backend
node seed.js
```

This creates:
- ✅ Admin user: `admin@meal.com` / `admin123`
- ✅ 3 categories: Food, Drinks, Sweets
- ✅ 15 sample menu items (5 per category)

### 4. Start the Backend

```bash
cd backend
npm run dev
```

Backend runs at: **http://localhost:5000**

### 5. Start the Frontend

```bash
cd frontend
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## Project Structure

```
Meal/
├── backend/
│   ├── controllers/          # Business logic
│   │   ├── authController.js
│   │   ├── menuController.js
│   │   ├── categoryController.js
│   │   └── contactController.js
│   ├── middleware/
│   │   ├── auth.js           # JWT protection
│   │   └── upload.js         # Multer image upload
│   ├── models/               # Mongoose schemas
│   │   ├── User.js
│   │   ├── Category.js
│   │   ├── MenuItem.js
│   │   └── Contact.js
│   ├── routes/               # Express routers
│   │   ├── auth.js
│   │   ├── menu.js
│   │   ├── category.js
│   │   └── contact.js
│   ├── uploads/              # Uploaded images
│   ├── seed.js               # Database seeder
│   ├── server.js             # Entry point
│   └── .env
│
└── frontend/
    └── src/
        ├── api/              # Axios API layer
        ├── components/
        │   ├── layout/       # Navbar, Footer
        │   ├── ui/           # MenuCard, LoadingSpinner, EmptyState
        │   └── admin/        # AdminSidebar
        ├── context/          # AuthContext, ThemeContext
        └── pages/
            ├── public/       # Home, Menu, About, Contact
            └── admin/        # Login, Layout, Dashboard, Items, Categories, Contacts
```

---

## API Reference

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/login` | Public | Admin login |
| GET | `/api/auth/me` | Private | Get current user |
| GET | `/api/menu` | Public | Get menu items (filter: `?category=&search=&available=true`) |
| POST | `/api/menu` | Private | Create menu item (multipart) |
| PUT | `/api/menu/:id` | Private | Update menu item |
| DELETE | `/api/menu/:id` | Private | Delete menu item |
| PATCH | `/api/menu/:id/availability` | Private | Toggle availability |
| GET | `/api/categories` | Public | Get all categories |
| POST | `/api/categories` | Private | Create category |
| PUT | `/api/categories/:id` | Private | Update category |
| DELETE | `/api/categories/:id` | Private | Delete category |
| POST | `/api/contact` | Public | Submit contact form |
| GET | `/api/contact` | Private | Get all submissions |
| PATCH | `/api/contact/:id/read` | Private | Mark as read |

---

## Admin Credentials (after seeding)

| Field | Value |
|-------|-------|
| Email | `admin@meal.com` |
| Password | `admin123` |
| URL | `http://localhost:5173/admin/login` |
