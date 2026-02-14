# POS System for Clothing Business - Requirements & Instructions

## 1. Project Overview
A lightweight, browser-based Point of Sale (POS) system designed for a clothing business handling both Wholesale and Retail operations. The system manages internal production (manufactured items) and outsourced stock (vendor items).

---

## 2. Business Requirements (Functional)

### A. Inventory Management
* **Item Categorization:** Ability to mark items as "In-house Manufactured" or "Purchased from Vendor."
* **SKU/Product Codes:** Unique IDs for each design, including variations in size (S, M, L, XL) and color.
* **Stock Tracking:** Real-time updates when sales are made or new stock is added.
* **Costing:** * For Manufactured: Raw material cost + Labor cost.
    * For Vendor Items: Purchase price from the supplier.

### B. Sales Management
* **Dual Pricing:** Support for both **Wholesale Price** (bulk) and **Retail Price** (single unit).
* **Billing System:** Search products by name/code, add to cart, and generate a total.
* **Discounting:** Ability to apply a percentage or flat discount at checkout.

### C. Supplier & Vendor Management
* **Vendor Directory:** Store contact info and payment history for external suppliers.
* **Production Log:** Tracking date and quantity of items manufactured in-house.

### D. Reporting & Analytics
* **Daily Sales:** Total revenue and profit for the day.
* **Low Stock Alerts:** Notify when a particular item's stock falls below a threshold (e.g., < 5 units).
* **Profit Margin:** Calculate profit based on (Selling Price - Cost Price).

---

## 3. Technical Requirements (The Stack)

* **Frontend:** HTML5 & Vanilla JavaScript (ES6+).
* **Styling:** Tailwind CSS (via CDN or CLI) for a modern, responsive UI.
* **Database:** **Dexie.js** (A wrapper for IndexedDB).
    * *Reason:* Data stays on the shop's computer browser; no hosting/server cost needed initially.
* **Storage:** Local Browser Storage for persistent data.

---

## 4. Database Schema (Dexie.js Structure)

Define the following tables in your `database.js`:
* **products:** `++id, name, code, category, type (manufactured/vendor), costPrice, retailPrice, wholesalePrice, stockQuantity`
* **sales:** `++id, date, totalAmount, discount, paymentType, items(json)`
* **vendors:** `++id, name, contact, company`

---

## 5. User Interface (UI) Modules to Build

1.  **Dashboard:** Summary cards showing "Today's Sales," "Total Items," and "Low Stock."
2.  **Inventory Page:** A table to add/edit/delete products.
3.  **POS/Billing Screen:** * Search bar for items.
    * Toggle switch between "Wholesale" and "Retail."
    * Cart summary and "Print/Complete Sale" button.
4.  **Reports Page:** Simple date-range filter to see past sales and profit.

---

## 6. Implementation Steps for You (The Roadmap)

1.  **Step 1:** Create an `index.html` file and link Tailwind CSS.
2.  **Step 2:** Setup `db.js` using Dexie.js to initialize your tables.
3.  **Step 3:** Build the "Add Product" form to populate your inventory.
4.  **Step 4:** Build the "POS Screen" logic to pull data from Dexie and calculate totals.
5.  **Step 5:** Use `window.print()` in JS to create a simple receipt layout for the customer.
6.  **Step 6 (Optional):** Add an "Export to Excel" feature for your monthly accounts.