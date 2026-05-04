// ─────────────────────────────────────────────────────────────────────────────
//  Auth Utilities
// ─────────────────────────────────────────────────────────────────────────────
function saveUser(user) { localStorage.setItem('user', JSON.stringify(user)); }
function getUser() { const s = localStorage.getItem('user'); return s ? JSON.parse(s) : null; }
function logout() { localStorage.removeItem('user'); window.location.href = '/index.html'; }

function checkAuth() {
    const user = getUser();
    const path = window.location.pathname

    if (!user) {
        if (path.endsWith('admin.html')) window.location.href = '/login.html';

        const authBtnContainer = document.getElementById('authBtnContainer');
        if (authBtnContainer) {
            authBtnContainer.innerHTML = `<button class="btn btn-success" onclick="window.location.href='/login.html'" style="padding:0.5rem 1rem;">Login</button>`;
        }
        const ordersSection = document.getElementById('ordersSection');
        if (ordersSection) ordersSection.style.display = 'none';
    } else {
        const el = document.getElementById('userName');
        if (el) el.innerText = "Hello, " + user.fullName;

        const authBtnContainer = document.getElementById('authBtnContainer');
        if (authBtnContainer) {
            authBtnContainer.innerHTML = `<button class="btn btn-danger" onclick="logout()" style="padding:0.5rem 1rem;">Logout</button>`;
        }

        const ordersSection = document.getElementById('ordersSection');
        if (ordersSection) ordersSection.style.display = 'block';

        if (window.location.pathname.endsWith('login.html'))
            window.location.href = isAdmin() ? '/admin.html' : '/index.html';
    }
}
function isAdmin() { const u = getUser(); return u && u.role === 'ADMIN'; }

// ─────────────────────────────────────────────────────────────────────────────
//  Authentication
// ─────────────────────────────────────────────────────────────────────────────
async function handleLogin(e) {
    e.preventDefault();
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;

    const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: phone, password })
    });
    const data = await res.json();
    if (data.success) {
        saveUser(data.data);
        window.location.href = isAdmin() ? '/admin.html' : '/index.html';
    } else {
        alert(data.message);
    }
}

async function handleRegister(e) {
    e.preventDefault();

    const fullName = document.getElementById('regFullName').value;
    const phone = document.getElementById('regPhone').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;

    if (password !== confirmPassword) {
        alert("Passwords do not match. Please try again!");
        return;
    }

    const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            fullName: fullName,
            phoneNumber: phone,
            password: password
        })
    });

    const data = await res.json();

    if (data.success) {
        alert("Registration successful! Please login.");
        window.location.href = '/login.html';
    } else {
        alert(data.message);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
//  Cart State
//  cart[id] = { id, name, price, qty, stock }
// ─────────────────────────────────────────────────────────────────────────────
let cart = {};

// ─── Confirm dialog state ─────────────────────────────────────────────────────
let _confirmCallback = null;

function showConfirm(message, onYes) {
    document.getElementById('confirmMessage').textContent = message;
    document.getElementById('confirmDialog').classList.add('active');
    _confirmCallback = onYes;
}
function confirmYes() {
    document.getElementById('confirmDialog').classList.remove('active');
    if (_confirmCallback) { _confirmCallback(); _confirmCallback = null; }
}
function confirmNo() {
    document.getElementById('confirmDialog').classList.remove('active');
    _confirmCallback = null;
}

// ─────────────────────────────────────────────────────────────────────────────
//  Cart dropdown (hover preview)
// ─────────────────────────────────────────────────────────────────────────────
function updateCartDropdown() {
    const dropdown = document.getElementById('cartDropdown');
    if (!dropdown) return;

    const items = Object.values(cart);
    const totalItems = items.reduce((s, i) => s + i.qty, 0);

    // update badge on button
    const btn = document.getElementById('cartBtn');
    if (btn) btn.textContent = `My Cart (${totalItems})`;

    dropdown.innerHTML = '';

    if (items.length === 0) {
        dropdown.innerHTML = '<div class="cart-dropdown-empty">Your cart is empty</div>';
        return;
    }

    // show max 3 items
    const preview = items.slice(0, 3);
    preview.forEach(item => {
        const row = document.createElement('div');
        row.className = 'cart-dropdown-item';
        row.innerHTML = `
            <span class="item-name" title="${item.name}">${item.qty > 1 ? `${item.qty}× ` : ''}${item.name}</span>
            <span class="item-price">$${(item.price * item.qty).toFixed(2)}</span>
        `;
        dropdown.appendChild(row);
    });

    // "and N more..." line
    if (items.length > 3) {
        const more = document.createElement('div');
        more.className = 'cart-dropdown-more';
        more.textContent = `and ${items.length - 3} more product${items.length - 3 > 1 ? 's' : ''}...`;
        dropdown.appendChild(more);
    }

    // footer: total + open button
    const total = Object.values(cart).reduce((s, i) => s + i.price * i.qty, 0);
    const footer = document.createElement('div');
    footer.className = 'cart-dropdown-footer';
    footer.innerHTML = `
        <span style="color:var(--text-muted)">Total</span>
        <span style="color:var(--success);font-weight:600">$${total.toFixed(2)}</span>
    `;
    dropdown.appendChild(footer);
}

// ─────────────────────────────────────────────────────────────────────────────
//  Cart overlay (click → full panel)
// ─────────────────────────────────────────────────────────────────────────────
function openCartOverlay() {
    renderCartOverlay();
    document.getElementById('cartOverlay').classList.add('active');
}
function closeCartOverlay() {
    document.getElementById('cartOverlay').classList.remove('active');
}

function renderCartOverlay() {
    const body = document.getElementById('cartOverlayBody');
    const footer = document.getElementById('cartOverlayFooter');
    if (!body) return;

    body.innerHTML = '';
    const items = Object.values(cart);

    if (items.length === 0) {
        body.innerHTML = '<div style="text-align:center;padding:2rem;color:var(--text-muted)">Your cart is empty</div>';
        footer.innerHTML = `
            <span style="font-weight:600;font-size:1.1rem">Total: <span style="color:var(--success)">$0.00</span></span>
            <button class="btn btn-ghost" onclick="closeCartOverlay()">Close</button>
        `;
        return;
    }

    items.forEach(item => {
        const row = document.createElement('div');
        row.className = 'cart-row';
        row.dataset.id = item.id;
        row.innerHTML = `
            <span class="cart-row-name">${item.name}</span>
            <span class="cart-row-price">$${item.price.toFixed(2)}</span>
            <div class="qty-control">
                <button class="qty-btn" id="cminus_${item.id}" onclick="cartChangeQty(${item.id}, -1)">−</button>
                <input  class="qty-input" type="number" id="cqty_${item.id}"
                        value="${item.qty}" min="1" max="${item.stock}"
                        oninput="preventInvalidQtyInput(event)"
                        onkeydown="cartQtyKeydown(event, ${item.id}, ${item.stock})"
                        onblur="cartQtyBlur(${item.id}, ${item.stock})"/>
                <button class="qty-btn" id="cplus_${item.id}" onclick="cartChangeQty(${item.id}, 1)">+</button>
            </div>
            <span class="cart-row-total" id="ctotal_${item.id}">$${(item.price * item.qty).toFixed(2)}</span>
            <button class="btn btn-danger" style="padding:0.3rem 0.6rem;font-size:0.8rem"
                    onclick="cartRemoveItem(${item.id})">✕</button>
        `;
        body.appendChild(row);
        // set button states after render
        syncCartRowButtons(item.id);
    });

    const total = items.reduce((s, i) => s + i.price * i.qty, 0);
    footer.innerHTML = `
        <span style="font-weight:600;font-size:1.1rem">Total: <span style="color:var(--success)">$${total.toFixed(2)}</span></span>
        <div style="display:flex;gap:0.75rem">
            <button class="btn btn-ghost" onclick="closeCartOverlay()">Continue shopping</button>
            <button class="btn btn-success" onclick="checkout()">Checkout</button>
        </div>
    `;
}

function syncCartRowButtons(id) {
    const item = cart[id];
    if (!item) return;
    const minusBtn = document.getElementById(`cminus_${id}`);
    const plusBtn = document.getElementById(`cplus_${id}`);
    if (minusBtn) minusBtn.disabled = item.qty <= 1;
    if (plusBtn) plusBtn.disabled = item.qty >= item.stock;
}

// +/- buttons inside cart overlay
function cartChangeQty(id, delta) {
    if (!cart[id]) return;
    const newQty = cart[id].qty + delta;

    if (newQty <= 0) {
        // ask to remove
        showConfirm(`Remove "${cart[id].name}" from your cart?`, () => {
            delete cart[id];
            updateCartDropdown();
            renderCartOverlay();
        });
        return;
    }
    if (newQty > cart[id].stock) return; // hard cap

    cart[id].qty = newQty;
    const input = document.getElementById(`cqty_${id}`);
    if (input) input.value = newQty;
    const totalEl = document.getElementById(`ctotal_${id}`);
    if (totalEl) totalEl.textContent = `$${(cart[id].price * newQty).toFixed(2)}`;
    syncCartRowButtons(id);
    updateCartDropdown();
    rerenderFooterTotal();
}

// typing in qty input — only apply on Enter
function cartQtyKeydown(e, id, stock) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    applyCartQtyInput(id, stock, e.target);
}

// apply on blur too (leave field)
function cartQtyBlur(id, stock) {
    const input = document.getElementById(`cqty_${id}`);
    if (input) applyCartQtyInput(id, stock, input);
}

function applyCartQtyInput(id, stock, input) {
    let val = parseInt(input.value);
    if (isNaN(val) || val < 1) {
        // invalid or 0: revert
        input.value = cart[id] ? cart[id].qty : 1;
        return;
    }
    if (val > stock) {
        // cap silently at stock
        val = stock;
        input.value = val;
    }
    if (!cart[id]) return;
    cart[id].qty = val;
    const totalEl = document.getElementById(`ctotal_${id}`);
    if (totalEl) totalEl.textContent = `$${(cart[id].price * val).toFixed(2)}`;
    syncCartRowButtons(id);
    updateCartDropdown();
    rerenderFooterTotal();
}

function preventInvalidQtyInput(e, stock) {
    let val = e.target.value;

    val = val.replace(/[^0-9]/g, '');

    val = val.replace(/^0+/, '');

    if (val === '') val = 1;
    if (val > stock) val = stock;
    e.target.value = val;
}

function cartRemoveItem(id) {
    if (!cart[id]) return;
    showConfirm(`Remove "${cart[id].name}" from your cart?`, () => {
        delete cart[id];
        updateCartDropdown();
        renderCartOverlay();
    });
}

function rerenderFooterTotal() {
    const footer = document.getElementById('cartOverlayFooter');
    if (!footer) return;
    const total = Object.values(cart).reduce((s, i) => s + i.price * i.qty, 0);
    const totalSpan = footer.querySelector('span[style*="color:var(--success)"]');
    if (totalSpan) totalSpan.textContent = `$${total.toFixed(2)}`;
}

// ─────────────────────────────────────────────────────────────────────────────
//  Load products
// ─────────────────────────────────────────────────────────────────────────────

// emoji placeholder per brand
function brandEmoji(brand) {
    const b = (brand || '').toLowerCase();
    if (b.includes('apple')) return '🍎';
    if (b.includes('samsung')) return '🌀';
    if (b.includes('xiaomi')) return '⚡';
    if (b.includes('oppo')) return '🔵';
    if (b.includes('vivo')) return '🟣';
    return '📱';
}

async function loadProducts(searchQuery = '') {
    const res = await fetch('/api/products');
    const data = await res.json();
    const grid = document.getElementById('productGrid');
    if (!grid) return;
    grid.innerHTML = '';

    const keyword = searchQuery.toLowerCase().trim();
    const filtered = data.data.filter(p => {
        const n = p.name.toLowerCase();
        const b = (p.brand || '').toLowerCase();
        return n.includes(keyword) || b.includes(keyword);
    });

    if (filtered.length === 0) {
        grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--text-muted)">
            No products found for "${searchQuery}"</p>`;
        return;
    }

    filtered.forEach(p => {
        const imageHtml = p.imageUrl
            ? `<img src="${p.imageUrl}" alt="${p.name}" style="width: 100%; height: 160px; object-fit: contain; background: #fff; border-bottom: 1px solid #eee;">`
            : `<div class="product-img-placeholder">${brandEmoji(p.brand)}</div>`;

        const card = document.createElement('div');
        card.className = 'product-card animate-fade-in';
        card.innerHTML = `
            ${imageHtml} <div class="product-body">
                <div class="product-brand">${p.brand || 'Generic'}</div>
                <div class="product-name">${p.name}</div>
                <div class="product-price">$${p.price.toFixed(2)}</div>
                <div class="product-stock">In stock: ${p.stockQuantity}</div>
            </div>
            <div class="product-footer">
                <div class="qty-control" id="pqty_wrap_${p.id}">
                    <button class="qty-btn" id="pminus_${p.id}"
                            onclick="productChangeQty(${p.id}, -1, ${p.stockQuantity})"
                            disabled>−</button>
                    <input  class="qty-input" type="number"
                            id="pqty_${p.id}" value="1" min="1" max="${p.stockQuantity}"
                            oninput="preventInvalidQtyInput(event,${p.stockQuantity})"
                            onkeydown="productQtyKeydown(event, ${p.id}, ${p.stockQuantity})"/>
                    <button class="qty-btn" id="pplus_${p.id}"
                            onclick="productChangeQty(${p.id}, 1, ${p.stockQuantity})"
                            ${p.stockQuantity <= 1 ? 'disabled' : ''}>+</button>
                </div>
                <button class="btn" style="padding:0.5rem 1rem;font-size:0.9rem"
                        onclick="addToCartFromCard(${p.id}, '${p.name.replace(/'/g, "\\'")}', ${p.price}, ${p.stockQuantity})"
                        ${p.stockQuantity === 0 ? 'disabled' : ''}>
                    ${p.stockQuantity === 0 ? 'Out of stock' : 'Add to cart'}
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// +/- on product card
function productChangeQty(id, delta, stock) {
    const input = document.getElementById(`pqty_${id}`);
    if (!input) return;
    let val = parseInt(input.value) + delta;
    val = Math.max(1, Math.min(stock, val));
    input.value = val;
    document.getElementById(`pminus_${id}`).disabled = val <= 1;
    document.getElementById(`pplus_${id}`).disabled = val >= stock;
}

// typing on product card — only validate on Enter (don't cap automatically)
function productQtyKeydown(e, id, stock) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const input = document.getElementById(`pqty_${id}`);
    let val = parseInt(input.value);
    if (isNaN(val) || val < 1) { input.value = 1; val = 1; }
    if (val > stock) { input.value = stock; val = stock; }
    document.getElementById(`pminus_${id}`).disabled = val <= 1;
    document.getElementById(`pplus_${id}`).disabled = val >= stock;
}

function addToCartFromCard(id, name, price, stock) {
    if (!getUser()) {
        if (confirm("Login to continue shopping!")) {
            window.location.href = '/login.html';
        }
        return;
    }

    const input = document.getElementById(`pqty_${id}`);
    const qty = input ? Math.max(1, Math.min(parseInt(input.value) || 1, stock)) : 1;

    if (!cart[id]) {
        cart[id] = { id, name, price, qty: 0, stock };
    }
    const newQty = cart[id].qty + qty;
    if (newQty > stock) {
        alert(`Only ${stock} in stock (you already have ${cart[id].qty} in cart).`);
        return;
    }
    cart[id].qty = newQty;

    updateCartDropdown();
    // reset card qty to 1
    if (input) {
        input.value = 1;
        document.getElementById(`pminus_${id}`).disabled = true;
        document.getElementById(`pplus_${id}`).disabled = stock <= 1;
    }
}

// legacy single-add (kept for compatibility)
function addToCart(id, name, price, stock) {
    addToCartFromCard(id, name, price, stock);
}

// ─────────────────────────────────────────────────────────────────────────────
//  Search
// ─────────────────────────────────────────────────────────────────────────────
function executeSearch() {
    const keyword = document.getElementById('searchInput').value;
    if (keyword === '') return;
    loadProducts(keyword);
}

// ─────────────────────────────────────────────────────────────────────────────
//  Checkout
// ─────────────────────────────────────────────────────────────────────────────
async function checkout() {
    const items = Object.values(cart).map(v => ({
        productId: v.id, quantity: v.qty, unitPrice: v.price
    }));
    if (items.length === 0) return alert('Cart is empty!');

    const total = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
    const res = await fetch('/api/invoices/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: getUser().id, totalPrice: total, items })
    });
    const data = await res.json();
    if (data.success) {
        alert(data.message);
        cart = {};
        updateCartDropdown();
        closeCartOverlay();
        loadProducts();
        loadUserOrders();
    } else {
        alert(data.message);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
//  User Orders
// ─────────────────────────────────────────────────────────────────────────────
async function loadUserOrders() {
    const user = getUser();
    if (!user || isAdmin()) return;
    const res = await fetch('/api/invoices/user/' + user.id);
    const data = await res.json();
    const tbody = document.getElementById('ordersBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    data.data.forEach(inv => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${inv.id}</td>
            <td>${new Date(inv.purchaseDate).toLocaleString()}</td>
            <td>$${inv.totalPrice.toFixed(2)}</td>
            <td><button class="btn btn-info" style="padding:0.3rem 0.6rem"
                onclick="viewInvoiceDetails(${inv.id},${inv.paid || false},${inv.checkedOut})">Details</button></td> 
            <td>
                <span style="padding:0.2rem 0.5rem;border-radius:4px;font-size:0.8rem;
                      background:${inv.checkedOut ? 'var(--success)' : 'orange'}">
                    ${inv.checkedOut ? 'Approved' : 'Pending'}
                </span>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ─────────────────────────────────────────────────────────────────────────────
//  Admin Methods (unchanged)
// ─────────────────────────────────────────────────────────────────────────────
async function loadAdminProducts() {
    const res = await fetch('/api/products');
    const data = await res.json();
    const tbody = document.getElementById('adminProductsBody');
    products = data.data;
    if (!tbody) return;
    tbody.innerHTML = '';
    data.data.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.id}</td><td>${p.name}</td><td>${p.brand}</td>
            <td>$${p.price.toFixed(2)}</td><td>${p.stockQuantity}</td>
            <td style="text-align: center;">
            <button class="btn btn-primary" style="padding:0.3rem 0.6rem"
            onclick="openEditModal(${p.id})">Update</button>
            <button class="btn btn-danger" style="padding:0.3rem 0.6rem"
            onclick="deleteProduct(${p.id})">Delete</button></td>
        `;
        tbody.appendChild(tr);
    });
}

let products = [];
let currentEditId = null;
function openEditModal(id) {
    currentEditId = id;

    const p = products.find(p => p.id === id);

    document.getElementById("editName").value = p.name;
    document.getElementById("editBrand").value = p.brand;
    document.getElementById("editPrice").value = p.price;
    document.getElementById("editStock").value = p.stockQuantity;

    document.getElementById("editModal").classList.remove("hidden");
}
function closeModal() {
    document.getElementById("editModal").classList.add("hidden");
}
function handleUpdateProduct(e) {
    e.preventDefault();

    // Dùng FormData thay vì JSON
    const formData = new FormData();
    formData.append('name', document.getElementById("editName").value);
    formData.append('brand', document.getElementById("editBrand").value);
    formData.append('price', parseFloat(document.getElementById("editPrice").value));
    formData.append('stockQuantity', parseInt(document.getElementById("editStock").value));

    // Lấy file ảnh mới (nếu Admin có chọn)
    const fileInput = document.getElementById("editImage");
    if (fileInput.files.length > 0) {
        formData.append('file', fileInput.files[0]);
    }

    fetch(`/api/products/${currentEditId}`, {
        method: "PUT",
        body: formData // Tuyệt đối không thêm headers Content-Type
    })
        .then(res => res.json()) // Phải parse json để đọc cái ResponseDTO trả về
        .then(data => {
            if (data.success) {
                alert("Updated successfully!");
                closeModal();
                loadAdminProducts();

                document.getElementById("editImage").value = "";
            } else {
                alert("Update failed: " + data.message);
            }
        });
}

async function handleProductAdd(e) {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', document.getElementById('pName').value);
    formData.append('brand', document.getElementById('pBrand').value);
    formData.append('price', document.getElementById('pPrice').value);
    formData.append('stockQuantity', document.getElementById('pStock').value);

    const fileInput = document.getElementById('pImage');
    if (fileInput.files.length > 0) {
        formData.append('file', fileInput.files[0]);
    }

    await fetch('/api/products', {
        method: 'POST',
        body: formData
    });

    document.getElementById('addProductForm').classList.add('hidden');
    e.target.reset();
    loadAdminProducts();
}

async function deleteProduct(id) {
    if (confirm('Are you sure?')) {
        await fetch('/api/products/' + id, { method: 'DELETE' });
        loadAdminProducts();
    }
}

async function loadAdminInvoices() {
    const res = await fetch('/api/invoices');
    const data = await res.json();
    const tbody = document.getElementById('adminInvoicesBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    data.data.forEach(inv => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${inv.id}</td><td>${inv.userId}</td><td>$${inv.totalPrice.toFixed(2)}</td>
            <td>${inv.checkedOut ? '<span style="color:var(--success)">Approved</span>'
                : '<span style="color:orange">Pending</span>'}</td>
            <td><button class="btn btn-info" style="padding:0.3rem 0.6rem"
                onclick="viewInvoiceDetails(${inv.id},${inv.paid || false},${inv.checkedOut})">Details</button></td> 
            <td style="text-align: center;">${!inv.checkedOut
                ? `<button class="btn btn-success" style="padding:0.3rem 0.6rem"
                           onclick="approveInvoice(${inv.id})">Approve</button>
                    <button class="btn btn-danger" style="padding:0.3rem 0.6rem"
                           onclick="declineInvoice(${inv.id})">Decline</button>` : 'None'}</td>
            
        `;
        tbody.appendChild(tr);
    });

}
async function viewInvoiceDetails(id,paid,checkout) {
    const res = await fetch(`/api/invoices/${id}/details`);
    const data = await res.json();
    const items = data.data || [];

    const detailsEl = document.getElementById('invoiceDetailsBody');
    if (!detailsEl) return;
    detailsEl.innerHTML = '';

    // BIẾN TÍNH TỔNG TIỀN
    let totalPrice = 0;

    items.forEach((i) => {
        // Cộng dồn tổng tiền: số lượng * đơn giá
        totalPrice += i.quantity * i.unitPrice;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${i.productId}</td>
            <td>${i.productName}</td>
            <td>${i.quantity}</td>
            <td>$${i.unitPrice.toFixed(2)}</td>
            <td>$${(i.quantity * i.unitPrice).toFixed(2)}</td>
        `;
        detailsEl.appendChild(tr);
    });

    // SAU KHI TÍNH XONG TỔNG TIỀN, GỌI HÀM LẤY QR
    if (totalPrice > 0 && !paid && checkout) {
        showQrCode(id, totalPrice);
    }else if(paid){
        const paidElement= document.getElementById('dathanhtoan'); // Đảm bảo bạn có thẻ <img id="qrImage">
        if (paidElement) {
            paidElement.innerHTML = `<style="color: var(--success);">Payment sucess`; //  e thay văn bản thành đã thanh toán
            console.log("Đã thanh toán đơn hàng: " + id);
        }
    }

    document.getElementById('invoiceDetailsModal').classList.remove('hidden');
}
// Hàm hỗ trợ hiển thị mã QR
async function showQrCode(orderId, total) {
    try {
        // Gọi API Backend đã sửa ở Bước 1
        const response = await fetch(`/api/payment/get-qr-link/${orderId}/${total}`);
        const qrUrl = await response.text();

        // Hiển thị ảnh QR vào một thẻ img có sẵn trên giao diện
        const qrImgElement = document.getElementById('qrImage'); // Đảm bảo bạn có thẻ <img id="qrImage">
        if (qrImgElement) {
            qrImgElement.src = qrUrl;
            console.log("Mã QR đã được tải cho đơn hàng: " + orderId);
        }
    } catch (error) {
        console.error("Lỗi khi lấy mã QR:", error);
    }
}

async function closeInvoiceModal() {
    document.getElementById('invoiceDetailsModal').classList.add('hidden');
}
async function approveInvoice(id) {
    await fetch(`/api/invoices/${id}/approve`, { method: 'PUT' });
    loadAdminInvoices();
}

async function declineInvoice(id) {
    if (!confirm('Are you sure you want to decline this invoice?')) return;

    const res = await fetch(`/api/invoices/${id}/decline`, { method: 'DELETE' });

    if (res.ok) {
        alert("Invoice declined and stock restored!");
        loadAdminInvoices();
    } else {
        alert("Failed to decline invoice.");
    }
}

async function loadAdminUsers() {
    const res = await fetch('/api/users');
    const data = await res.json();
    const tbody = document.getElementById('adminUsersBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    data.data.forEach(u => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${u.id}</td><td>${u.phoneNumber}</td><td>${u.fullName}</td><td>${u.role}</td>
            <td><button class="btn btn-danger" style="padding:0.3rem 0.6rem"
                onclick="deleteUser(${u.id})">Delete</button></td>
        `;
        tbody.appendChild(tr);
    });
}

async function deleteUser(id) {
    if (confirm('Delete user?')) {
        await fetch('/api/users/' + id, { method: 'DELETE' });
        loadAdminUsers();
    }
}