# Grocery Wholesale & Retail POS & Inventory Management System

A full-stack web-based POS system built with Next.js, Node.js/Express, PostgreSQL, and Prisma.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 + PrimeReact + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | JWT + bcrypt |
| Email | Resend |
| Printing | Browser `window.print()` |

## Project Structure

```
billing system/
├── backend/          # Express.js API
│   ├── prisma/
│   │   ├── schema.prisma    # Full DB schema
│   │   └── seed.ts          # Default admin + categories
│   └── src/
│       ├── controllers/     # Business logic
│       ├── middleware/       # JWT auth + RBAC
│       ├── routes/           # API routes
│       └── utils/            # Prisma client, invoice generator
└── frontend/         # Next.js app
    └── src/
        ├── app/
        │   ├── (auth)/login/
        │   ├── (admin)/     # Dashboard, products, reports, etc.
        │   └── (cashier)/   # Billing/POS
        ├── components/
        │   ├── layout/      # AppShell sidebar
        │   └── invoice/     # InvoicePrint (screen + thermal)
        ├── lib/             # Axios client, auth helpers
        └── types/           # TypeScript interfaces
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL 14+

### 1. Database Setup

```sql
CREATE DATABASE pos_db;
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env: set DATABASE_URL and JWT_SECRET
npx prisma migrate dev --name init
npx ts-node prisma/seed.ts
npm run dev
```

Backend runs on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend
npm install
# Create .env.local:
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local
npm run dev
```

Frontend runs on `http://localhost:3000`

### 4. Default Login

| Field | Value |
|-------|-------|
| Phone | 9999999999 |
| Password | Admin@123 |
| Role | Admin |

## Features

### Admin
- Dashboard with today's sales, cashier performance, low-stock alerts
- Product management with pricing controls and audit logs
- Category management
- Inventory logs and manual stock adjustments
- Customer management with Udhaar (credit) tracking
- Supplier management
- Purchase entry with automatic stock increment
- Sales history with invoice view and cancellation (within 7 days)
- Reports: daily, monthly, profit, inventory, cashier, expiry, Z-report
- Staff management with admin-controlled password reset

### Cashier / Billing
- Fast POS with barcode scanner support (keyboard wedge)
- Product search by name/SKU/barcode
- Cart management with quantity controls
- GST calculation (CGST + SGST breakdown)
- Percentage and fixed discounts
- Hold/suspend bills (auto-expire 24h)
- Cash and UPI payment methods
- Partial payment for Udhaar customers
- Invoice generation with thermal print (80mm)

### Security
- JWT authentication
- Role-based access control (Admin vs Cashier)
- Cashier cannot edit pricing, cancel invoices, or view profit reports
- Only admin can reset passwords
- Concurrent billing protection (row-level locking)
- Soft delete for products, customers, users

## API Endpoints

| Resource | Endpoint |
|----------|----------|
| Auth | `POST /api/auth/login` |
| Products | `GET/POST/PUT/PATCH/DELETE /api/products` |
| Categories | `GET/POST/PUT/DELETE /api/categories` |
| Inventory | `GET /api/inventory/logs`, `POST /api/inventory/adjust` |
| Customers | `GET/POST/PUT /api/customers` |
| Suppliers | `GET/POST/PUT /api/suppliers` |
| Purchases | `GET/POST /api/purchases` |
| Sales | `GET/POST /api/sales`, `POST /api/sales/:id/cancel` |
| Payments | `POST /api/payments` |
| Suspended | `GET/POST /api/suspended-bills`, `POST /:id/resume` |
| Shifts | `GET/POST /api/shifts/open`, `POST /:id/close` |
| Reports | `GET /api/reports/daily|monthly|profit|inventory|cashier|expiry|z-report/:id` |
| Dashboard | `GET /api/dashboard` |
| Users | `GET/POST/PUT/PATCH /api/users` |
