# Tasty — Full-Stack Restaurant Website
## Project Report

**Student:** Mohannad  
**Technology Stack:** MongoDB · Express.js · React · Node.js (MERN)  
**Repository:** https://github.com/mohannad312/Meal *(add your actual link)*  
**Date:** April 2026

---

## Table of Contents

1. [Problem Definition and Motivation](#1-problem-definition-and-motivation)
2. [Literature Review / Similar Systems](#2-literature-review--similar-systems)
3. [System Design and Architecture](#3-system-design-and-architecture)
4. [Implementation Quality](#4-implementation-quality)
5. [Code Explanation and GitHub Repository](#5-code-explanation-and-github-repository)
6. [Testing and Results](#6-testing-and-results)
7. [Screenshots and Demonstration](#7-screenshots-and-demonstration)
8. [References](#8-references)

---

## 1. Problem Definition and Motivation

### 1.1 The Problem

Traditional restaurants face significant friction when presenting their offerings to potential customers. A physical menu is static: updating it requires reprinting costs, and customers who are browsing online have no way to know what is available, how much it costs, or what the food looks like. At the same time, restaurant owners and managers who want to edit menu items typically must rely on a third party (a web developer or a printing shop), making simple changes like toggling an item's availability or adding a seasonal dish slow and expensive.

Three concrete pain points this project addresses:

1. **No discoverable digital menu.** Without a website, customers cannot browse dishes before visiting, which reduces engagement and impulse decisions.
2. **No direct contact channel.** Email and phone are scattered; a unified contact form with a tracked inbox prevents messages from being lost.
3. **No self-service admin panel.** Restaurant staff cannot add, edit, or hide menu items without technical knowledge or relying on external help.

### 1.2 Proposed Solution

*Tasty* is a full-stack restaurant website that solves these problems through three coordinated layers:

- A **public-facing website** (Home, Menu, About, Contact) that presents the restaurant's brand, showcases dishes with images and prices, and provides a contact form.
- An **admin dashboard** (login-gated) where authorized staff can perform full CRUD on menu items and categories, toggle per-item availability, and read customer messages.
- A **REST API** (Express/Node.js + MongoDB) that serves both layers, with JWT authentication protecting all management endpoints.

---

## 2. Literature Review / Similar Systems

Several commercial and open-source systems address the same space. Table 2.1 compares them with this project.

**Table 2.1 — Comparison with similar systems**

| Feature | OpenTable | TheFork | GloriaFood | WordPress + WooCommerce | **This Project** |
|---------|-----------|---------|-----------|------------------------|-----------------|
| Digital menu display | ✓ | ✓ | ✓ | ✓ (plugin) | ✓ |
| Category filtering | ✓ | Partial | ✓ | Via plugin | ✓ |
| Full-text menu search | ✓ | ✗ | Partial | Via plugin | ✓ |
| Contact form with inbox | ✗ | ✗ | ✓ | ✓ (plugin) | ✓ |
| Custom admin panel | ✗ | ✗ | ✓ | ✓ (complex) | ✓ |
| Image upload per item | ✗ | ✗ | ✓ | ✓ | ✓ |
| Availability toggle | ✗ | ✗ | ✓ | ✓ | ✓ |
| Open-source / self-hosted | ✗ | ✗ | Partial | ✓ | ✓ |
| Dark / light mode | ✗ | ✗ | ✗ | Via theme | ✓ |
| No subscription fee | ✗ | ✗ | Partial | ✓ | ✓ |

**Key observations:**

- Commercial platforms (OpenTable, TheFork) focus on reservations rather than menu management.
- GloriaFood is the closest competitor but is a hosted SaaS product requiring a monthly fee.
- WordPress with WooCommerce achieves similar features but is heavyweight (PHP, large plugin ecosystem) and requires non-trivial configuration.
- This project is a lightweight, self-hosted MERN stack application that combines all the above features with a clean custom UI and zero subscription cost.

---

## 3. System Design and Architecture

### 3.1 Overall Architecture

The system follows a classic **client-server** architecture with a clear separation between the React SPA frontend and the Express REST API backend, communicating over HTTP/JSON.

```
┌────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER                           │
│  React 19 SPA (Vite, Tailwind, Framer Motion)              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ Public Pages │  │ Admin Pages  │  │ Contexts / State │  │
│  │ Home         │  │ Dashboard    │  │ AuthContext      │  │
│  │ Menu         │  │ Items CRUD   │  │ ThemeContext      │  │
│  │ About        │  │ Categories   │  └──────────────────┘  │
│  │ Contact      │  │ Messages     │                         │
│  └──────────────┘  └──────────────┘                         │
│              │  Axios HTTP (/api proxy)  │                  │
└─────────────────────────────────────────────────────────────┘
                         │  HTTP/JSON (port 5001)
┌────────────────────────────────────────────────────────────┐
│                     SERVER LAYER                           │
│  Node.js + Express                                         │
│  ┌──────────┐ ┌────────────┐ ┌──────────┐ ┌───────────┐   │
│  │ /api/auth│ │ /api/menu  │ │/api/cat..│ │/api/cont..│   │
│  └──────────┘ └────────────┘ └──────────┘ └───────────┘   │
│       │            │               │              │         │
│  ┌────────────────────────────────────────────────────┐    │
│  │     Middleware: JWT Auth · Multer Upload            │    │
│  └────────────────────────────────────────────────────┘    │
│                         │                                   │
└────────────────────────────────────────────────────────────┘
                         │  Mongoose ODM
┌────────────────────────────────────────────────────────────┐
│                    DATABASE LAYER                          │
│  MongoDB  (Atlas cloud  OR  in-memory fallback)            │
│  Collections: users · menuItems · categories · contacts    │
└────────────────────────────────────────────────────────────┘
```
*Figure 3.1 — System Architecture Diagram*

### 3.2 Page Navigation Diagram

```
/ (Home)
│
├── /menu ─────────────────── /menu/:id  (Item Detail)
│
├── /about
│
├── /contact
│
└── /admin ─────────────────── /admin/login
        │
        └── /admin/dashboard
        │
        └── /admin/items ────── /admin/items/new
        │                   └── /admin/items/:id/edit
        │
        └── /admin/categories
        │
        └── /admin/contacts
```
*Figure 3.2 — Page Navigation Diagram*

All routes under `/admin/*` (except `/admin/login`) are protected by `AdminLayout`, which checks the authentication state. Unauthenticated users are redirected to `/admin/login`.

### 3.3 User / Admin Flowchart

```
  ┌─────────────┐       ┌─────────────┐       ┌──────────────────┐
  │  Public      │       │ Contact     │       │  Admin Login     │
  │  User        │       │ Form Submit │       │  (/admin/login)  │
  └──────┬───────┘       └──────┬──────┘       └────────┬─────────┘
         │                      │                        │
  Browse Home/Menu/About   Stored in DB          POST /api/auth/login
  [no login required]      as Contact doc         (email + password)
         │                      │                        │
  Click Menu Item ──────► View Detail          JWT token returned
                               │                        │
                         ─ ─ ─ ─ ─ ─ ─         Stored in localStorage
                                                        │
                                                  ┌─────▼──────────┐
                                                  │  Admin Panel   │
                                                  │  Dashboard     │
                                                  └─────┬──────────┘
                                                        │
                                          ┌─────────────┼──────────────┐
                                          │             │              │
                                    Menu Items    Categories    Messages
                                  (CRUD, toggle) (Add/Edit/Del) (Read, Reply)
```
*Figure 3.3 — User and Admin Flowchart*

### 3.4 Database Schema Diagram

```
┌──────────────────────────────────────────────┐
│  User                                        │
│  ─────────────────────────────               │
│  _id        : ObjectId (PK)                  │
│  name       : String (required)              │
│  email      : String (unique, lowercase)     │
│  password   : String (bcrypt hashed, min 6) │
│  role       : Enum ["admin", "superadmin"]   │
│  createdAt  : Date                           │
└──────────────────────────────────────────────┘

┌──────────────────────────────────────────────┐
│  Category                                    │
│  ─────────────────────────────               │
│  _id        : ObjectId (PK)                  │
│  name       : String (unique, required)      │
│  slug       : String (unique, auto-generated)│
│  icon       : String (emoji)                 │
│  description: String                         │
│  order      : Number (sort)                  │
│  isActive   : Boolean (default true)         │
└──────────────┬───────────────────────────────┘
               │ 1 : N
┌──────────────▼───────────────────────────────┐
│  MenuItem                                    │
│  ─────────────────────────────               │
│  _id            : ObjectId (PK)              │
│  name           : String (required)          │
│  description    : String (required)          │
│  price          : Number (required, min 0)   │
│  image          : String (URL / path)        │
│  category       : ObjectId → Category (FK)   │
│  isAvailable    : Boolean (default true)     │
│  isFeatured     : Boolean (default false)    │
│  tags           : [String]                   │
│  preparationTime: Number (minutes)           │
│  calories       : Number                     │
│  createdAt      : Date                       │
│  TEXT INDEX on name + description            │
└──────────────────────────────────────────────┘

┌──────────────────────────────────────────────┐
│  Contact                                     │
│  ─────────────────────────────               │
│  _id     : ObjectId (PK)                     │
│  name    : String (required)                 │
│  email   : String (required)                 │
│  phone   : String (optional)                 │
│  subject : String (required)                 │
│  message : String (required)                 │
│  isRead  : Boolean (default false)           │
│  createdAt: Date                             │
└──────────────────────────────────────────────┘
```
*Figure 3.4 — Database Schema Diagram*

### 3.5 Technology Stack Summary

**Table 3.1 — Technology Choices**

| Layer | Technology | Version | Reason |
|-------|-----------|---------|--------|
| Frontend framework | React | 19 | Component model, hooks, SPA routing |
| Build tool | Vite | 8 | Fast HMR, optimised production builds |
| Styling | Tailwind CSS | v4 | Utility classes, dark mode via class strategy |
| Animation | Framer Motion | latest | Smooth page + component transitions |
| HTTP client | Axios | latest | Interceptors for JWT injection and 401 handling |
| Router | React Router | v7 | Nested routes, `<Outlet>`, programmatic navigation |
| Backend framework | Express | 4 | Minimal, widely-used, good ecosystem |
| Database ODM | Mongoose | 8 | Schema validation, hooks, text indexes |
| Database | MongoDB Atlas | cloud | Scalable document store |
| Auth | JSON Web Tokens | 9 | Stateless, portable tokens |
| Password hashing | bcryptjs | 2 | Secure one-way hashing with salt |
| File upload | Multer | 1 | Multipart form, disk storage, file type filter |
| Dev DB fallback | mongodb-memory-server | 11 | Zero-setup local development without MongoDB |

---

## 4. Implementation Quality

### 4.1 Home Page

The Home page (`HomePage.jsx`) serves as the marketing entry point for the restaurant. It contains a full-screen **hero section** with a headline and call-to-action buttons, an animated **statistics bar** (dishes, years of experience, customers, rating), a **Featured Dishes** section, a **"Why Choose Us"** section listing value propositions, and a footer call-to-action.

The featured dishes are loaded dynamically from the API:

```javascript
// HomePage.jsx — fetch available, filter featured
getMenuItems({ available: true })
  .then((res) => {
    const all = res.data.data || [];
    setFeatured(all.filter((i) => i.isFeatured).slice(0, 3));
  })
  .catch(() => setFeatured([]));
```

This means a staff member can promote any item by checking `isFeatured` in the admin panel, and the home page updates immediately.

### 4.2 Menu Page

The Menu page (`MenuPage.jsx`) provides:

- **Category tabs** — dynamically loaded from `/api/categories`; clicking a tab filters items.
- **Live text search** — filters items by name/description client-side (instant, no extra request).
- **Card grid** — each card shows an image, name, price, category badge, and a link to the item's detail page.
- **Empty state** — a friendly message when no items match the current filter.

The filtering logic combines both filters simultaneously:

```javascript
const filtered = items.filter((item) => {
  const matchesCategory =
    selectedCategory === 'all' || item.category?._id === selectedCategory;
  const matchesSearch =
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.description.toLowerCase().includes(search.toLowerCase());
  return matchesCategory && matchesSearch;
});
```

### 4.3 About Page

The About page is static but visually rich. It contains the restaurant's story section, a team cards section (name, role, photo placeholder), and a values/mission section. No API calls are made from this page, keeping it fast and always available.

### 4.4 Contact Page

The Contact page (`ContactPage.jsx`) renders a form with fields for: name, email, phone (optional), subject, and message. Submission calls `POST /api/contact`. The implementation includes:

- **Client-side validation** — required fields are checked before the request is sent.
- **Loading state** — the submit button shows "Sending…" while the request is in-flight.
- **Success / error toasts** — `react-hot-toast` displays the result without navigating away.
- **Form reset** — fields clear on success so the user knows the action completed.

```javascript
const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  try {
    await submitContact(form);
    toast.success('Message sent successfully!');
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
  } catch {
    toast.error('Failed to send. Please try again.');
  } finally {
    setLoading(false);
  }
};
```

### 4.5 Admin Dashboard

The Dashboard page (`DashboardPage.jsx`) fetches statistics from three APIs in parallel:

```javascript
const [itemsRes, catsRes, contactsRes] = await Promise.all([
  getMenuItems(),
  getCategories(),
  getContacts(),
]);
```

It then presents four stat cards (Total Items, Available Items, Categories, Messages with unread badge) and quick-action links. This gives the admin an at-a-glance overview without navigating to each section.

### 4.6 Menu Item Management (Admin)

The `AdminItemsPage.jsx` shows a searchable table of all menu items. Each row has:

- An availability **toggle switch** (calls `PATCH /api/menu/:id/availability`).
- An **Edit** button navigating to `/admin/items/:id/edit`.
- A **Delete** button with a confirmation prompt.

The `ItemFormPage.jsx` handles both creating and editing a menu item. It detects whether it is in edit mode by checking `useParams().id`. On edit, it pre-populates all fields from the fetched item. The form submits as `multipart/form-data` to support optional image upload:

```javascript
const formData = new FormData();
Object.entries(fields).forEach(([key, val]) => formData.append(key, val));
if (imageFile) formData.append('image', imageFile);

if (isEdit) {
  await updateMenuItem(id, formData);
} else {
  await createMenuItem(formData);
}
```

### 4.7 Category Management (Admin)

`CategoriesPage.jsx` lists all categories and provides inline editing. Adding a new category sends the name, icon, and description to `POST /api/categories`. The backend automatically generates a URL-safe `slug` from the name using a Mongoose pre-validate hook.

### 4.8 Contact Messages (Admin)

`ContactsPage.jsx` displays a master–detail layout: a list on the left (showing name, subject, date, and read/unread indicator) and a message body panel on the right. Clicking a message marks it as read (`PATCH /api/contact/:id/read`) and displays its full content. Staff can reply directly via `mailto:`.

### 4.9 Authentication and Route Protection

The auth flow is split between the backend and frontend:

- **Backend:** `POST /api/auth/login` validates credentials using `bcryptjs.compare`, then signs a JWT with `JWT_SECRET`. The `protect` middleware in every admin route verifies this token on every request.
- **Frontend:** `AuthContext` persists the token in `localStorage`, injects it via an Axios request interceptor, and automatically logs out on any 401 response. `AdminLayout` checks `isAuthenticated` before rendering any admin page.

### 4.10 Dark / Light Mode

`ThemeContext` reads the user's saved preference from `localStorage` on first load and sets either the `dark` or `light` class on `<html>`. Tailwind's class-based dark mode strategy (`dark:` prefix) handles all colour switching. The preference persists across browser sessions.

---

## 5. Code Explanation and GitHub Repository

**Repository:** https://github.com/mohannad312/Meal *(replace with your actual URL)*

Rather than listing all source files, this section explains the most important patterns and functions.

### 5.1 Axios Instance and Interceptors (`frontend/src/api/index.js`)

All API communication goes through a single Axios instance:

```javascript
const api = axios.create({ baseURL: '/api' });

// Automatically attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('meal_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Automatically log out on 401 (token expired or invalid)
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('meal_admin_token');
      localStorage.removeItem('meal_admin_user');
      if (window.location.pathname.startsWith('/admin') &&
          !window.location.pathname.includes('login')) {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);
```

This single file is the only place that knows about tokens and error handling, keeping all pages clean.

### 5.2 JWT Middleware (`backend/middleware/auth.js`)

```javascript
const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token' });
  }
  const token = header.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await User.findById(decoded.id).select('-password');
  next();
};
```

All admin API routes import and apply `protect` as middleware.

### 5.3 Menu Item Controller — Create (`backend/controllers/menuController.js`)

```javascript
exports.createMenuItem = async (req, res) => {
  const { name, description, price, category, ...rest } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;

  const item = await MenuItem.create({
    name, description, price, category, image, ...rest,
  });

  res.status(201).json({ success: true, data: item });
};
```

`req.file` is populated by Multer when an image is uploaded; otherwise a URL string from `req.body.image` is used (e.g. the AI-generated `/menu-images/` paths).

### 5.4 Availability Toggle (`backend/controllers/menuController.js`)

```javascript
exports.toggleAvailability = async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  item.isAvailable = !item.isAvailable;
  await item.save();
  res.json({ success: true, data: item });
};
```

This single endpoint is called by the toggle switch in `AdminItemsPage.jsx` without reloading the whole list.

### 5.5 Category Slug Auto-generation (`backend/models/Category.js`)

```javascript
CategorySchema.pre('validate', function (next) {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  next();
});
```

Slugs are always consistent and URL-safe without any manual input from the admin.

### 5.6 In-Memory MongoDB Fallback (`backend/server.js`)

When MongoDB Atlas is unreachable (e.g. no internet, development machine), the server falls back to an in-memory MongoDB instance and auto-seeds it:

```javascript
try {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 });
} catch {
  const mongod = await MongoMemoryServer.create({
    instance: { port: memPort, dbPath, args: ['--nounixsocket'] },
  });
  await mongoose.connect(mongod.getUri());
  await autoSeed(); // creates admin + 3 categories + 15 items
}
```

This makes the project fully runnable offline and out-of-the-box without any MongoDB setup.

---

## 6. Testing and Results

All tests below were performed manually on the running application (frontend at `http://localhost:5174`, backend at `http://localhost:5001`).

**Table 6.1 — Functional Test Results**

| # | Test Case | Steps | Expected Result | Actual Result | Status |
|---|-----------|-------|-----------------|---------------|--------|
| 1 | Home page loads | Navigate to `/` | Hero + featured items visible | Hero displayed, 3 featured items loaded from API | ✅ Pass |
| 2 | Featured items from API | Check items marked `isFeatured: true` | Only featured items shown in home section | Correct items shown (max 3) | ✅ Pass |
| 3 | Menu page loads all items | Navigate to `/menu` | All available items in grid | 15 items displayed in card grid | ✅ Pass |
| 4 | Category filter works | Click "Drinks" tab | Only drink items shown | Grid filtered to drink items only | ✅ Pass |
| 5 | Search filter works | Type "salmon" in search box | Matching item cards shown | "Seared Salmon Fillet" card shown | ✅ Pass |
| 6 | Item detail page | Click a menu card | Detail page with image, price, description | Full detail page rendered correctly | ✅ Pass |
| 7 | Contact form — valid | Fill all fields + submit | Success toast, form clears | Toast shown, DB entry created | ✅ Pass |
| 8 | Contact form — invalid | Submit with empty name | Error shown, no submission | Client-side validation stops submit | ✅ Pass |
| 9 | Admin login — valid | `admin@meal.com` / `admin123` | Redirect to `/admin/dashboard` | Redirected, dashboard shows stats | ✅ Pass |
| 10 | Admin login — invalid | Wrong password | Error message shown | "Invalid credentials" displayed | ✅ Pass |
| 11 | Admin route protection | Visit `/admin/dashboard` without login | Redirect to login | Redirected to `/admin/login` | ✅ Pass |
| 12 | Add menu item | Fill form + upload image + save | New item in list | Item created, appears in table | ✅ Pass |
| 13 | Edit menu item | Edit existing item + save | Updated values in list | Changes reflected immediately | ✅ Pass |
| 14 | Delete menu item | Delete an item + confirm | Item removed from list | Item deleted from DB and UI | ✅ Pass |
| 15 | Availability toggle | Click toggle on an item | `isAvailable` flips | API called, UI updates instantly | ✅ Pass |
| 16 | Add category | Enter name + icon + save | New category appears | Category created with auto-slug | ✅ Pass |
| 17 | View contact messages | Open contacts page | List of submissions | All messages shown with read/unread | ✅ Pass |
| 18 | Mark message as read | Click a message | Message marked read, indicator changes | `isRead: true` set in DB, badge updates | ✅ Pass |
| 19 | Dark/light mode toggle | Click theme button | Theme switches | Class changes on `<html>`, persists on reload | ✅ Pass |
| 20 | Responsive mobile nav | Resize to mobile width | Hamburger menu appears | Mobile menu opens/closes correctly | ✅ Pass |

---

## 7. Screenshots and Demonstration

> **Note to the reader:** Replace each placeholder below with the actual screenshot from the running application.

---

**Figure 7.1 — Home Page (Hero Section)**

![Home Page Hero](./docs/screenshots/01-home-hero.png)

*The landing page features a full-screen hero with the restaurant name, tagline, and two CTA buttons ("Explore Menu" and "Book a Table").*

---

**Figure 7.2 — Home Page (Featured Dishes)**

![Featured Dishes](./docs/screenshots/02-home-featured.png)

*Three menu items marked as "featured" by the admin are automatically pulled from the API and displayed as cards with images, prices, and descriptions.*

---

**Figure 7.3 — Menu Page (Full Grid)**

![Menu Page](./docs/screenshots/03-menu-full.png)

*The menu page shows all 15 available items in a responsive card grid. Category tabs (Food, Drinks, Sweets) and a search bar are visible at the top.*

---

**Figure 7.4 — Menu Page (Category Filter Active)**

![Menu Filter](./docs/screenshots/04-menu-filtered.png)

*After clicking the "Drinks" category tab, only drink items are shown. The card count and grid update without a page reload.*

---

**Figure 7.5 — Menu Item Detail Page**

![Item Detail](./docs/screenshots/05-item-detail.png)

*The item detail page displays a large image, full description, price, category badge, preparation time, calorie count, and a list of tags.*

---

**Figure 7.6 — About Page**

![About Page](./docs/screenshots/06-about.png)

*The About page presents the restaurant's story, team members, and brand values in a clean multi-section layout.*

---

**Figure 7.7 — Contact Page (Form)**

![Contact Form](./docs/screenshots/07-contact-form.png)

*The contact page includes a validated form with fields for name, email (required), phone (optional), subject, and message.*

---

**Figure 7.8 — Contact Form Success Toast**

![Contact Success](./docs/screenshots/08-contact-success.png)

*On successful submission, a green toast notification appears at the top of the screen and the form fields are cleared.*

---

**Figure 7.9 — Admin Login Page**

![Admin Login](./docs/screenshots/09-admin-login.png)

*The admin login page shows a card-form with email/password fields. Default credentials are hinted below the form in development mode.*

---

**Figure 7.10 — Admin Dashboard**

![Admin Dashboard](./docs/screenshots/10-admin-dashboard.png)

*The dashboard shows four stat cards (Total Items, Available, Categories, Messages) and quick-action links. The sidebar provides navigation to all admin sections.*

---

**Figure 7.11 — Admin Menu Items Table**

![Admin Items](./docs/screenshots/11-admin-items.png)

*The items management page shows a searchable table with availability toggles and Edit/Delete actions per row.*

---

**Figure 7.12 — Add/Edit Menu Item Form**

![Item Form](./docs/screenshots/12-admin-item-form.png)

*The item form supports all fields including image upload, category selection, featured flag, tags, preparation time, and calories.*

---

**Figure 7.13 — Category Management**

![Categories](./docs/screenshots/13-admin-categories.png)

*The categories page lists existing categories and provides an inline create form with name, icon (emoji), and description.*

---

**Figure 7.14 — Contact Messages Inbox**

![Contacts Inbox](./docs/screenshots/14-admin-contacts.png)

*The contacts page uses a master–detail layout. Unread messages are highlighted. Clicking a message marks it as read and shows the full content on the right panel.*

---

**Figure 7.15 — Dark Mode**

![Dark Mode](./docs/screenshots/15-dark-mode.png)

*The same Menu page shown in dark mode. The theme preference persists via localStorage and applies across all pages.*

---

## 8. References

### Libraries and Frameworks

[1] Meta Platforms. *React — A JavaScript library for building user interfaces*, v19. https://react.dev/ (accessed April 2026).

[2] Vite Contributors. *Vite — Next Generation Frontend Tooling*, v8. https://vitejs.dev/ (accessed April 2026).

[3] Tailwind Labs. *Tailwind CSS — A utility-first CSS framework*, v4. https://tailwindcss.com/ (accessed April 2026).

[4] Framer. *Framer Motion — A production-ready motion library for React*. https://www.framer.com/motion/ (accessed April 2026).

[5] axios Contributors. *Axios — Promise based HTTP client for the browser and Node.js*. https://axios-http.com/ (accessed April 2026).

[6] React Training. *React Router v7*. https://reactrouter.com/ (accessed April 2026).

[7] OpenJS Foundation. *Express.js — Fast, unopinionated, minimalist web framework for Node.js*, v4. https://expressjs.com/ (accessed April 2026).

[8] MongoDB Inc. *Mongoose — Elegant MongoDB object modeling for Node.js*, v8. https://mongoosejs.com/ (accessed April 2026).

[9] MongoDB Inc. *MongoDB Atlas — Cloud Database Service*. https://www.mongodb.com/atlas (accessed April 2026).

[10] auth0. *JSON Web Tokens — Open Industry Standard (RFC 7519)*. https://jwt.io/ (accessed April 2026).

[11] auth0. *bcryptjs — Optimized bcrypt in JavaScript*. https://github.com/dcodeIO/bcrypt.js (accessed April 2026).

[12] LinusU. *Multer — Node.js middleware for handling multipart/form-data*. https://github.com/expressjs/multer (accessed April 2026).

[13] Heroicons. *Heroicons — Beautiful hand-crafted SVG icons*. https://heroicons.com/ (accessed April 2026).

[14] Tim Suchanek et al. *react-hot-toast — Smoking hot React notifications*. https://react-hot-toast.com/ (accessed April 2026).

[15] MongoDB. *mongodb-memory-server — In-memory MongoDB for testing*. https://github.com/nodkz/mongodb-memory-server (accessed April 2026).

### Documentation and Tutorials

[16] Mozilla Developer Network. *MDN Web Docs — JavaScript Reference*. https://developer.mozilla.org/en-US/docs/Web/JavaScript (accessed April 2026).

[17] MongoDB Inc. *MongoDB Manual*. https://www.mongodb.com/docs/manual/ (accessed April 2026).

[18] JWT.io. *JWT Introduction*. https://jwt.io/introduction/ (accessed April 2026).

[19] OWASP Foundation. *OWASP Authentication Cheat Sheet*. https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html (accessed April 2026).

### AI Tools

[20] Anthropic. *Claude — AI assistant used to support code review and debugging during development*. https://anthropic.com (accessed April 2026).

---

*End of Report*
