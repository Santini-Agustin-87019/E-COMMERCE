//   Importa funciones de acceso a la API (backend).
import { fetchProductos, fetchCrearPedido } from "./api.js";
// Importa funciones de UI (renderear listas, toasts, formateos).
import { renderProductos, renderCarrito, showToast, formatMoney } from "./ui.js";

// ---- Referencias a elementos del DOM (caché de nodos) ----
const productosContainer = document.getElementById('productos');     // Contenedor de cards de productos
const carritoList = document.getElementById('carrito-list');         // Contenedor de lista del carrito
const badgeCount = document.getElementById('badge-count');           // Badge con cantidad total de items
const carritoTotalEl = document.getElementById('carrito-total');     // Elemento que muestra el total $
const mensajes = document.getElementById('mensajes');                // Contenedor para toasts/mensajes

// ---- Estado en memoria de la app ----
let productos = []; // Catálogo completo obtenido del backend
let carrito = [];   // Items del carrito: [{ productoId, nombre, precioUnitario, cantidad, subtotal }]

// -----------------------------------------------------------
// INIT(): carga productos del backend y pinta la UI inicial
// -----------------------------------------------------------
async function init(){
    try {
        // Trae el catálogo desde la API (base de datos).
        productos = await fetchProductos();
        // Dibuja las cards de productos y setea el callback de "Agregar".
        renderProductos(productosContainer, productos, handleAgregar);
        // Refresca contadores, total y carrito.
        updateUI();
    } catch (error) {
        // Si falla la carga, muestra un toast de error.
        showToast(mensajes, error.message, 'danger');
    }
}

// -----------------------------------------------------------
// HANDLERS (controladores de eventos de la UI)
// -----------------------------------------------------------

// Agregar un producto al carrito (recibe { productoId, cantidad } desde la card).
function handleAgregar({productoId, cantidad}) {
    // Busca el producto en el catálogo para obtener datos (precio, nombre, stock, etc).
    const producto = productos.find(p => p.id === productoId);
    if (!producto) return showToast(mensajes, 'Producto no encontrado', 'danger');
    
    // Verifica si ya existe en el carrito para acumular cantidades.
    const existe = carrito.find(item => item.productoId === productoId);
    const precio = Number(producto.precio);

    if (existe){ 
        // Suma la cantidad y recalcula el subtotal (redondeo a 2 decimales).
        existe.cantidad += cantidad;
        existe.subtotal = Number((existe.cantidad * precio).toFixed(2));    
    } else { 
        // Crea un nuevo item en el carrito con los datos necesarios.
        carrito.push({
            productoId,
            nombre: producto.nombre,
            precioUnitario: precio,
            cantidad,
            subtotal: Number((cantidad * precio).toFixed(2))
        });
    }
    // Actualiza todos los elementos dependientes del carrito.
    updateUI();
}

// Eliminar un producto del carrito por productoId.
function handleRemove(productoId) {
    // Filtra fuera el item cuyo productoId coincide.
    carrito = carrito.filter(item => item.productoId !== productoId);
    updateUI();
}

// Cambiar la cantidad de un ítem del carrito.
function handleChangeQty(productoId, nuevaCantidad) {
    // Busca el producto para validar contra el stock.
    const producto = productos.find(p => p.id === productoId);
    if (!producto) return;

    // Busca el ítem dentro del carrito.
    const item = carrito.find(i => i.productoId === productoId);
    if (!item) return;

    // Si supera el stock disponible, informa y no aplica el cambio.
    if (nuevaCantidad > producto.stock) {
        showToast(mensajes, `No hay suficiente stock de ${producto.nombre}. Stock disponible: ${producto.stock}`, 'warning');
        return;
    }

    // Aplica cambios y recalcula subtotal.
    item.cantidad = nuevaCantidad;
    item.subtotal = Number((nuevaCantidad * item.precioUnitario).toFixed(2));
    updateUI();
}

// -----------------------------------------------------------
// updateUI(): sincroniza badge, total y re-render del carrito
// -----------------------------------------------------------
function updateUI() {
    // Actualiza la cantidad total (suma de cantidades de todos los ítems).
    const count = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    badgeCount.textContent = count;
    
    // Calcula el total acumulado y lo muestra formateado.
    const total = carrito.reduce((acc, item) => acc + item.subtotal, 0);
    carritoTotalEl.textContent = `$${formatMoney(total)}`;

    // Vuelve a dibujar la lista del carrito con sus handlers.
    renderCarrito(carritoList, carrito, handleRemove, handleChangeQty);
}

// -----------------------------------------------------------
// Checkout: confirmación de pedido
// -----------------------------------------------------------
const btnConfirmar = document.getElementById('confirmar-pedido');

// Al clickear "Confirmar pedido", valida y envía el pedido al backend.
btnConfirmar.addEventListener('click', async () => {
    // Obtiene clienteId del input del modal de checkout.
    const clienteIdInput = document.getElementById('clienteId');
    const clienteId = Number(clienteIdInput.value);
    const alertEl = document.getElementById('checkout-alert');

    // Oculta alert previo (si lo hubiera).
    alertEl.classList.add('d-none');

    // Valida que el carrito tenga al menos un item.
    if (!carrito.length){
        alertEl.className = 'alert alert-warning';
        alertEl.textContent = 'El carrito está vacío';
        alertEl.classList.remove('d-none');
        return;
    }

    // Valida que el clienteId sea un número positivo.
    if (!clienteId || clienteId <= 0) {
        alertEl.className = 'alert alert-warning';
        alertEl.textContent = 'Ingresa un cliente válido (ID).';
        alertEl.classList.remove('d-none');
        return;
    }

    // Construye el payload en el formato que espera el backend.
    const payload = {
        clienteId,
        items: carrito.map(item => ({ productoId: item.productoId, cantidad: item.cantidad }))
    };

    try {
        // Evita clicks múltiples: deshabilita y muestra estado "Procesando...".
        btnConfirmar.disabled = true;
        btnConfirmar.textContent = 'Procesando...';

        // Llama a la API para crear el pedido.
        const pedido = await fetchCrearPedido(payload);

        // Éxito: notifica, limpia el carrito y refresca stocks/listado.
        showToast(mensajes, `Pedido #${pedido.id} creado con éxito`, 'success');
        carrito = [];
        
        // Recarga productos para reflejar cambios de stock, y re-renderiza.
        productos = await fetchProductos();
        renderProductos(productosContainer, productos, handleAgregar);
        updateUI();

        // Cierra el modal de checkout (requiere Bootstrap JS cargado en la página).
        const modal = bootstrap.Modal.getInstance(document.getElementById('modalCheckout'));
        modal.hide();
        
    } catch (error) {
        // Muestra el error en el área de alertas del modal.
        const msg = error.message || 'Error al crear pedido';
        document.getElementById('checkout-alert').className = 'alert alert-danger';
        document.getElementById('checkout-alert').textContent = msg;
        document.getElementById('checkout-alert').classList.remove('d-none');    
    } finally {
        // Restablece el botón a su estado normal.
        btnConfirmar.disabled = false;
        btnConfirmar.textContent = 'Confirmar pedido';
    }
});

// -----------------------------------------------------------
// Búsqueda de productos (filter en tiempo real por nombre/descr.)
// -----------------------------------------------------------
document.getElementById('input-buscar').addEventListener('input', (e) => {
    // Toma la query en minúsculas y sin espacios en extremos.
    const q = e.target.value.trim().toLowerCase();

    // Filtra por nombre o descripción conteniendo la query.
    const filtered = productos.filter(p =>
        p.nombre.toLowerCase().includes(q) ||
        (p.descripcion || '').toLowerCase().includes(q)
    );

    // Vuelve a dibujar el grid con el subconjunto filtrado.
    renderProductos(productosContainer, filtered, handleAgregar);
});

// -----------------------------------------------------------
// Punto de entrada: inicializa la app al cargar el script
// -----------------------------------------------------------
init();
