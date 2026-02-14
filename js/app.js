// App State
const state = {
    cart: [],
    pricingMode: 'retail', // 'retail' or 'wholesale'
    salesChart: null
};

// Application Logic
const App = {
    async init() {
        console.log("App Initializing...");
        this.bindEvents();
        this.navigateTo('dashboard');
        await this.updateDashboard();
    },

    bindEvents() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('data-target');
                this.navigateTo(targetId);
            });
        });

        // POS Search
        document.getElementById('pos-search').addEventListener('input', (e) => {
            this.renderPOS(e.target.value, document.getElementById('pos-category-filter').value);
        });

        document.getElementById('pos-category-filter').addEventListener('change', (e) => {
            this.renderPOS(document.getElementById('pos-search').value, e.target.value);
        });

        // Pricing Mode
        document.getElementById('btn-retail').addEventListener('click', () => this.setPricingMode('retail'));
        document.getElementById('btn-wholesale').addEventListener('click', () => this.setPricingMode('wholesale'));

        // Cart
        document.getElementById('cart-discount').addEventListener('input', () => this.renderCart());
        document.getElementById('btn-checkout').addEventListener('click', () => this.checkout());

        // Forms
        document.getElementById('add-product-form').addEventListener('submit', (e) => this.handleAddProduct(e));
        document.getElementById('add-vendor-form').addEventListener('submit', (e) => this.handleAddVendor(e));
    },

    navigateTo(pageId) {
        // Update Sidebar
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('bg-dark-800', 'text-white');
            link.classList.add('text-gray-300');
            if (link.getAttribute('data-target') === pageId) {
                link.classList.add('bg-dark-800', 'text-white');
                link.classList.remove('text-gray-300');
            }
        });

        // Show Section
        document.querySelectorAll('.page-section').forEach(section => {
            section.classList.add('hidden');
        });
        document.getElementById(pageId).classList.remove('hidden');

        // Update Header
        const titles = {
            'dashboard': 'Dashboard',
            'pos': 'POS / Billing',
            'inventory': 'Inventory Management',
            'vendors': 'Vendor Directory',
            'reports': 'Sales Reports'
        };
        document.getElementById('page-title').textContent = titles[pageId];

        // Load Data
        if (pageId === 'dashboard') this.updateDashboard();
        if (pageId === 'inventory') this.renderInventory();
        if (pageId === 'pos') this.renderPOS();
        if (pageId === 'vendors') this.renderVendors();
        if (pageId === 'reports') this.renderReports();
    },

    // --- Dashboard ---
    async updateDashboard() {
        const today = new Date().toLocaleDateString();

        // Sales Today
        const sales = await db.sales.toArray();
        const salesToday = sales.filter(s => new Date(s.date).toLocaleDateString() === today);
        const totalSales = salesToday.reduce((sum, s) => sum + s.totalAmount, 0);

        document.getElementById('dashboard-sales').textContent = `LKR ${totalSales.toLocaleString()}`;
        document.getElementById('dashboard-orders').textContent = salesToday.length;

        // Low Stock
        const products = await db.products.toArray();
        const lowStockCount = products.filter(p => p.stockQuantity < 5).length;
        document.getElementById('dashboard-lowstock').textContent = lowStockCount;

        // Total Profit (Estimate: Sales - Cost of items sold)
        // Note: For accurate profit, we'd need to track cost at time of sale. 
        // For now, we'll estimate based on current cost price if available or store cost in sale items.
        // Simple implementation: 
        let profit = 0;
        salesToday.forEach(sale => {
            // This is a simplified profit calc. Real systems need to store cost snapshot in sale items.
            // We'll skip complex profit calculation for this MVP or do a basic one if items have cost.
            if (sale.items) {
                sale.items.forEach(item => {
                    const p = products.find(prod => prod.id === item.productId);
                    if (p) {
                        const cost = p.costPrice * item.qty;
                        const sold = item.price * item.qty;
                        profit += (sold - cost);
                    }
                });
            }
        });
        // Adjust for global discount
        // profit -= totalDiscount; // If we distributed discount.

        document.getElementById('dashboard-profit').textContent = `LKR ${profit.toLocaleString()}`;

        // Recent Transactions
        const recentSales = sales.sort((a, b) => b.id - a.id).slice(0, 5);
        const tbody = document.getElementById('recent-sales-table');
        tbody.innerHTML = recentSales.map(sale => `
            <tr class="hover:bg-gray-50 transition-colors">
                <td class="px-6 py-4 text-sm font-medium text-gray-900">#${sale.id}</td>
                <td class="px-6 py-4 text-sm text-gray-500">${new Date(sale.date).toLocaleString()}</td>
                <td class="px-6 py-4 text-sm text-gray-500">Walk-in Customer</td>
                <td class="px-6 py-4 text-sm font-bold text-gray-800">LKR ${sale.totalAmount.toLocaleString()}</td>
                <td class="px-6 py-4 text-sm">
                    <span class="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Completed</span>
                </td>
            </tr>
        `).join('');
    },

    // --- POS ---
    async renderPOS(search = '', category = 'all') {
        let products = await db.products.toArray();

        if (search) {
            const lowerSearch = search.toLowerCase();
            products = products.filter(p =>
                p.name.toLowerCase().includes(lowerSearch) ||
                p.code.toLowerCase().includes(lowerSearch)
            );
        }

        if (category !== 'all') {
            products = products.filter(p => p.type === category);
        }

        const grid = document.getElementById('pos-product-grid');
        grid.innerHTML = products.map(p => `
            <div class="bg-white border hover:border-brand-500 rounded-xl p-4 cursor-pointer transition-all hover:shadow-md group relative overflow-hidden" onclick="App.addToCart(${p.id})">
                <div class="absolute top-2 right-2 bg-gray-100 text-xs px-2 py-0.5 rounded text-gray-600">${p.stockQuantity} Left</div>
                <div class="h-24 bg-gray-50 rounded-lg mb-3 flex items-center justify-center text-4xl text-gray-300 group-hover:text-brand-500 transition-colors">
                    <i class="fas ${p.icon || 'fa-tshirt'}"></i>
                </div>
                <h4 class="font-bold text-gray-800 text-sm truncate" title="${p.name}">${p.name}</h4>
                <p class="text-xs text-gray-500 mb-2 truncate">${p.code}</p>
                <div class="flex justify-between items-center mt-2">
                    <span class="font-bold text-brand-600">LKR ${p.retailPrice.toLocaleString()}</span>
                </div>
                ${p.stockQuantity <= 0 ? '<div class="absolute inset-0 bg-white/60 flex items-center justify-center text-red-600 font-bold backdrop-blur-sm">Out of Stock</div>' : ''}
            </div>
        `).join('');
    },

    async addToCart(productId) {
        const product = await db.products.get(productId);
        if (!product || product.stockQuantity <= 0) return;

        const existingItem = state.cart.find(item => item.productId === productId);
        if (existingItem) {
            if (existingItem.qty < product.stockQuantity) {
                existingItem.qty++;
            } else {
                alert("Not enough stock!");
            }
        } else {
            state.cart.push({
                productId: product.id,
                name: product.name,
                code: product.code,
                retailPrice: product.retailPrice,
                wholesalePrice: product.wholesalePrice,
                qty: 1,
                maxStock: product.stockQuantity
            });
        }
        this.renderCart();
    },

    setPricingMode(mode) {
        state.pricingMode = mode;
        const btnRetail = document.getElementById('btn-retail');
        const btnWholesale = document.getElementById('btn-wholesale');

        if (mode === 'retail') {
            btnRetail.classList.add('bg-white', 'shadow-sm', 'text-brand-600');
            btnRetail.classList.remove('text-gray-500');
            btnWholesale.classList.remove('bg-white', 'shadow-sm', 'text-brand-600');
            btnWholesale.classList.add('text-gray-500');
        } else {
            btnWholesale.classList.add('bg-white', 'shadow-sm', 'text-brand-600');
            btnWholesale.classList.remove('text-gray-500');
            btnRetail.classList.remove('bg-white', 'shadow-sm', 'text-brand-600');
            btnRetail.classList.add('text-gray-500');
        }
        this.renderCart();
    },

    removeFromCart(index) {
        state.cart.splice(index, 1);
        this.renderCart();
    },

    updateQty(index, delta) {
        const item = state.cart[index];
        const newQty = item.qty + delta;
        if (newQty > 0 && newQty <= item.maxStock) {
            item.qty = newQty;
            this.renderCart();
        }
    },

    renderCart() {
        const container = document.getElementById('cart-items');

        if (state.cart.length === 0) {
            container.innerHTML = `
                <div class="text-center text-gray-400 mt-10">
                    <i class="fas fa-shopping-cart text-3xl mb-2"></i>
                    <p>Cart is empty</p>
                </div>`;
            document.getElementById('cart-subtotal').textContent = 'LKR 0.00';
            document.getElementById('cart-discount-display').textContent = '- LKR 0.00';
            document.getElementById('cart-total').textContent = 'LKR 0.00';
            document.getElementById('btn-checkout').disabled = true;
            return;
        }

        let subtotal = 0;

        container.innerHTML = state.cart.map((item, index) => {
            const price = state.pricingMode === 'retail' ? item.retailPrice : item.wholesalePrice;
            const itemTotal = price * item.qty;
            subtotal += itemTotal;

            return `
                <div class="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-lg shadow-sm">
                    <div class="flex-1">
                        <h4 class="text-sm font-bold text-gray-800 truncate" title="${item.name}">${item.name}</h4>
                        <div class="text-xs text-gray-500">LKR ${price.toLocaleString()} x ${item.qty}</div>
                    </div>
                    <div class="flex items-center gap-2">
                        <button onclick="App.updateQty(${index}, -1)" class="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-xs text-gray-600">-</button>
                        <span class="text-sm font-bold w-4 text-center">${item.qty}</span>
                        <button onclick="App.updateQty(${index}, 1)" class="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-xs text-gray-600">+</button>
                    </div>
                    <div class="ml-3 text-right">
                        <div class="text-sm font-bold text-brand-600">LKR ${itemTotal.toLocaleString()}</div>
                        <button onclick="App.removeFromCart(${index})" class="text-xs text-red-400 hover:text-red-600 mt-1">Remove</button>
                    </div>
                </div>
            `;
        }).join('');

        const discountInput = document.getElementById('cart-discount').value.trim();
        let discount = 0;

        if (discountInput.endsWith('%')) {
            const percentage = parseFloat(discountInput.replace('%', ''));
            if (!isNaN(percentage)) {
                discount = subtotal * (percentage / 100);
            }
        } else {
            discount = parseFloat(discountInput) || 0;
        }

        const total = Math.max(0, subtotal - discount);

        document.getElementById('cart-subtotal').textContent = `LKR ${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById('cart-discount-display').textContent = `- LKR ${discount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById('cart-total').textContent = `LKR ${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById('btn-checkout').disabled = false;
    },

    async checkout() {
        if (state.cart.length === 0) return;

        const subtotal = state.cart.reduce((sum, item) => {
            const price = state.pricingMode === 'retail' ? item.retailPrice : item.wholesalePrice;
            return sum + (price * item.qty);
        }, 0);

        const discountInput = document.getElementById('cart-discount').value.trim();
        let discount = 0;

        if (discountInput.endsWith('%')) {
            const percentage = parseFloat(discountInput.replace('%', ''));
            if (!isNaN(percentage)) {
                discount = subtotal * (percentage / 100);
            }
        } else {
            discount = parseFloat(discountInput) || 0;
        }

        const total = Math.max(0, subtotal - discount);

        const sale = {
            date: new Date().toISOString(),
            totalAmount: total,
            discount: discount,
            paymentType: 'cash', // Default for now
            items: state.cart.map(item => ({
                productId: item.productId,
                name: item.name,
                qty: item.qty,
                price: state.pricingMode === 'retail' ? item.retailPrice : item.wholesalePrice
            }))
        };

        // Database Transaction
        try {
            const saleId = await db.transaction('rw', db.sales, db.products, async () => {
                const id = await db.sales.add(sale);

                // Update Stock
                for (const item of state.cart) {
                    const product = await db.products.get(item.productId);
                    if (product) {
                        await db.products.update(item.productId, {
                            stockQuantity: product.stockQuantity - item.qty
                        });
                    }
                }
                return id;
            });

            // Generate Receipt
            this.printReceipt(sale, saleId);

            // Reset
            state.cart = [];
            document.getElementById('cart-discount').value = '';
            this.renderCart();
            this.renderPOS(); // Refresh stock display
            this.updateDashboard(); // Background update

        } catch (err) {
            console.error("Transaction failed", err);
            alert("Transaction failed: " + err.message);
        }
    },

    printReceipt(sale, saleId) {
        const receiptArea = document.getElementById('receipt-print-area');
        const date = new Date(sale.date).toLocaleString();

        receiptArea.innerHTML = `
            <div class="text-center font-mono">
                <h2 class="text-xl font-bold">POS Mini Store</h2>
                <p class="text-sm">No. 123, Main Street, Colombo</p>
                <p class="text-sm">Tel: 011-2345678</p>
                <hr class="border-dashed border-gray-400 my-2">
                <div class="flex justify-between text-sm">
                    <span>Date: ${date}</span>
                    <span>No: #${saleId}</span>
                </div>
                <hr class="border-dashed border-gray-400 my-2">
                <table class="w-full text-left text-sm">
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th class="text-right">Qty</th>
                            <th class="text-right">Price</th>
                            <th class="text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sale.items.map(item => `
                            <tr>
                                <td>${item.name}</td>
                                <td class="text-right">${item.qty}</td>
                                <td class="text-right">${item.price.toFixed(2)}</td>
                                <td class="text-right">${(item.price * item.qty).toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                <hr class="border-dashed border-gray-400 my-2">
                <div class="flex justify-between font-bold text-sm">
                    <span>Subtotal</span>
                    <span>${(sale.totalAmount + sale.discount).toFixed(2)}</span>
                </div>
                <div class="flex justify-between text-sm">
                    <span>Discount</span>
                    <span>-${sale.discount.toFixed(2)}</span>
                </div>
                <div class="flex justify-between font-bold text-lg mt-1">
                    <span>TOTAL</span>
                    <span>${sale.totalAmount.toFixed(2)}</span>
                </div>
                <hr class="border-dashed border-gray-400 my-4">
                <p class="text-sm">Thank You! Come Again.</p>
            </div>
        `;

        // Trigger Print
        // We delay slightly to ensure DOM update
        setTimeout(() => {
            window.print();
        }, 500);
    },

    // --- Inventory ---
    async renderInventory() {
        const products = await db.products.toArray();
        const tbody = document.getElementById('inventory-table');
        tbody.innerHTML = products.map(p => `
            <tr class="hover:bg-gray-50 border-b border-gray-100">
                <td class="px-6 py-4 text-sm font-medium text-gray-900">${p.code}</td>
                <td class="px-6 py-4 text-sm text-gray-600">${p.name}</td>
                <td class="px-6 py-4 text-sm text-gray-500">${p.category}</td>
                <td class="px-6 py-4 text-sm text-gray-500">${p.type}</td>
                <td class="px-6 py-4 text-sm text-right font-mono">${p.costPrice.toFixed(2)}</td>
                <td class="px-6 py-4 text-sm text-right font-mono text-green-600">${p.retailPrice.toFixed(2)}</td>
                <td class="px-6 py-4 text-sm text-right font-mono text-blue-600">${p.wholesalePrice.toFixed(2)}</td>
                <td class="px-6 py-4 text-center">
                    <span class="px-2 py-1 text-xs font-bold rounded-full ${p.stockQuantity < 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}">
                        ${p.stockQuantity}
                    </span>
                </td>
                <td class="px-6 py-4 text-center">
                    <button onclick="App.deleteProduct(${p.id})" class="text-red-500 hover:text-red-700 text-sm"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    },

    async handleAddProduct(e) {
        e.preventDefault();
        const formData = new FormData(e.target);

        const product = {
            name: formData.get('name'),
            code: formData.get('code'),
            category: formData.get('category'),
            type: formData.get('type'),
            costPrice: parseFloat(formData.get('costPrice')),
            retailPrice: parseFloat(formData.get('retailPrice')),
            wholesalePrice: parseFloat(formData.get('wholesalePrice')),
            stockQuantity: parseInt(formData.get('stockQuantity'))
        };

        await db.products.add(product);
        closeModal('add-product-modal');
        e.target.reset();
        this.renderInventory(); // Refresh table
        alert("Product Added!");
    },

    async deleteProduct(id) {
        if (confirm("Are you sure you want to delete this product?")) {
            await db.products.delete(id);
            this.renderInventory();
        }
    },

    // --- Vendors ---
    async renderVendors() {
        const vendors = await db.vendors.toArray();
        const tbody = document.getElementById('vendor-table');
        tbody.innerHTML = vendors.map(v => `
            <tr class="hover:bg-gray-50 border-b border-gray-100">
                <td class="px-6 py-4 text-sm font-medium text-gray-900">${v.name}</td>
                <td class="px-6 py-4 text-sm text-gray-600">${v.company}</td>
                <td class="px-6 py-4 text-sm text-gray-500">${v.contact}</td>
                <td class="px-6 py-4 text-center">
                    <button onclick="App.deleteVendor(${v.id})" class="text-red-500 hover:text-red-700 text-sm"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    },

    async handleAddVendor(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const vendor = {
            name: formData.get('name'),
            company: formData.get('company'),
            contact: formData.get('contact')
        };
        await db.vendors.add(vendor);
        closeModal('add-vendor-modal');
        e.target.reset();
        this.renderVendors();
    },

    async deleteVendor(id) {
        if (confirm("Are you sure?")) {
            await db.vendors.delete(id);
            this.renderVendors();
        }
    },

    // --- Reports ---
    async renderReports() {
        const sales = await db.sales.toArray();

        // Group by Date for Chart (Last 7 days)
        const last7Days = {};
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            last7Days[d.toLocaleDateString()] = 0;
        }

        sales.forEach(s => {
            const dateStr = new Date(s.date).toLocaleDateString();
            if (last7Days[dateStr] !== undefined) {
                last7Days[dateStr] += s.totalAmount;
            }
        });

        const ctx = document.getElementById('salesChart').getContext('2d');

        if (state.salesChart) {
            state.salesChart.destroy();
        }

        state.salesChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(last7Days),
                datasets: [{
                    label: 'Daily Sales (LKR)',
                    data: Object.values(last7Days),
                    backgroundColor: '#0d9488', // brand-600
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
};

// Global Helpers for HTML attributes
window.openModal = (id) => {
    document.getElementById(id).classList.remove('hidden');
    document.getElementById(id).classList.add('flex');
};

window.closeModal = (id) => {
    document.getElementById(id).classList.add('hidden');
    document.getElementById(id).classList.remove('flex');
};

window.App = App; // Expose for debugging

// Start App
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
