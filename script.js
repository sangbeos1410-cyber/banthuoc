// --- Dữ liệu khởi tạo ---
if (!localStorage.getItem('pharmacy-users')) {
    const defaultUsers = [
        { username: "admin", password: "admin123", role: "admin", email: "admin@example.com" },
        { username: "staff", password: "staff123", role: "staff", staffCode: "NV001", phone: "0123456789", email: "staff@example.com" },
        { username: "khach", password: "123", role: "customer", email: "khach@example.com" }
    ];
    localStorage.setItem('pharmacy-users', JSON.stringify(defaultUsers));
}
if (!localStorage.getItem('staff-codes')) {
    localStorage.setItem('staff-codes', JSON.stringify(["NV002", "NV003"]));
}
if (!localStorage.getItem('pharmacy-products')) {
    const sampleProducts = [
        { name: "Paracetamol 500mg", price: 25000, qty: 38, desc: "Thuốc giảm đau, hạ sốt phổ biến.", img: "https://via.placeholder.com/240x120?text=Paracetamol" },
        { name: "Vitamin C 500mg", price: 32000, qty: 30, desc: "Tăng sức đề kháng.", img: "https://via.placeholder.com/240x120?text=Vitamin+C" },
        { name: "Decolgen", price: 42000, qty: 40, desc: "Điều trị cảm cúm, sổ mũi.", img: "https://via.placeholder.com/240x120?text=Decolgen" }
    ];
    localStorage.setItem('pharmacy-products', JSON.stringify(sampleProducts));
}
if (!localStorage.getItem('invoices')) {
    localStorage.setItem('invoices', JSON.stringify([]));
}
// Warehouse stock storage (real stock)
if (!localStorage.getItem('warehouse-stock')) {
    const initialStock = [
        { name: "Paracetamol 500mg", qty: 50 },
        { name: "Vitamin C 500mg", qty: 30 },
        { name: "Decolgen", qty: 40 }
    ];
    localStorage.setItem('warehouse-stock', JSON.stringify(initialStock));
}
// Warehouse receipts storage
if (!localStorage.getItem('warehouse-receipts')) {
    localStorage.setItem('warehouse-receipts', JSON.stringify([]));
}

// --- Helpers for storage ---
function getUsers() { return JSON.parse(localStorage.getItem('pharmacy-users') || '[]'); }
function setUsers(u) { localStorage.setItem('pharmacy-users', JSON.stringify(u)); }
function getValidStaffCodes() { return JSON.parse(localStorage.getItem('staff-codes') || '[]'); }
function setValidStaffCodes(arr) { localStorage.setItem('staff-codes', JSON.stringify(arr)); }
function getProductsList() { return JSON.parse(localStorage.getItem('pharmacy-products') || '[]'); }
function setProductsList(p) { localStorage.setItem('pharmacy-products', JSON.stringify(p)); }
function getInvoices() { return JSON.parse(localStorage.getItem('invoices') || '[]'); }
function setInvoices(inv) { localStorage.setItem('invoices', JSON.stringify(inv)); }

function getWarehouseStock() { return JSON.parse(localStorage.getItem('warehouse-stock') || '[]'); }
function setWarehouseStock(arr) { localStorage.setItem('warehouse-stock', JSON.stringify(arr)); }

function getWarehouseReceipts() { return JSON.parse(localStorage.getItem('warehouse-receipts') || '[]'); }
function setWarehouseReceipts(arr) { localStorage.setItem('warehouse-receipts', JSON.stringify(arr)); }

function getCurrentUser() { return localStorage.getItem('pharmacy-current-user'); }
function setCurrentUser(u) { localStorage.setItem('pharmacy-current-user', u); }
function clearCurrentUser() { localStorage.removeItem('pharmacy-current-user'); }

// --- Utility ---
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (m)=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m])); }
function escapeJs(s) { return String(s).replace(/'/g, "\\'"); }

// --- Auth / Register / Login ---
function showRegister() {
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('register-form').style.display = 'block';
}
function showLogin() {
    document.getElementById('register-form').style.display = 'none';
    document.getElementById('login-form').style.display = 'block';
}
function toggleStaffFields() {
    const role = document.getElementById('register-role').value;
    document.getElementById('register-staff-code').style.display = (role === 'staff') ? 'block' : 'none';
    document.getElementById('register-staff-phone').style.display = (role === 'staff') ? 'block' : 'none';
    document.getElementById('register-company').style.display = (role === 'supplier') ? 'block' : 'none';
}

function showAuth() {
    const authSection = document.getElementById('auth-section');
    const shopSection = document.getElementById('shop-section');
    if (authSection) authSection.style.display = 'block';
    if (shopSection) shopSection.style.display = 'none';
    if (document.getElementById('login-identifier')) document.getElementById('login-identifier').value = '';
    if (document.getElementById('login-password')) document.getElementById('login-password').value = '';
    if (document.getElementById('register-username')) document.getElementById('register-username').value = '';
    if (document.getElementById('register-email')) document.getElementById('register-email').value = '';
    if (document.getElementById('register-password')) document.getElementById('register-password').value = '';
    if (document.getElementById('register-role')) document.getElementById('register-role').value = 'customer';
    if (document.getElementById('register-company')) document.getElementById('register-company').value = '';
    toggleStaffFields();
    showLogin();
}

function register() {
    const username = (document.getElementById('register-username').value || '').trim();
    const email = (document.getElementById('register-email').value || '').trim().toLowerCase();
    const password = document.getElementById('register-password').value || '';
    const role = document.getElementById('register-role').value || 'customer';
    const staffCode = (document.getElementById('register-staff-code').value || '').trim();
    const staffPhone = (document.getElementById('register-staff-phone').value || '').trim();
    const company = (document.getElementById('register-company').value || '').trim();

    if (!username || !email || !password) { notify("Vui lòng nhập đầy đủ thông tin (bao gồm email)!", true); return; }
    if (!isValidEmail(email)) { notify("Email không hợp lệ!", true); return; }

    let users = getUsers();
    if (users.find(u => u.username === username)) { notify("Tên đăng nhập đã tồn tại!", true); return; }
    if (users.find(u => u.email && u.email.toLowerCase() === email)) { notify("Email đã được sử dụng!", true); return; }

    if (role === 'staff') {
        if (!staffCode) { notify("Vui lòng nhập mã nhân viên!", true); return; }
        if (!staffPhone) { notify("Vui lòng nhập số điện thoại!", true); return; }
        const validCodes = getValidStaffCodes();
        if (!validCodes.includes(staffCode)) { notify("Mã nhân viên không hợp lệ hoặc đã sử dụng!", true); return; }
        setValidStaffCodes(validCodes.filter(c => c !== staffCode));
        users.push({ username, password, role, staffCode, phone: staffPhone, email });
    } else if (role === 'supplier') {
        if (!company) { notify("Nhà cung cấp phải nhập tên công ty!", true); return; }
        users.push({ username, password, role, company, email });
    } else {
        users.push({ username, password, role, email });
    }
    setUsers(users);
    notify("Đăng ký thành công! Bạn có thể đăng nhập.");
    showLogin();
}

function login() {
    const identifier = (document.getElementById('login-identifier').value || '').trim();
    const password = document.getElementById('login-password').value || '';
    if (!identifier || !password) { notify("Vui lòng nhập đầy đủ thông tin!", true); return; }

    let users = getUsers();
    const user = users.find(u =>
        (u.username === identifier || (u.email && u.email.toLowerCase() === identifier.toLowerCase())) && u.password === password
    );
    if (!user) { notify("Sai tên đăng nhập/email hoặc mật khẩu!", true); return; }
    setCurrentUser(user.username);
    showShop();
}
function logout() { clearCurrentUser(); showAuth(); }

// --- Forgot / Reset password ---
function showForgotPassword() { document.getElementById('modal-forgot').style.display = 'flex'; document.getElementById('forgot-email').value = ''; document.getElementById('forgot-notice').textContent = ''; document.getElementById('forgot-simulated-code').textContent = ''; }
function closeForgotModal() { document.getElementById('modal-forgot').style.display = 'none'; document.getElementById('forgot-simulated-code').textContent = ''; }
function showResetModal(prefillEmail) { document.getElementById('modal-reset').style.display = 'flex'; document.getElementById('reset-email').value = prefillEmail || ''; document.getElementById('reset-code').value = ''; document.getElementById('reset-password').value = ''; document.getElementById('reset-password-confirm').value = ''; document.getElementById('reset-notice').textContent = ''; }
function closeResetModal() { document.getElementById('modal-reset').style.display = 'none'; }
function sendResetCode(email) { const code = Math.floor(100000 + Math.random() * 900000).toString(); const expires = Date.now() + 15 * 60 * 1000; localStorage.setItem('pw-reset-' + email.toLowerCase(), JSON.stringify({ code, expires })); return code; }
function requestPasswordReset() { const emailInput = (document.getElementById('forgot-email').value || '').trim().toLowerCase(); const noticeEl = document.getElementById('forgot-notice'); noticeEl.textContent = ''; document.getElementById('forgot-simulated-code').textContent = ''; if (!emailInput) { noticeEl.textContent = 'Vui lòng nhập email.'; return; } if (!isValidEmail(emailInput)) { noticeEl.textContent = 'Email không hợp lệ.'; return; } const users = getUsers(); const user = users.find(u => u.email && u.email.toLowerCase() === emailInput); if (!user) { noticeEl.textContent = 'Không tìm thấy email đăng ký.'; return; } const code = sendResetCode(emailInput); noticeEl.style.color = '#2e7d32'; noticeEl.textContent = 'Mã đặt lại đã được gửi (mô phỏng).'; document.getElementById('forgot-simulated-code').textContent = 'Mã mô phỏng: ' + code + ' (hết hạn sau 15 phút)'; showResetModal(emailInput); }
function performPasswordReset() { const email = (document.getElementById('reset-email').value || '').trim().toLowerCase(); const code = (document.getElementById('reset-code').value || '').trim(); const pass = document.getElementById('reset-password').value || ''; const pass2 = document.getElementById('reset-password-confirm').value || ''; const noticeEl = document.getElementById('reset-notice'); noticeEl.style.color = '#c62828'; noticeEl.textContent = ''; if (!email || !code || !pass || !pass2) { noticeEl.textContent = 'Vui lòng nhập đầy đủ thông tin.'; return; } if (!isValidEmail(email)) { noticeEl.textContent = 'Email không hợp lệ.'; return; } if (pass !== pass2) { noticeEl.textContent = 'Mật khẩu nhập lại không khớp.'; return; } if (pass.length < 4) { noticeEl.textContent = 'Mật khẩu quá ngắn (>=4 ký tự).'; return; } const stored = localStorage.getItem('pw-reset-' + email.toLowerCase()); if (!stored) { noticeEl.textContent = 'Không có yêu cầu đặt lại hoặc mã đã hết hạn.'; return; } try { const obj = JSON.parse(stored); if (Date.now() > obj.expires) { localStorage.removeItem('pw-reset-' + email.toLowerCase()); noticeEl.textContent = 'Mã đã hết hạn. Vui lòng yêu cầu lại.'; return; } if (obj.code !== code) { noticeEl.textContent = 'Mã xác thực không đúng.'; return; } } catch (e) { noticeEl.textContent = 'Lỗi dữ liệu mã xác thực.'; return; } const users = getUsers(); const idx = users.findIndex(u => u.email && u.email.toLowerCase() === email.toLowerCase()); if (idx === -1) { noticeEl.textContent = 'Không tìm thấy người dùng.'; return; } users[idx].password = pass; setUsers(users); localStorage.removeItem('pw-reset-' + email.toLowerCase()); noticeEl.style.color = '#2e7d32'; noticeEl.textContent = 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.'; setTimeout(() => { closeResetModal(); closeForgotModal(); showLogin(); noticeEl.style.color = '#c62828'; noticeEl.textContent = ''; }, 1200); }

// --- Staff code management (admin) ---
function addStaffCode() { const code = (document.getElementById('new-staff-code').value || '').trim(); if (!code) { staffCodeNotify("Vui lòng nhập mã hợp lệ!", true); return; } let codes = getValidStaffCodes(); if (codes.includes(code)) { staffCodeNotify("Mã này đã tồn tại!", true); return; } const users = getUsers(); if (users.find(u => u.staffCode === code)) { staffCodeNotify("Mã này đã được dùng cho tài khoản nhân viên!", true); return; } codes.push(code); setValidStaffCodes(codes); staffCodeNotify("Đã thêm mã nhân viên!"); document.getElementById('new-staff-code').value = ''; renderStaffCodeList(); }
function staffCodeNotify(msg, error=false) { const el = document.getElementById('staffcode-notification'); if (!el) return; el.textContent = msg; el.style.color = error ? '#c62828' : '#43a047'; setTimeout(()=>{ el.textContent=''; }, 2500); }
function renderStaffCodeList() { const ul = document.getElementById('staff-code-list'); if (!ul) return; ul.innerHTML = ''; getValidStaffCodes().forEach(code => { const li = document.createElement('li'); li.textContent = code; ul.appendChild(li); }); }

// --- Users management ---
function renderUsersTable() { const tbody = document.getElementById('users-table'); if (!tbody) return; const users = getUsers().filter(u => u.role === 'staff'); tbody.innerHTML = ''; users.forEach((u) => { const tr = document.createElement('tr'); tr.innerHTML = `<td>${escapeHtml(u.username)}</td><td>${escapeHtml(u.email || '')}</td><td>${escapeHtml(u.phone || '')}</td><td>${escapeHtml(u.staffCode || '')}</td><td><button onclick="deleteStaffUser('${u.username}')">Xóa</button></td>`; tbody.appendChild(tr); }); }
function showAddStaffModal() { document.getElementById('modal-addstaff').style.display = 'flex'; document.getElementById('addstaff-username').value = ''; document.getElementById('addstaff-email').value = ''; document.getElementById('addstaff-password').value = ''; document.getElementById('addstaff-staffcode').value = ''; document.getElementById('addstaff-phone').value = ''; document.getElementById('addstaff-notification').textContent = ''; }
function closeAddStaffModal() { document.getElementById('modal-addstaff').style.display = 'none'; }
function addStaffUser() { const username = (document.getElementById('addstaff-username').value || '').trim(); const email = (document.getElementById('addstaff-email').value || '').trim().toLowerCase(); const password = document.getElementById('addstaff-password').value || ''; const staffCode = (document.getElementById('addstaff-staffcode').value || '').trim(); const phone = (document.getElementById('addstaff-phone').value || '').trim(); const notify = document.getElementById('addstaff-notification'); if (!notify) return; if (!username || !email || !password || !staffCode || !phone) { notify.textContent = "Nhập đầy đủ thông tin!"; return; } if (!isValidEmail(email)) { notify.textContent = "Email không hợp lệ!"; return; } let users = getUsers(); if (users.find(u => u.username === username)) { notify.textContent = "Tên đăng nhập đã tồn tại!"; return; } if (users.find(u => u.email && u.email.toLowerCase() === email)) { notify.textContent = "Email đã dùng!"; return; } if (users.find(u => u.staffCode === staffCode)) { notify.textContent = "Mã NV đã dùng!"; return; } let validCodes = getValidStaffCodes(); if (!validCodes.includes(staffCode)) { notify.textContent = "Mã NV không hợp lệ hoặc đã dùng!"; return; } users.push({ username, password, role: "staff", staffCode, phone, email }); setUsers(users); setValidStaffCodes(validCodes.filter(c=>c!==staffCode)); notify.textContent = "Thêm nhân viên thành công!"; renderUsersTable(); setTimeout(() => { closeAddStaffModal(); }, 900); }
function deleteStaffUser(username) { if (!confirm('Bạn có chắc muốn xóa nhân viên này?')) return; let users = getUsers(); const idx = users.findIndex(u => u.username === username && u.role === 'staff'); if (idx === -1) return; if (users[idx].staffCode) { let codes = getValidStaffCodes(); codes.push(users[idx].staffCode); setValidStaffCodes(codes); } users.splice(idx,1); setUsers(users); renderUsersTable(); const el = document.getElementById('user-notification'); if (el) { el.textContent = 'Đã xóa nhân viên!'; setTimeout(()=>{el.textContent=''},1200); } }

// --- UI & Role handling ---
function getCurrentRole() { const users = getUsers(); const u = users.find(x => x.username === getCurrentUser()); return u ? u.role : 'customer'; }
function showShop() {
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('shop-section').style.display = 'block';
    document.getElementById('current-user').textContent = getCurrentUser() || '';

    const user = getUsers().find(u => u.username === getCurrentUser());
    const role = getCurrentRole();

    const currentRoleEl = document.getElementById('current-role');
    if (user && user.role === 'staff') {
        currentRoleEl.innerHTML = `Nhân viên<br>Email: ${user.email || ''}<br>SĐT: ${user.phone || ''}<br>Mã NV: ${user.staffCode || ''}`;
    } else if (user && user.role === 'supplier') {
        currentRoleEl.innerHTML = `Nhà cung cấp<br>Email: ${user.email || ''}<br>Công ty: ${user.company || ''}`;
    } else if (user) {
        currentRoleEl.innerHTML = `${user.role}<br>Email: ${user.email || ''}`;
    } else {
        currentRoleEl.textContent = getCurrentRole();
    }

    // hide all
    document.getElementById('admin-panel').style.display = 'none';
    document.getElementById('add-staffcode-panel').style.display = 'none';
    document.getElementById('tab-catalog-btn').style.display = 'none';
    document.getElementById('tab-warehouse-btn').style.display = 'none';
    document.getElementById('tab-users-btn').style.display = 'none';

    // show according to role
    if (role === 'admin') {
        document.getElementById('admin-panel').style.display = 'block';
        document.getElementById('add-staffcode-panel').style.display = 'block';
        document.getElementById('tab-catalog-btn').style.display = 'inline-block';
        document.getElementById('tab-warehouse-btn').style.display = 'inline-block';
        document.getElementById('tab-users-btn').style.display = 'inline-block';
        renderStaffCodeList();
    } else if (role === 'staff') {
        document.getElementById('admin-panel').style.display = 'block';
        document.getElementById('tab-catalog-btn').style.display = 'inline-block';
        document.getElementById('tab-warehouse-btn').style.display = 'inline-block';
    } else if (role === 'supplier') {
        document.getElementById('tab-warehouse-btn').style.display = 'inline-block';
    }

    // show/hide add-stock panel for supplier
    const addStockPanel = document.getElementById('add-stock-panel');
    if (addStockPanel) addStockPanel.style.display = (['admin','staff'].includes(role)) ? 'block' : 'none';

    document.getElementById('inventory-panel').style.display = (['admin','staff'].includes(role)) ? 'block' : 'none';
    document.getElementById('invoice-panel').style.display = 'block';
    if (role === 'supplier') showTab('warehouse'); else showTab('buy');

    populateReceiptSupplierSelect();
}

// --- Tab switching (authorization) ---
function showTab(tab) {
    const role = getCurrentRole();
    const allowed = (function(r){
        if (r === 'admin') return ['buy','catalog','warehouse','users','profile'];
        if (r === 'staff') return ['buy','catalog','warehouse','profile'];
        if (r === 'supplier') return ['warehouse'];
        return ['buy','profile'];
    })(role);
    if (!allowed.includes(tab)) {
        if (allowed.length) tab = allowed[0]; else tab = 'buy';
    }

    document.querySelectorAll('.tab-content').forEach(e=>e.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(e=>e.classList.remove('active'));
    const tabEl = document.getElementById('tab-' + tab);
    if (tabEl) tabEl.classList.add('active');
    const btn = document.querySelector('.tab-btn[onclick*="' + tab + '"]');
    if (btn) btn.classList.add('active');

    if(tab==='catalog') { renderProducts(); renderInventory(); renderStaffCodeList(); renderReport(); renderProductsAdmin(); }
    if(tab==='buy') { renderProducts(); renderCart(); renderInvoices(); }
    if(tab==='users') renderUsersTable();
    if(tab==='profile') fillProfileForm();
    if(tab==='warehouse') { renderWarehouse(); renderReceipts(); renderCurrentReceiptItems(); }
}

// --- Notifications ---
function notify(msg, error=false) { const el = document.getElementById('notification'); if (!el) return; el.textContent = msg; el.style.color = error ? '#d32f2f' : '#2e7d32'; setTimeout(()=>{ el.textContent=''; }, 2500); }
function adminNotify(msg, error=false) { const el = document.getElementById('admin-notification'); if (!el) return; el.textContent = msg; el.style.color = error ? '#c62828' : '#43a047'; setTimeout(()=>{ el.textContent=''; }, 2500); }

// --- Products rendering & admin area ---
let editingIndex = -1;
function renderProducts() {
    const productsDiv = document.getElementById('products');
    if (!productsDiv) return;
    const search = (document.getElementById('search').value || '').trim().toLowerCase();
    const products = getProductsList().map((p, idx) => ({...p, idx}))
        .filter(p => p.name.toLowerCase().includes(search) || p.desc.toLowerCase().includes(search));
    productsDiv.innerHTML = '';
    products.forEach(product => {
        const div = document.createElement('div'); div.className = 'product';
        div.innerHTML = `
            <img src="${product.img || 'https://via.placeholder.com/240x120?text=No+Image'}" alt="${escapeHtml(product.name)}">
            <h2>${escapeHtml(product.name)}</h2>
            <p><i>${escapeHtml(product.desc)}</i></p>
            <p>Giá: <b>${product.price.toLocaleString()}đ</b></p>
            <p>Tồn kho: <b>${product.qty}</b></p>
            <button onclick="addToCart('${escapeJs(product.name)}', ${product.price})">Thêm vào giỏ</button>
        `;
        productsDiv.appendChild(div);
    });
}

function renderProductsAdmin() {
    const productsDiv = document.getElementById('products-admin');
    if (!productsDiv) return;
    const products = getProductsList().map((p, idx) => ({...p, idx}));
    productsDiv.innerHTML = '';
    products.forEach(product => {
        const div = document.createElement('div'); div.className = 'product';
        div.innerHTML = `
            <img src="${product.img || 'https://via.placeholder.com/240x120?text=No+Image'}" alt="${escapeHtml(product.name)}">
            <h2>${escapeHtml(product.name)}</h2>
            <p><i>${escapeHtml(product.desc)}</i></p>
            <p>Giá: <b>${product.price.toLocaleString()}đ</b></p>
            <p>Tồn kho (hiển thị): <b>${product.qty}</b></p>
            <div class="admin-btns">
                <button class="edit-btn" onclick="editProduct(${product.idx})">Sửa</button>
                <button onclick="deleteProduct(${product.idx})">Xóa</button>
            </div>
        `;
        productsDiv.appendChild(div);
    });
}

// Add product must be based on warehouse stock
function addNewProduct() {
    const name = (document.getElementById('new-name').value || '').trim();
    const price = parseInt(document.getElementById('new-price').value);
    const qty = parseInt(document.getElementById('new-qty').value);
    const desc = (document.getElementById('new-desc').value || '').trim();
    const img = (document.getElementById('new-img').value || '').trim();
    if (!name || !price || !desc || isNaN(qty) || qty < 0) { adminNotify('Vui lòng nhập đầy đủ thông tin!', true); return; }

    const warehouse = getWarehouseStock();
    const ws = warehouse.find(s => s.name.toLowerCase() === name.toLowerCase());
    if (!ws) { adminNotify('Không thể thêm: thuốc chưa có trong kho!', true); return; }
    if (ws.qty <= 0) { adminNotify('Không thể thêm: kho hiện đang hết hàng!', true); return; }
    if (qty > ws.qty) { adminNotify(`Không thể thêm: số lượng danh mục (${qty}) vượt quá kho (${ws.qty})!`, true); return; }

    let products = getProductsList();
    if (products.find(p=>p.name.toLowerCase() === name.toLowerCase())) { adminNotify('Thuốc này đã tồn tại!', true); return; }
    products.push({ name, price, qty, desc, img });
    setProductsList(products);
    adminNotify('Thêm thuốc thành công!');
    document.getElementById('new-name').value = '';
    document.getElementById('new-price').value = '';
    document.getElementById('new-qty').value = '';
    document.getElementById('new-desc').value = '';
    document.getElementById('new-img').value = '';
    renderProducts(); renderInventory(); renderProductsAdmin();
}

function editProduct(idx) { editingIndex = idx; renderProductsEditForm(idx); }
function cancelEditProduct() { editingIndex = -1; renderProductsAdmin(); renderProducts(); }

function renderProductsEditForm(idx) {
    const products = getProductsList();
    if (!products[idx]) return;
    const product = products[idx];
    const productsDiv = document.getElementById('products-admin');
    if (!productsDiv) return;
    productsDiv.innerHTML = '';
    const div = document.createElement('div'); div.className = 'product';
    div.innerHTML = `
        <div class="edit-fields">
            <input id="edit-name" placeholder="Tên thuốc" value="${escapeHtml(product.name)}">
            <input id="edit-price" type="number" placeholder="Giá" value="${product.price}">
            <input id="edit-qty" type="number" placeholder="Số lượng tồn kho" value="${product.qty}">
            <input id="edit-desc" placeholder="Công dụng" value="${escapeHtml(product.desc)}">
            <input id="edit-img" placeholder="Link ảnh" value="${product.img || ''}">
        </div>
        <div class="admin-btns">
            <button class="save-btn" onclick="saveEditProduct(${idx})">Lưu</button>
            <button onclick="cancelEditProduct()">Hủy</button>
        </div>
    `;
    productsDiv.appendChild(div);
}

function saveEditProduct(idx) {
    const name = (document.getElementById('edit-name').value || '').trim();
    const price = parseInt(document.getElementById('edit-price').value);
    const qty = parseInt(document.getElementById('edit-qty').value);
    const desc = (document.getElementById('edit-desc').value || '').trim();
    const img = (document.getElementById('edit-img').value || '').trim();
    if (!name || !price || !desc || isNaN(qty) || qty < 0) { adminNotify('Vui lòng nhập đầy đủ thông tin!', true); return; }

    let products = getProductsList();
    if (!products[idx]) { adminNotify('Sản phẩm không tồn tại!', true); return; }
    const oldName = products[idx].name;

    const warehouse = getWarehouseStock();
    const wsForNewName = warehouse.find(s => s.name.toLowerCase() === name.toLowerCase());
    if (!wsForNewName) {
        if (name.toLowerCase() !== oldName.toLowerCase()) {
            adminNotify('Không thể đổi tên: thuốc mới không tồn tại trong kho!', true); return;
        }
    } else {
        if (qty > wsForNewName.qty) { adminNotify(`Không thể đặt số lượng ${qty} > kho (${wsForNewName.qty})!`, true); return; }
    }

    if (name.toLowerCase() === oldName.toLowerCase()) {
        const ws = warehouse.find(s => s.name.toLowerCase() === name.toLowerCase());
        if (ws && qty > ws.qty) { adminNotify(`Không thể đặt số lượng ${qty} > kho (${ws.qty})!`, true); return; }
    }

    if (products.find((p,i) => p.name.toLowerCase() === name.toLowerCase() && i !== idx)) { adminNotify('Tên thuốc đã tồn tại!', true); return; }
    products[idx] = { name, price, qty, desc, img };
    setProductsList(products);
    adminNotify('Đã cập nhật thuốc!');
    editingIndex = -1;
    renderProducts(); renderInventory(); renderProductsAdmin();
}

function deleteProduct(idx) {
    if (getCurrentRole() !== 'admin') { adminNotify('Bạn không có quyền xóa thuốc!', true); return; }
    let products = getProductsList();
    if (!products[idx]) return;
    const name = products[idx].name;
    const warehouse = getWarehouseStock();
    const ws = warehouse.find(s => s.name.toLowerCase() === name.toLowerCase());
    if (ws && ws.qty > 0) { adminNotify('Không thể xóa: trong kho vẫn còn hàng. Vui lòng xuất hoặc giảm kho trước khi xóa danh mục.', true); return; }
    if (!confirm('Bạn có chắc muốn xóa thuốc này khỏi danh mục?')) return;
    products.splice(idx,1);
    setProductsList(products);
    adminNotify('Đã xóa thuốc khỏi danh mục!');
    if (editingIndex === idx) editingIndex = -1;
    renderProducts(); renderInventory(); renderProductsAdmin();
}

// --- Inventory display ---
function renderInventory() {
    const tbody = document.getElementById('inventory-table');
    if (!tbody) return;
    const role = getCurrentRole();
    if (!['admin','staff','supplier'].includes(role)) { tbody.innerHTML = '<i>Không có quyền xem inventory</i>'; return; }
    const products = getProductsList();
    const warehouse = getWarehouseStock();
    const rows = products.map(p => {
        const ws = warehouse.find(s => s.name.toLowerCase() === p.name.toLowerCase());
        const wQty = ws ? ws.qty : 0;
        return `<tr><td>${escapeHtml(p.name)}</td><td>${p.price.toLocaleString()}đ</td><td>${p.qty}</td><td>Kho thực tế: ${wQty}</td><td>${escapeHtml(p.desc)}</td></tr>`;
    }).join('');
    tbody.innerHTML = `<tr><th>Tên</th><th>Giá</th><th>QL danh mục</th><th>Kho thực tế</th><th>Mô tả</th></tr>` + rows;
}

// --- Warehouse management ---
function renderWarehouse() {
    const table = document.getElementById('warehouse-table');
    if (!table) return;
    const tbody = table.querySelector('tbody');
    if (!tbody) return;
    const warehouse = getWarehouseStock();
    tbody.innerHTML = '';
    const role = getCurrentRole();

    warehouse.forEach((item, idx) => {
        const tr = document.createElement('tr');
        if (role === 'supplier') {
            tr.innerHTML = `<td>${idx+1}</td>
                <td>${escapeHtml(item.name)}</td>
                <td>${item.qty}</td>
                <td><i>Thay đổi qua Phiếu nhập kho</i></td>`;
        } else {
            tr.innerHTML = `<td>${idx+1}</td>
                <td>${escapeHtml(item.name)}</td>
                <td>${item.qty}</td>
                <td>
                    <button onclick="changeStockQty(${idx}, 1)">+1</button>
                    <button onclick="changeStockQty(${idx}, -1)">-1</button>
                    <button onclick="promptSetStock(${idx})">Sửa</button>
                    <button onclick="deleteStockItem(${idx})">Xóa</button>
                </td>`;
        }
        tbody.appendChild(tr);
    });
}

// addStockItem (manual) - only admin/staff
function addStockItem() {
    const role = getCurrentRole();
    if (role === 'supplier') {
        const notifyEl = document.getElementById('warehouse-notification');
        if (notifyEl) { notifyEl.style.color = '#c62828'; notifyEl.textContent = 'Nhà cung cấp chỉ được nhập kho qua Phiếu nhập kho.'; }
        return;
    }
    const name = (document.getElementById('stock-name').value || '').trim();
    const qty = parseInt(document.getElementById('stock-qty').value);
    const notifyEl = document.getElementById('warehouse-notification');
    if (!notifyEl) return;
    notifyEl.textContent = '';
    if (!name || isNaN(qty) || qty < 0) { notifyEl.textContent = 'Nhập tên và số lượng hợp lệ!'; notifyEl.style.color = '#c62828'; return; }
    let warehouse = getWarehouseStock();
    const existing = warehouse.find(s => s.name.toLowerCase() === name.toLowerCase());
    if (existing) existing.qty += qty; else warehouse.push({ name, qty });
    setWarehouseStock(warehouse);
    notifyEl.style.color = '#43a047';
    notifyEl.textContent = 'Cập nhật kho thành công!';
    document.getElementById('stock-name').value = '';
    document.getElementById('stock-qty').value = '';
    renderWarehouse();
    renderInventory();
}

function changeStockQty(idx, delta) {
    const role = getCurrentRole();
    if (role === 'supplier') { alert('Nhà cung cấp chỉ được thay đổi kho bằng Phiếu nhập kho.'); return; }
    let warehouse = getWarehouseStock();
    if (!warehouse[idx]) return;
    warehouse[idx].qty += delta;
    if (warehouse[idx].qty < 0) warehouse[idx].qty = 0;
    setWarehouseStock(warehouse);
    renderWarehouse();
    renderInventory();
}

function promptSetStock(idx) {
    const role = getCurrentRole();
    if (role === 'supplier') { alert('Nhà cung cấp chỉ được thay đổi kho bằng Phiếu nhập kho.'); return; }
    let warehouse = getWarehouseStock();
    if (!warehouse[idx]) return;
    const val = prompt('Nhập số lượng mới cho: ' + warehouse[idx].name, warehouse[idx].qty);
    if (val === null) return;
    const newQty = parseInt(val);
    if (isNaN(newQty) || newQty < 0) { alert('Số lượng không hợp lệ'); return; }
    warehouse[idx].qty = newQty;
    setWarehouseStock(warehouse);
    renderWarehouse();
    renderInventory();
}

function deleteStockItem(idx) {
    const role = getCurrentRole();
    if (role === 'supplier') { alert('Nhà cung cấp không được xóa mục kho; chỉ ràng buộc qua Phiếu nhập kho.'); return; }
    if (!confirm('Xóa mục kho này?')) return;
    let warehouse = getWarehouseStock();
    warehouse.splice(idx,1);
    setWarehouseStock(warehouse);
    renderWarehouse();
    renderInventory();
}

// --- Cart & Checkout ---
let cart = [];
function saveCart() { if (getCurrentUser()) localStorage.setItem('pharmacy-cart-' + getCurrentUser(), JSON.stringify(cart)); }
function loadCart() { if (getCurrentUser()) cart = JSON.parse(localStorage.getItem('pharmacy-cart-' + getCurrentUser()) || '[]'); else cart = []; }
function addToCart(productName, price) {
    let products = getProductsList();
    let product = products.find(p => p.name === productName);
    if (!product || product.qty <= 0) { notify('Thuốc đã hết hàng!', true); return; }
    const existing = cart.find(c => c.name === productName);
    const cartQty = existing ? existing.qty : 0;
    const warehouse = getWarehouseStock().find(s => s.name.toLowerCase() === productName.toLowerCase());
    const warehouseQty = warehouse ? warehouse.qty : 0;
    if (cartQty + 1 > product.qty || cartQty + 1 > warehouseQty) { notify('Không đủ thuốc trong kho!', true); return; }
    if (existing) existing.qty += 1; else cart.push({ name: productName, price, qty: 1 });
    saveCart(); renderCart(); notify('Đã thêm vào giỏ hàng!');
}
function removeFromCart(idx) { cart.splice(idx,1); saveCart(); renderCart(); }
function changeQty(idx, delta) {
    const products = getProductsList();
    const item = cart[idx];
    if (!item) return;
    const product = products.find(p => p.name === item.name);
    if (!product) return;
    const warehouse = getWarehouseStock().find(s => s.name.toLowerCase() === item.name.toLowerCase());
    const warehouseQty = warehouse ? warehouse.qty : 0;
    if (item.qty + delta > product.qty || item.qty + delta > warehouseQty) { notify('Không đủ thuốc trong kho!', true); return; }
    item.qty += delta;
    if (item.qty <= 0) cart.splice(idx,1);
    saveCart(); renderCart();
}
function renderCart() {
    const el = document.getElementById('cart'); if (!el) return; el.innerHTML = '';
    let total = 0;
    cart.forEach((item, idx) => {
        const li = document.createElement('li'); li.className = 'cart-item';
        li.innerHTML = `<span>${escapeHtml(item.name)} (${item.price.toLocaleString()}đ)</span>
            <div class="cart-controls">
                <button onclick="changeQty(${idx}, -1)">-</button>
                <span>${item.qty}</span>
                <button onclick="changeQty(${idx}, 1)">+</button>
                <button onclick="removeFromCart(${idx})">🗑</button>
            </div>`;
        el.appendChild(li);
        total += item.price * item.qty;
    });
    const totalEl = document.getElementById('total');
    if (totalEl) totalEl.textContent = 'Tổng: ' + total.toLocaleString() + 'đ';
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) checkoutBtn.disabled = cart.length === 0;
}

function checkout() {
    if (!cart.length) return;
    const products = getProductsList();
    const enough = cart.every(item => {
        const p = products.find(pr => pr.name === item.name);
        const w = getWarehouseStock().find(s => s.name.toLowerCase() === item.name.toLowerCase());
        const wQty = w ? w.qty : 0;
        return p && p.qty >= item.qty && wQty >= item.qty;
    });
    if (!enough) { notify('Một số thuốc không đủ hàng trong kho!', true); return; }
    if (!confirm('Xác nhận thanh toán đơn hàng?')) return;

    const invoices = getInvoices();
    const nowISO = new Date().toISOString();
    const nowDisplay = new Date().toLocaleString();
    invoices.push({
        user: getCurrentUser(),
        time: nowISO,
        timeDisplay: nowDisplay,
        items: JSON.parse(JSON.stringify(cart))
    });
    setInvoices(invoices);

    // deduct product list and warehouse
    cart.forEach(item => {
        const pList = getProductsList();
        const p = pList.find(pr => pr.name === item.name);
        if (p) p.qty -= item.qty;
        setProductsList(pList);

        const warehouse = getWarehouseStock();
        const w = warehouse.find(s => s.name.toLowerCase() === item.name.toLowerCase());
        if (w) w.qty -= item.qty;
        setWarehouseStock(warehouse);
    });

    cart = [];
    saveCart();
    renderCart();
    notify('Thanh toán thành công!');
    renderProducts(); renderInventory(); renderInvoices(); renderReport(); renderWarehouse();
}

// --- Invoices & print ---
function renderInvoices() {
    const role = getCurrentRole();
    const currentUser = getCurrentUser();
    const invoices = getInvoices();
    const div = document.getElementById('invoice-list');
    let filtered = [];
    if (role === 'customer') filtered = invoices.filter(inv => inv.user === currentUser);
    else filtered = invoices.slice().reverse();
    if (!filtered.length) { if (div) div.innerHTML = "<i>Chưa có hóa đơn nào.</i>"; return; }
    if (!div) return;
    div.innerHTML = filtered.map((inv) => {
        const itemsHtml = inv.items.map(i => `${escapeHtml(i.name)} x ${i.qty} (${i.price.toLocaleString()}đ)`).join('<br>');
        const globalIndex = invoices.indexOf(inv);
        return `<div>
            <b>Người mua:</b> ${escapeHtml(inv.user)} | <b>Thời gian:</b> ${escapeHtml(inv.timeDisplay || inv.time)}<br>
            ${itemsHtml}
            <br>
            <button onclick="showInvoiceModal(${globalIndex})">Xem chi tiết${role !== 'customer' ? '/Xuất hóa đơn' : ''}</button>
        </div>`;
    }).join('');
}

function showInvoiceModal(globalIdx) {
    const invoices = getInvoices();
    const inv = invoices[globalIdx];
    if (!inv) return;
    const total = inv.items.reduce((s,i)=>s + i.price*i.qty, 0);
    let html = `<h3>HÓA ĐƠN BÁN LẺ</h3>
        <div><b>Mã hóa đơn:</b> HD${globalIdx+1}</div>
        <div><b>Khách hàng:</b> ${escapeHtml(inv.user)}</div>
        <div><b>Thời gian:</b> ${escapeHtml(inv.timeDisplay || inv.time)}</div>
        <table style="width:100%;margin-top:10px;" border="1" cellpadding="4">
            <tr><th>Tên thuốc</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr>
            ${inv.items.map(i => `<tr>
                <td>${escapeHtml(i.name)}</td>
                <td>${i.qty}</td>
                <td>${i.price.toLocaleString()}đ</td>
                <td>${(i.price*i.qty).toLocaleString()}đ</td>
            </tr>`).join('')}
        </table>
        <div style="margin-top:8px;text-align:right"><b>Tổng cộng: ${total.toLocaleString()}đ</b></div>`;
    document.getElementById('modal-invoice-content').innerHTML = html;
    document.getElementById('modal-invoice').style.display = 'flex';
    const role = getCurrentRole();
    const printBtn = document.getElementById('btn-print-invoice');
    if (printBtn) printBtn.style.display = (role === 'staff' || role === 'admin') ? 'inline-block' : 'none';
    window.__currentInvoiceHtml = html;
}
function closeInvoiceModal() { document.getElementById('modal-invoice').style.display = 'none'; window.__currentInvoiceHtml = null; }
function printInvoice() { if (!window.__currentInvoiceHtml) return; const win = window.open('', '', 'width=800,height=900'); win.document.write(`<html><head><title>In hóa đơn</title></head><body>${window.__currentInvoiceHtml}</body></html>`); win.document.close(); win.focus(); win.print(); }

// --- Reports ---
function renderReport() {
    const invoices = getInvoices();
    const from = document.getElementById('report-from') ? document.getElementById('report-from').value : '';
    const to = document.getElementById('report-to') ? document.getElementById('report-to').value : '';
    let filtered = invoices.slice();
    if (from) {
        const fromDate = new Date(from);
        filtered = filtered.filter(inv => new Date(inv.time) >= fromDate);
    }
    if (to) {
        const toDate = new Date(to);
        toDate.setDate(toDate.getDate() + 1);
        filtered = filtered.filter(inv => new Date(inv.time) < toDate);
    }
    let totalRevenue = 0;
    const productStats = {};
    filtered.forEach(inv => {
        inv.items.forEach(item => {
            totalRevenue += item.price * item.qty;
            if (!productStats[item.name]) productStats[item.name] = { qty: 0, revenue: 0 };
            productStats[item.name].qty += item.qty;
            productStats[item.name].revenue += item.price * item.qty;
        });
    });
    const productList = Object.entries(productStats).map(([name, stat]) => ({ name, ...stat })).sort((a,b) => b.qty - a.qty);
    let html = `<b>Tổng số đơn hàng:</b> ${filtered.length}<br><b>Tổng doanh thu:</b> ${totalRevenue.toLocaleString()}đ<br><br>
        <b>Top sản phẩm bán chạy:</b>
        <table border="1" style="margin-top:8px;width:100%;border-collapse:collapse;">
            <tr><th>Tên thuốc</th><th>Số lượng bán</th><th>Doanh thu</th></tr>
            ${productList.map(p => `<tr><td>${escapeHtml(p.name)}</td><td>${p.qty}</td><td>${p.revenue.toLocaleString()}đ</td></tr>`).join('')}
        </table>`;
    const reportContent = document.getElementById('report-content');
    if (reportContent) reportContent.innerHTML = html;
    window.__currentReportHtml = `<h2>BÁO CÁO THỐNG KÊ</h2>${html}`;
}
function exportReport() { if (!window.__currentReportHtml) { alert('Chưa có báo cáo để xuất!'); return; } const win = window.open('', '', 'width=900,height=900'); win.document.write(`<html><head><title>Báo cáo</title></head><body>${window.__currentReportHtml}</body></html>`); win.document.close(); win.focus(); win.print(); }

// --- Receipts (Phiếu nhập kho) ---
// Temporary current receipt items
let __currentReceiptItems = [];

function populateReceiptSupplierSelect() {
    const sel = document.getElementById('receipt-supplier-select');
    if (!sel) return;
    sel.innerHTML = '';
    const role = getCurrentRole();
    const users = getUsers();
    if (role === 'admin') {
        const suppliers = users.filter(u => u.role === 'supplier');
        if (suppliers.length === 0) {
            const opt = document.createElement('option'); opt.value = ''; opt.textContent = '(Chưa có nhà cung cấp)'; sel.appendChild(opt);
        } else {
            suppliers.forEach(s => {
                const opt = document.createElement('option'); opt.value = s.username; opt.textContent = `${s.username} (${s.company || ''})`; sel.appendChild(opt);
            });
        }
    } else {
        const cur = users.find(u => u.username === getCurrentUser());
        if (cur && cur.role === 'supplier') {
            const opt = document.createElement('option'); opt.value = cur.username; opt.textContent = `${cur.username} (${cur.company || ''})`; sel.appendChild(opt);
        } else {
            const opt = document.createElement('option'); opt.value = ''; opt.textContent = '(Chọn nhà cung cấp nếu muốn)'; sel.appendChild(opt);
        }
    }
    const dspan = document.getElementById('receipt-date');
    if (dspan) dspan.textContent = new Date().toLocaleString();
}

function addReceiptItem() {
    const name = (document.getElementById('receipt-item-name').value || '').trim();
    const qty = parseInt(document.getElementById('receipt-item-qty').value);
    const noteEl = document.getElementById('receipt-notification');
    if (!noteEl) return;
    noteEl.textContent = '';
    if (!name || isNaN(qty) || qty <= 0) { noteEl.textContent = 'Nhập tên và số lượng hợp lệ cho mặt hàng!'; noteEl.style.color = '#c62828'; return; }
    const existing = __currentReceiptItems.find(i => i.name.toLowerCase() === name.toLowerCase());
    if (existing) existing.qty += qty; else __currentReceiptItems.push({ name, qty });
    document.getElementById('receipt-item-name').value = '';
    document.getElementById('receipt-item-qty').value = '';
    renderCurrentReceiptItems();
}

function renderCurrentReceiptItems() {
    const div = document.getElementById('receipt-items-list');
    if (!div) return;
    if (__currentReceiptItems.length === 0) { div.innerHTML = '<i>Danh sách phiếu rỗng.</i>'; return; }
    const rows = __currentReceiptItems.map((it, idx) => `<div style="margin-bottom:6px;">
        ${escapeHtml(it.name)} — <b>${it.qty}</b>
        <button onclick="removeReceiptItem(${idx})" style="margin-left:8px;">Xóa</button>
    </div>`).join('');
    div.innerHTML = rows;
}

function removeReceiptItem(idx) { if (idx < 0 || idx >= __currentReceiptItems.length) return; __currentReceiptItems.splice(idx,1); renderCurrentReceiptItems(); }
function clearCurrentReceipt() { __currentReceiptItems = []; renderCurrentReceiptItems(); const noteEl = document.getElementById('receipt-notification'); if (noteEl) noteEl.textContent = ''; }

function createReceipt() {
    const role = getCurrentRole();
    if (!['admin','supplier','staff'].includes(role)) { alert('Bạn không có quyền tạo phiếu nhập kho'); return; }
    if (__currentReceiptItems.length === 0) { const note = document.getElementById('receipt-notification'); if (note) { note.textContent = 'Phiếu rỗng, thêm mặt hàng trước khi tạo!'; note.style.color = '#c62828'; } return; }

    const sel = document.getElementById('receipt-supplier-select');
    const supplierUser = sel ? sel.value : '';
    const users = getUsers();
    let supplierInfo = null;
    if (supplierUser) supplierInfo = users.find(u => u.username === supplierUser && u.role === 'supplier');
    if (!supplierInfo && getCurrentRole() === 'supplier') supplierInfo = users.find(u => u.username === getCurrentUser());

    const receipt = {
        id: 'PN' + Date.now(),
        createdBy: getCurrentUser(),
        supplier: supplierInfo ? supplierInfo.username : (supplierUser || ''),
        supplierCompany: supplierInfo ? supplierInfo.company || '' : '',
        time: new Date().toISOString(),
        timeDisplay: new Date().toLocaleString(),
        items: JSON.parse(JSON.stringify(__currentReceiptItems))
    };

    const receipts = getWarehouseReceipts();
    receipts.push(receipt);
    setWarehouseReceipts(receipts);

    const warehouse = getWarehouseStock();
    receipt.items.forEach(it => {
        const w = warehouse.find(s => s.name.toLowerCase() === it.name.toLowerCase());
        if (w) w.qty += it.qty; else warehouse.push({ name: it.name, qty: it.qty });
    });
    setWarehouseStock(warehouse);

    __currentReceiptItems = [];
    renderCurrentReceiptItems();
    renderWarehouse();
    renderInventory();
    renderReceipts();

    const noteEl = document.getElementById('receipt-notification');
    if (noteEl) { noteEl.style.color = '#43a047'; noteEl.textContent = 'Tạo phiếu nhập kho thành công! Kho đã được cập nhật.'; }
}

function renderReceipts() {
    const div = document.getElementById('warehouse-receipts-list');
    if (!div) return;
    const receipts = getWarehouseReceipts().slice().reverse();
    if (receipts.length === 0) { div.innerHTML = '<i>Chưa có phiếu nhập kho nào.</i>'; return; }
    div.innerHTML = receipts.map(r => {
        const itemsHtml = r.items.map(i => `${escapeHtml(i.name)} x ${i.qty}`).join('<br>');
        return `<div style="border:1px solid #ddd;padding:8px;margin-bottom:8px;border-radius:6px;background:#fff;">
            <b>Phiếu:</b> ${escapeHtml(r.id)} | <b>Nhà cung cấp:</b> ${escapeHtml(r.supplier || '---')} ${r.supplierCompany ? '(' + escapeHtml(r.supplierCompany) + ')' : ''} | <b>Thời gian:</b> ${escapeHtml(r.timeDisplay)}
            <div style="margin-top:6px;">${itemsHtml}</div>
        </div>`;
    }).join('');
}

// --- Profile management ---
function fillProfileForm() {
    const user = getUsers().find(u => u.username === getCurrentUser());
    if (!user) return;
    document.getElementById('profile-username').value = user.username;
    document.getElementById('profile-email').value = user.email || '';
    const profileCompany = document.getElementById('profile-company');
    if (user.role === 'supplier') { if (profileCompany) { profileCompany.style.display = 'block'; profileCompany.value = user.company || ''; } } else { if (profileCompany) { profileCompany.style.display = 'none'; profileCompany.value = ''; } }
    document.getElementById('profile-old-password').value = '';
    document.getElementById('profile-new-password').value = '';
    document.getElementById('profile-new-password2').value = '';
    document.getElementById('profile-notification').textContent = '';
}

function changeProfile() {
    const username = (document.getElementById('profile-username').value || '').trim();
    const email = (document.getElementById('profile-email').value || '').trim().toLowerCase();
    const company = document.getElementById('profile-company') ? (document.getElementById('profile-company').value || '').trim() : '';
    const oldPass = document.getElementById('profile-old-password').value || '';
    const newPass = document.getElementById('profile-new-password').value || '';
    const newPass2 = document.getElementById('profile-new-password2').value || '';
    const notifyEl = document.getElementById('profile-notification');

    let users = getUsers();
    let userIdx = users.findIndex(u => u.username === getCurrentUser());
    if (userIdx === -1) { if (notifyEl) notifyEl.textContent = 'Không tìm thấy tài khoản!'; return; }
    let user = users[userIdx];

    if (!oldPass) { if (notifyEl) notifyEl.textContent = 'Nhập mật khẩu cũ!'; return; }
    if (user.password !== oldPass) { if (notifyEl) notifyEl.textContent = 'Mật khẩu cũ không đúng!'; return; }

    if (!username) { if (notifyEl) notifyEl.textContent = 'Tên đăng nhập không được bỏ trống!'; return; }
    if (!email || !isValidEmail(email)) { if (notifyEl) notifyEl.textContent = 'Email không hợp lệ!'; return; }

    if (users.find((u,i)=>u.username===username && i!==userIdx)) { if (notifyEl) notifyEl.textContent = 'Tên đăng nhập đã tồn tại!'; return; }
    if (users.find((u,i)=>u.email && u.email.toLowerCase()===email && i!==userIdx)) { if (notifyEl) notifyEl.textContent = 'Email đã được đăng ký!'; return; }

    if (newPass || newPass2) {
        if (newPass.length < 4) { if (notifyEl) notifyEl.textContent = 'Mật khẩu mới quá ngắn!'; return; }
        if (newPass !== newPass2) { if (notifyEl) notifyEl.textContent = 'Nhập lại mật khẩu không khớp!'; return; }
        user.password = newPass;
    }

    user.username = username;
    user.email = email;
    if (user.role === 'supplier') user.company = company;

    users[userIdx] = user;
    setUsers(users);
    setCurrentUser(username);
    if (notifyEl) { notifyEl.style.color = '#43a047'; notifyEl.textContent = 'Cập nhật thành công!'; setTimeout(()=>{ notifyEl.textContent = ''; }, 2000); }
}

// --- Initial render ---
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    renderProductsAdmin();
    renderInventory();
    renderWarehouse();
    renderReceipts();
    renderCurrentReceiptItems();
    populateReceiptSupplierSelect();
});