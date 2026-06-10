# SpendWise - Premium Full-Stack Expense Tracker

A premium, modern full-stack Expense Tracker web application built using the MERN stack with JWT authentication and advanced UI statistics.

## Tech Stack
* **Frontend**: React, Vite, Recharts, Lucide Icons, Custom Premium Glassmorphism CSS Modules
* **Backend**: Node.js, Express, MongoDB (Mongoose), JWT, BcryptJS
* **Authentication**: Token-based JWT Authentication with custom AuthContext providers

---

## Getting Started

### Prerequisites
Make sure you have:
1. **Node.js** (v16.x or higher)
2. **MongoDB** installed and running locally, or a remote MongoDB Atlas URI.

---

### Installation & Run Instructions

To make starting the application easy, we have configured standard dependency setups in both directories.

#### Step 1: Run the Backend
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Double check the connection configurations in `.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/expense-tracker
   JWT_SECRET=a_very_long_and_secure_jwt_secret_key_123456789
   ```
3. Run the development server (runs nodemon):
   ```bash
   npm run dev
   ```
   The backend API will boot up on `http://localhost:5000`.

#### Step 2: Run the Frontend
1. In a new terminal tab, navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   Vite will host the frontend locally (usually at `http://localhost:5173`).
3. Open `http://localhost:5173` in your browser. All requests to `/api/*` will automatically be proxied to the backend at port 5000.

---

## Features Walkthrough
* **Secure Registration & Log In**: Access your private database of incomes and expenses.
* **Instant Balances Calculation**: Net balances, total income sum, and total expense sum recalculate instantly as records are updated.
* **Detailed Activity Trends**: View monthly data breakdown using our responsive charts showing income vs expense.
* **Category Visual Breakdown**: Review expenses by category (e.g. food, rent, entertainment, shopping) in a beautiful donut pie chart.
* **Advanced Filters**: Query logs by transaction type (income/expense), search keyword, specific category, or select a date range.
* **Edit/Delete Actions**: Click to update or remove details instantly.
