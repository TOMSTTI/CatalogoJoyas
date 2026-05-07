// State
let products = [];
let cart = [];
let isAdmin = false;
let waNumber = "5491112345678";

// Initial dummy data if localStorage is empty
const defaultProducts = [
    {
        id: "p1",
        title: "Anillo Solitario Oro 18k",
        price: 45000,
        cat: "Anillos",
        stock: 5,
        desc: "Anillo clásico solitario con circonia central.",
        image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&q=80",
        isNew: true
    },
    {
        id: "p2",
        title: "Collar Luna Llena",
        price: 32000,
        cat: "Collares",
        stock: 12,
        desc: "Collar delicado con dije de luna en plata 925 bañada en oro.",
        image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=80",
        isNew: false
    },
    {
        id: "p3",
        title: "Pulsera Eslabones",
        price: 28500,
        cat: "Pulseras",
        stock: 8,
        desc: "Pulsera de eslabones anchos dorados, tendencia 2026.",
        image: "https://images.unsplash.com/photo-1573408301185-9519f94815b7?w=600&q=80",
        isNew: false
    },
    {
        id: "p4",
        title: "Aritos Perla Clásica",
        price: 15000,
        cat: "Aritos",
        stock: 20,
        desc: "Aritos de perla de río cultivada con pasador de oro.",
        image: "https://images.unsplash.com/photo-1635767798638-3665a0a107fc?w=600&q=80",
        isNew: true
    }
];

// Initialize
function init() {
    // Load from LocalStorage
    const storedProducts = localStorage.getItem('dl_products');
    if (storedProducts) {
        products = JSON.parse(storedProducts);
    } else {
        products = [...defaultProducts];
        saveProducts();
    }

    const storedCart = localStorage.getItem('dl_cart');
    if (storedCart) cart = JSON.parse(storedCart);

    const storedWa = localStorage.getItem('dl_wa_number');
    if (storedWa) waNumber = storedWa;
    
    // Check admin session (simple sessionStorage for persistence during tab life)
    if(sessionStorage.getItem('dl_is_admin') === 'true') {
        setAdminMode(true);
    }

    renderProducts();
    updateCartCount();
    setupEventListeners();
    
    document.getElementById('config-wa').value = waNumber;
}

function saveProducts() {
    localStorage.setItem('dl_products', JSON.stringify(products));
}

function saveCart() {
    localStorage.setItem('dl_cart', JSON.stringify(cart));
}

// Rendering
function renderProducts(filterCat = 'all', searchQuery = '') {
    const grid = document.getElementById('product-grid');
    const emptyState = document.getElementById('empty-state');
    grid.innerHTML = '';
    
    let filtered = products;
    
    if (filterCat !== 'all') {
        filtered = filtered.filter(p => p.cat === filterCat);
    }
    
    if (searchQuery) {
        const q = searchQuery.toLowerCase();
        filtered = filtered.filter(p => p.title.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q));
    }

    if (filtered.length === 0) {
        emptyState.style.display = 'block';
    } else {
        emptyState.style.display = 'none';
        filtered.forEach(p => {
            const card = document.createElement('div');
            card.className = 'product-card';
            
            const formatter = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
            
            card.innerHTML = `
                ${isAdmin ? `
                <div class="admin-badge">
                    <button title="Editar" onclick="editProduct('${p.id}')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></button>
                    <button title="Eliminar" onclick="deleteProduct('${p.id}')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
                </div>
                ` : ''}
                <div class="product-image-wrapper">
                    <img src="${p.image || 'https://via.placeholder.com/400x500?text=Sin+Imagen'}" alt="${p.title}" class="product-img">
                    <div class="product-badges">
                        ${p.isNew ? '<span class="badge new">Nuevo</span>' : ''}
                        ${p.stock <= 0 ? '<span class="badge discount" style="background:#333;">Sin Stock</span>' : ''}
                    </div>
                    <div class="product-actions">
                        <button class="btn-action" onclick="addToCart('${p.id}')" ${p.stock <= 0 ? 'disabled' : ''}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                            Añadir
                        </button>
                        <button class="btn-action wa" onclick="waProductQuery('${p.id}')">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"></path></svg>
                            Consultar
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <div class="product-cat">${p.cat}</div>
                    <h3 class="product-title">${p.title}</h3>
                    <div class="product-price">${formatter.format(p.price)}</div>
                </div>
            `;
            grid.appendChild(card);
        });
    }
}

// Cart Logic
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product || product.stock <= 0) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
        if (existing.qty < product.stock) {
            existing.qty += 1;
            showToast("Cantidad actualizada en el carrito");
        } else {
            showToast("No hay más stock disponible", true);
            return;
        }
    } else {
        cart.push({ ...product, qty: 1 });
        showToast("Producto añadido al carrito");
    }
    
    saveCart();
    updateCartCount();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    renderCart();
}

function changeQty(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    const product = products.find(p => p.id === productId);
    
    const newQty = item.qty + delta;
    if (newQty <= 0) {
        removeFromCart(productId);
    } else if (newQty <= product.stock) {
        item.qty = newQty;
        saveCart();
        updateCartCount();
        renderCart();
    } else {
        showToast("Stock máximo alcanzado", true);
    }
}

function updateCartCount() {
    const count = cart.reduce((acc, item) => acc + item.qty, 0);
    document.getElementById('cart-count').innerText = count;
}

function renderCart() {
    const container = document.getElementById('cart-items');
    const totalPriceEl = document.getElementById('cart-total-price');
    container.innerHTML = '';
    
    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; color: var(--color-text-muted); margin-top:40px;">Tu carrito está vacío.</p>';
        totalPriceEl.innerText = '$0';
        return;
    }
    
    let total = 0;
    const formatter = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });

    cart.forEach(item => {
        total += item.price * item.qty;
        const el = document.createElement('div');
        el.className = 'cart-item';
        el.innerHTML = `
            <img src="${item.image}" alt="${item.title}" class="cart-item-img">
            <div class="cart-item-info">
                <div class="cart-item-title">${item.title}</div>
                <div class="cart-item-price">${formatter.format(item.price)}</div>
                <div class="cart-item-actions">
                    <button class="qty-btn" onclick="changeQty('${item.id}', -1)">-</button>
                    <span style="font-size: 0.85rem; width: 20px; text-align:center;">${item.qty}</span>
                    <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
                    <button class="remove-item" onclick="removeFromCart('${item.id}')">Eliminar</button>
                </div>
            </div>
        `;
        container.appendChild(el);
    });
    
    totalPriceEl.innerText = formatter.format(total);
}

// WhatsApp Integration
function waProductQuery(productId) {
    const p = products.find(i => i.id === productId);
    if(!p) return;
    const text = encodeURIComponent(`Hola! Me interesa la joya "${p.title}". ¿Me podrían dar más información?`);
    window.open(`https://wa.me/${waNumber}?text=${text}`, '_blank');
}

function checkoutWa() {
    if (cart.length === 0) return;
    let text = "Hola! Quiero realizar un pedido de las siguientes joyas:\n\n";
    let total = 0;
    const formatter = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
    
    cart.forEach(item => {
        text += `- ${item.qty}x ${item.title} (${formatter.format(item.price)})\n`;
        total += item.price * item.qty;
    });
    text += `\nTotal: ${formatter.format(total)}\n\nEspero su respuesta, ¡gracias!`;
    
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`, '_blank');
}

// Admin Logic
function setAdminMode(active) {
    isAdmin = active;
    sessionStorage.setItem('dl_is_admin', active);
    if(active) {
        document.body.classList.add('admin-mode');
        showToast("Modo administrador activado");
    } else {
        document.body.classList.remove('admin-mode');
        showToast("Modo administrador desactivado");
    }
    renderProducts(); // re-render to show/hide edit buttons
}

function toggleAdmin() {
    if(isAdmin) {
        openModal('modal-admin-settings');
    } else {
        const pass = prompt("Ingresa la contraseña de administrador (tip: admin123):");
        if(pass === "admin123") {
            setAdminMode(true);
        } else if (pass !== null) {
            alert("Contraseña incorrecta.");
        }
    }
}

function openAddProduct() {
    document.getElementById('form-product').reset();
    document.getElementById('prod-id').value = '';
    document.getElementById('prod-image-preview').style.display = 'none';
    document.getElementById('prod-image-preview').src = '';
    document.getElementById('prod-image-b64').value = '';
    document.getElementById('admin-modal-title').innerText = 'Nuevo Producto';
    openModal('modal-admin-product');
}

function editProduct(id) {
    const p = products.find(i => i.id === id);
    if(!p) return;
    
    document.getElementById('prod-id').value = p.id;
    document.getElementById('prod-title').value = p.title;
    document.getElementById('prod-price').value = p.price;
    document.getElementById('prod-stock').value = p.stock;
    document.getElementById('prod-cat').value = p.cat;
    document.getElementById('prod-desc').value = p.desc || '';
    document.getElementById('prod-is-new').checked = p.isNew;
    
    if(p.image) {
        document.getElementById('prod-image-preview').src = p.image;
        document.getElementById('prod-image-preview').style.display = 'block';
        document.getElementById('prod-image-b64').value = p.image;
    } else {
        document.getElementById('prod-image-preview').style.display = 'none';
    }
    
    document.getElementById('admin-modal-title').innerText = 'Editar Producto';
    openModal('modal-admin-product');
}

function deleteProduct(id) {
    if(confirm("¿Estás seguro de que quieres eliminar este producto?")) {
        products = products.filter(p => p.id !== id);
        saveProducts();
        renderProducts();
        showToast("Producto eliminado");
    }
}

function saveAdminProduct(e) {
    e.preventDefault();
    const id = document.getElementById('prod-id').value;
    
    const productData = {
        title: document.getElementById('prod-title').value,
        price: parseFloat(document.getElementById('prod-price').value),
        stock: parseInt(document.getElementById('prod-stock').value),
        cat: document.getElementById('prod-cat').value,
        desc: document.getElementById('prod-desc').value,
        isNew: document.getElementById('prod-is-new').checked,
        image: document.getElementById('prod-image-b64').value
    };

    if (id) {
        // Edit
        const idx = products.findIndex(p => p.id === id);
        if(idx !== -1) {
            products[idx] = { ...products[idx], ...productData };
            showToast("Producto actualizado");
        }
    } else {
        // Add
        productData.id = 'p_' + Date.now();
        products.unshift(productData);
        showToast("Producto creado exitosamente");
    }
    
    saveProducts();
    
    // Update current active filter view
    const activeFilter = document.querySelector('.filter-btn.active').dataset.cat;
    const searchVal = document.getElementById('search-input').value;
    renderProducts(activeFilter, searchVal);
    
    closeModal('modal-admin-product');
}

// UI Helpers
function showToast(message, isError = false) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    if(isError) toast.style.backgroundColor = 'var(--color-error)';
    
    toast.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 16 12 12 12 8"></polyline><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        ${message}
    `;
    
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        toast.style.transition = 'all 0.3s';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function openModal(id) {
    document.getElementById(id).classList.add('active');
    if (id === 'modal-cart') {
        renderCart();
    }
}

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}

// Event Listeners setup
function setupEventListeners() {
    // Filters
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const searchVal = document.getElementById('search-input').value;
            renderProducts(btn.dataset.cat, searchVal);
        });
    });

    // Search
    document.getElementById('search-input').addEventListener('input', (e) => {
        const activeFilter = document.querySelector('.filter-btn.active').dataset.cat;
        renderProducts(activeFilter, e.target.value);
    });

    // Admin & Modals
    document.getElementById('btn-admin-login').addEventListener('click', toggleAdmin);
    document.getElementById('btn-add-product').addEventListener('click', openAddProduct);
    document.getElementById('btn-cart').addEventListener('click', () => openModal('modal-cart'));
    
    // Form Submit
    document.getElementById('form-product').addEventListener('submit', saveAdminProduct);
    
    // Close modals
    document.querySelectorAll('[data-close]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            closeModal(e.currentTarget.dataset.close);
        });
    });

    // Close modal on outside click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if(e.target === overlay) {
                overlay.classList.remove('active');
            }
        });
    });
    
    // Cart checkout
    document.getElementById('btn-checkout').addEventListener('click', checkoutWa);
    
    // Floating WA General
    document.getElementById('wa-float').addEventListener('click', (e) => {
        e.preventDefault();
        window.open(`https://wa.me/${waNumber}?text=Hola!%20Me%20encanta%20su%20tienda%20y%20quiero%20hacer%20una%20consulta.`, '_blank');
    });

    // Image Upload
    const imgDropArea = document.getElementById('image-drop-area');
    const imgFile = document.getElementById('prod-image-file');
    
    imgDropArea.addEventListener('click', () => imgFile.click());
    imgFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if(!file) return;
        
        const reader = new FileReader();
        reader.onload = (ev) => {
            const b64 = ev.target.result;
            document.getElementById('prod-image-preview').src = b64;
            document.getElementById('prod-image-preview').style.display = 'block';
            document.getElementById('prod-image-b64').value = b64;
        };
        reader.readAsDataURL(file);
    });

    // Settings config
    document.getElementById('btn-save-config').addEventListener('click', () => {
        const num = document.getElementById('config-wa').value;
        if(num) {
            waNumber = num;
            localStorage.setItem('dl_wa_number', num);
            showToast("Configuración guardada");
            closeModal('modal-admin-settings');
        }
    });

    document.getElementById('btn-logout').addEventListener('click', () => {
        setAdminMode(false);
        closeModal('modal-admin-settings');
    });
}

// Start app
document.addEventListener('DOMContentLoaded', init);
