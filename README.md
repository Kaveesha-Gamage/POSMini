# POSMini - Modern Point of Sale System

**POSMini** is a lightweight, high-performance web-based Point of Sale (POS) application designed specifically for small businesses. It manages wholesale and retail operations seamlessly, running entirely in the browser with no server install required.

> **Why POSMini?** No internet required. No recurring fees. Blazing fast.

---

## 🚀 Key Features

*   **📊 Dynamic Dashboard**: Real-time sales tracking, low stock alerts, and daily profit estimates with visual charts.
*   **🛒 Flexible Billing (POS)**:
    *   **Dual Pricing Support**: Toggle seamlessly between **Wholesale** and **Retail** prices.
    *   **Smart Cart**: Search by name or code, manage quantities, and apply discounts (flat rate or percentage `%`).
    *   **Instant Receipts**: Generates professional thermal-printer friendly receipts automatically.
*   **📦 Advanced Inventory**:
    *   Track "In-house Manufactured" vs "Vendor" items.
    *   Real-time stock management.
    *   Costing and pricing control.
*   **👥 Vendor Management**: Keep a directory of your suppliers and contacts.
*   **💾 Offline-First**: Uses **Dexie.js (IndexedDB)** updates, meaning your data lives safely on your device even without an internet connection.

---

## 🛠️ Technology Stack

Built with modern, lightweight web technologies for maximum performance:

*   **Core**: HTML5, Vanilla JavaScript (ES6+)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/) (CDN) - For a premium, responsive UI.
*   **Database**: [Dexie.js](https://dexie.org/) - A robust wrapper for IndexedDB to handle local data.
*   **Charting**: [Chart.js](https://www.chartjs.org/) - For beautiful visualization of sales data.
*   **Icons**: FontAwesome.

---

## 📦 How to Run

Since POSMini is serverless, running it is incredibly simple:

1.  **Clone or Download** this repository.
2.  Open the project folder.
3.  Double-click `index.html` to open it in your favorite web browser (Chrome, Edge, Firefox).

**That's it!** You are ready to sell.

> **Note:** For the best experience, use a modern browser like Google Chrome.

---

## 📸 Usage Guide

### 1. Adding Products
Go to the **Inventory** tab and click "Add New Product". Enter details like Cost Price, Retail Price, and Stock.

### 2. Making a Sale
1.  Navigate to the **POS / Billing** tab.
2.  Select "Retail" or "Wholesale" mode.
3.  Click items to add them to the cart or use the search bar.
4.  Enter a discount if needed (e.g., `500` or `5%`).
5.  Click **Complete Sale** to save and print the receipt.

### 3. Viewing Reports
Check the **Dashboard** for a quick snapshot or the reports section for historical sales data.


![printed bill](image.png)