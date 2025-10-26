// ==== CONFIGURACIÓN ====
const MONEDA = 'COP';
const LOCALE = 'es-CO';
const TAX_RATE = 0.00; // sin IVA

const money = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: MONEDA });

// ==== DATASET ====
const productos = [
  { id: 1, nombre: "Hoodie Black Street", precio: 120000, categoria: "Hoodies", img: "https://i.pinimg.com/736x/f6/ac/88/f6ac88bed39f4f9bd62cec44fb7aeedc.jpg" },
  { id: 2, nombre: "Hoodie Retro Gray", precio: 115000, categoria: "Hoodies", img: "https://i.pinimg.com/736x/9d/08/b5/9d08b55a7f85fba2587338cbec18abd5.jpg" },
  { id: 3, nombre: "Gorra NYC Flat", precio: 75000, categoria: "Gorras", img: "https://i.pinimg.com/736x/0d/5c/2b/0d5c2b0bde74807ebeafffb935036ee4.jpg" },
  { id: 4, nombre: "Gorra Classic White", precio: 70000, categoria: "Gorras", img: "https://i.pinimg.com/736x/e1/db/bf/e1dbbf68f9bbc83910bd6429e2ae3c33.jpg" },
  { id: 5, nombre: "Buso Oversize Storm", precio: 95000, categoria: "Busos oversize", img: "https://i.pinimg.com/474x/48/32/6d/48326d1588254d6ff596f44d8475c952.jpg" },
  { id: 6, nombre: "Buso Oversize Skyline", precio: 99000, categoria: "Busos oversize", img: "https://i.pinimg.com/736x/77/1e/b4/771eb4f1ae352fd3d940c2ad52f21ed7.jpg" }
];

// ==== REFERENCIAS ====
const elProductos = document.getElementById("productos");
const elCarrito = document.getElementById("lista-carrito");
const elSubtotal = document.getElementById("subtotal-text");
const elImpuestos = document.getElementById("impuestos-text");
const elTotal = document.getElementById("total-text");
const elCategoria = document.getElementById("categoria");
const elVaciar = document.getElementById("btn-vaciar");
const elPaypal = document.getElementById("paypal-button-container");

let carrito = new Map();

// ==== RENDER PRODUCTOS ====
function renderProductos(lista) {
  elProductos.innerHTML = "";
  lista.forEach(p => {
    const div = document.createElement("div");
    div.className = "producto";
    div.innerHTML = `
      <img src="${p.img}" alt="${p.nombre}" onerror="this.src='https://via.placeholder.com/300x300?text=StreetStyle'">
      <h3>${p.nombre}</h3>
      <p>${money.format(p.precio)}</p>
      <button data-id="${p.id}">🛒 Agregar</button>
    `;
    elProductos.appendChild(div);
  });
}
renderProductos(productos);

// ==== FILTRO ====
elCategoria.addEventListener("change", () => {
  const cat = elCategoria.value;
  const filtrados = cat === "todos" ? productos : productos.filter(p => p.categoria === cat);
  renderProductos(filtrados);
});

// ==== CARRITO ====
document.addEventListener("click", e => {
  if (e.target.matches("[data-id]")) {
    const id = +e.target.dataset.id;
    const p = productos.find(x => x.id === id);
    if (!p) return;
    const item = carrito.get(id) || { ...p, cantidad: 0 };
    item.cantidad++;
    carrito.set(id, item);
    actualizarCarrito();
  }
});

elVaciar.addEventListener("click", () => {
  if (confirm("¿Vaciar carrito?")) {
    carrito.clear();
    actualizarCarrito();
  }
});

function actualizarCarrito() {
  elCarrito.innerHTML = "";
  let subtotal = 0;
  carrito.forEach(p => {
    subtotal += p.precio * p.cantidad;
    const li = document.createElement("li");

    // li con controles (sin +/− por simplicidad; puedes ampliarlo si quieres)
    li.innerHTML = `
      <span>${p.nombre} x${p.cantidad} - ${money.format(p.precio * p.cantidad)}</span>
      <div>
        <button data-dec="${p.id}" title="Disminuir">−</button>
        <button data-inc="${p.id}" title="Aumentar">+</button>
        <button data-del="${p.id}" title="Eliminar">❌</button>
      </div>
    `;
    elCarrito.appendChild(li);
  });

  const impuestos = +(subtotal * TAX_RATE).toFixed(2);
  const total = +(subtotal + impuestos).toFixed(2);

  elSubtotal.textContent = money.format(subtotal);
  elImpuestos.textContent = money.format(impuestos);
  elTotal.textContent = money.format(total);

  localStorage.setItem("carritoStreet", JSON.stringify(Array.from(carrito.entries())));
  elPaypal.style.display = total > 0 ? "block" : "none";
  renderPayPalSimulado(total);
}

// Controls + / - / delete
document.addEventListener("click", e => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  const del = e.target.closest("[data-del]");
  if (inc) {
    const id = +inc.dataset.inc;
    const it = carrito.get(id);
    if (it) { it.cantidad++; carrito.set(id, it); actualizarCarrito(); }
  }
  if (dec) {
    const id = +dec.dataset.dec;
    const it = carrito.get(id);
    if (it) { it.cantidad--; if (it.cantidad <= 0) carrito.delete(id); else carrito.set(id, it); actualizarCarrito(); }
  }
  if (del) {
    const id = +del.dataset.del;
    carrito.delete(id); actualizarCarrito();
  }
});

function cargarCarrito() {
  const data = localStorage.getItem("carritoStreet");
  if (data) carrito = new Map(JSON.parse(data));
  actualizarCarrito();
}
cargarCarrito();

// ==== BOTÓN PAYPAL SIMULADO (sin usar la API real) ====
// Esta función crea un botón "PayPal" visual que simula un pago exitoso.
// Útil para pruebas en CodePen o cuando la integración real da errores.
function renderPayPalSimulado(total) {
  elPaypal.innerHTML = ''; // limpia contenedor
  if (total <= 0) return;

  // Si quieres intentar el botón oficial, pon window.__USE_REAL_PAYPAL = true desde consola y recarga
  const useReal = window.__USE_REAL_PAYPAL === true && window.paypal && typeof paypal.Buttons === 'function';
  if (useReal) {
    // Intentamos usar el SDK real (si está disponible y el usuario indica que lo desea)
    try {
      paypal.Buttons({
        style: { color: "gold", shape: "pill" },
        createOrder: (data, actions) => actions.order.create({
          purchase_units: [{ amount: { value: total.toFixed(2), currency_code: MONEDA } }]
        }),
        onApprove: (data, actions) => actions.order.capture().then(() => {
          alert("✅ Pago exitoso (real). ¡Gracias por tu compra StreetStyle!");
          carrito.clear(); actualizarCarrito();
        }),
        onError: (err) => {
          console.error('PayPal error:', err);
          // Si hay error con el SDK, caemos al simulador
          renderPayPalFallbackSimulated(total);
        }
      }).render("#paypal-button-container");
      return;
    } catch (e) {
      console.warn('Fallo al renderizar PayPal real, usando simulado.', e);
      // continúa y usa el simulado
    }
  }

  // Botón simulado (visual parecido a PayPal)
  renderPayPalFallbackSimulated(total);
}

function renderPayPalFallbackSimulated(total) {
  elPaypal.innerHTML = '';

  const info = document.createElement('div');
  info.style.marginBottom = '8px';
  info.style.color = '#ddd';
  info.textContent = `PAGO SIMULADO — Total: ${money.format(total)} (No se procesará dinero real)`;
  elPaypal.appendChild(info);

  const btn = document.createElement('button');
  btn.id = 'fake-paypal';
  btn.textContent = '💳 Pagar con PayPal (Simulado)';
  btn.style.background = '#ffc439';
  btn.style.border = 'none';
  btn.style.padding = '10px 16px';
  btn.style.borderRadius = '8px';
  btn.style.cursor = 'pointer';
  btn.style.fontWeight = '700';
  btn.onclick = () => {
    // Comprobación de total por si cambió
    const currentTotal = parseFloat((elTotal.textContent || '0').replace(/[^\d.-]/g,'')) || 0;
    if (currentTotal <= 0) { alert('⚠️ El carrito está vacío.'); return; }

    // Simula el proceso de pago: animación sencilla + éxito
    btn.disabled = true;
    btn.textContent = 'Procesando pago...';
    setTimeout(() => {
      alert(`✅ Pago simulado exitoso por ${money.format(currentTotal)}. ¡Gracias por tu compra StreetStyle!`);
      carrito.clear();
      actualizarCarrito();
      // restaurar texto
      btn.disabled = false;
      btn.textContent = '💳 Pagar con PayPal (Simulado)';
    }, 900); // espera 900ms para simular
  };

  elPaypal.appendChild(btn);
}

// ===== Inicial =====
renderProductos(productos);