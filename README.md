# ShopZen Platform - Production-Grade Full-Stack E-Commerce

ShopZen is an Amazon-style, full-stack e-commerce marketplace built with React, TypeScript, Tailwind CSS, Express, and PostgreSQL.

---

## 🌟 Key Features

### 🛍️ Storefront & Customer Experience
- **Amazon-Style Storefront**: "Deal of the Day" hero showcases with live countdown timers, 4-in-1 Quad Feature deal grids, and Today's Lightning Deals.
- **Product Catalog & Visibility**: 10 distinct departments with 44+ flagship products, `#1 Best Seller`, `ShopZen's Choice`, and `Limited Time Deal` badges.
- **Dynamic Search & Filtering**: Multi-department dropdown search, price brackets, customer star reviews, in-stock and featured deal facets.
- **Amazon Buy Box & Product Detail Page**: Stock urgency alerts, Next-Day Delivery countdown, multi-angle photo gallery, and "Frequently Bought Together" bundles.
- **Full Checkout Workflow**: Interactive cart drawer, shipping address management, and multi-step order placement.
- **Customer Order Tracking**: Real-time delivery progress timeline from Pending to Delivered.

### 🛡️ Admin Management Suite
- **Analytics Dashboard**: Metric cards (Revenue, Orders, Products, Customers) and real-time revenue stats.
- **Product & Category CRUD**: Full catalog management with multi-image gallery support and stock control.
- **Order Fulfillment**: Track and update customer order fulfillment statuses.
- **User Management**: Manage roles (`customer` / `admin`) and account status.
- **Review Moderation**: Audit and moderate customer ratings.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite, Lucide React, Axios, React Router DOM
- **Backend**: Node.js, Express.js, TypeScript, PostgreSQL (`pg`), Zod validation, JWT authentication, bcryptjs
- **Database**: PostgreSQL with 13 relational tables, foreign key cascades, and performance indexes

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL installed and running locally

### 1. Installation
Clone the repository and install all dependencies:

```bash
git clone https://github.com/tharunkamalesh/ci-cd.git
cd ci-cd
npm run install:all
```

### 2. Configure Environment
Copy `server/.env.example` to `server/.env` and adjust your PostgreSQL credentials:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ecommerce_db
JWT_SECRET=super_secret_jwt_key_shopzen_production_style_2026_secure
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

### 3. Initialize and Seed the Database

```bash
# Initialize schema and seed 10 departments + 44 products
npm run db:reset
npm run db:seed
```

### 4. Run Development Servers

```bash
# In terminal 1 (Express API on http://localhost:5000):
npm run dev:server

# In terminal 2 (Vite Storefront on http://localhost:3000):
npm run dev:client
```

---

## 🔑 Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@shopzen.com` | `Admin@123456` |
| **Customer** | `customer@shopzen.com` | `Customer@123456` |

---

## 📄 License
ISC License.
