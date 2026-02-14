// Initialize Dexie Database
const db = new Dexie("POSSystemDB");

db.version(1).stores({
    products: "++id, name, code, category, type, costPrice, retailPrice, wholesalePrice, stockQuantity",
    sales: "++id, date, totalAmount, discount, paymentType", // items stored as object, not indexed
    vendors: "++id, name, contact, company"
});

// Seed data if empty (Optional, but good for demo)
db.on("populate", () => {
    db.products.bulkAdd([
        { name: "Cotton T-Shirt (M)", code: "TS-001-M", category: "T-Shirt", type: "Manufactured", costPrice: 500, retailPrice: 1200, wholesalePrice: 900, stockQuantity: 50 },
        { name: "Denim Jeans (32)", code: "JN-001-32", category: "Jeans", type: "Vendor", costPrice: 1500, retailPrice: 2500, wholesalePrice: 2000, stockQuantity: 20 },
        { name: "Summer Dress (S)", code: "DR-001-S", category: "Dress", type: "Manufactured", costPrice: 800, retailPrice: 1800, wholesalePrice: 1400, stockQuantity: 15 },
    ]);
    
    db.vendors.bulkAdd([
        { name: "Kamal Perera", company: "Fashion Tex", contact: "077-1234567" },
        { name: "Nimal Silva", company: "Silva Fabrics", contact: "071-9876543" }
    ]);
});

db.open().catch((err) => {
    console.error("Failed to open db: " + (err.stack || err));
});
