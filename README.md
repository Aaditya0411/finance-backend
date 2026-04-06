# 🚀 Finance Backend API

A scalable backend system for managing financial records with **role-based access control (RBAC)** and **dashboard analytics**.

---

## 📌 Overview

This project is a backend system designed for a finance dashboard where users can manage financial data based on their roles.

It demonstrates:

* Backend architecture design
* API development
* Authentication & authorization
* Data aggregation & analytics

---

## ⚙️ Tech Stack

* Node.js
* Express.js
* MongoDB (Mongoose)
* JWT Authentication
* bcryptjs
* express-validator

---

## 🧠 Architecture

* MVC Pattern (Models, Controllers, Routes)
* Middleware-based design
* Service layer for business logic

---

## 🔐 Authentication & RBAC

### Authentication

* JWT-based login & registration
* Password hashing using bcrypt

### Roles & Permissions

| Role    | Access                 |
| ------- | ---------------------- |
| Viewer  | Read-only              |
| Analyst | Read + Create + Update |
| Admin   | Full access            |

---

## 💰 Features

### Financial Records

* Create, Read, Update, Delete records
* Filter by type, category, date
* Pagination & search

### Dashboard

* Total income
* Total expenses
* Net balance
* Category-wise analytics
* Monthly trends

---

## 🛡️ Validation & Error Handling

* Input validation using express-validator
* Centralized error handling
* Proper HTTP status codes

---

## 🗄️ Database Design

### User

* name, email, password
* role (viewer, analyst, admin)
* active status

### Financial Record

* amount, type, category
* date, notes
* createdBy (user reference)

---

## 🚀 API Endpoints

### Auth

* POST /api/auth/register
* POST /api/auth/login

### Finance

* GET /api/finance
* POST /api/finance
* PUT /api/finance/:id
* DELETE /api/finance/:id

### Dashboard

* GET /api/dashboard/summary

---

## ⚡ Setup Instructions

1. Clone repo
2. Install dependencies:

   ```bash
   npm install
   ```
3. Create `.env`:

   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/finance-db
   JWT_SECRET=your_secret_key
   ```
4. Run server:

   ```bash
   npm run dev
   ```

---

## 🧪 Testing

Tested using Postman:

* Authentication
* CRUD operations
* Role-based access
* Dashboard APIs

---

## 💡 Key Highlights

* Clean and modular code
* Role-based access control
* MongoDB aggregation for analytics
* Scalable backend structure

---

## 👨‍💻 Author

Aaditya Goswami
GitHub: https://github.com/Aaditya0411
LinkedIn: https://www.linkedin.com/in/adityagiri61

---
