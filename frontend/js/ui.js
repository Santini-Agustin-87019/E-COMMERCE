/**
 * Este archivo contiene funciones que construyen y manipulan elementos del DOM:
 *  - Tarjetas de productos (crearCardProducto, renderProductos)
 *  - Lista del carrito (renderCarrito)
 *  - Mensajes (showToast) y utilidades (formatMoney, escapeHtml)
 * No hacen fetch ni llaman al backend: solo crean/actualizan HTML y disparan callbacks.
 */

// Crea un elemento DOM (un <div>) con una card Bootstrap que muestra:
// nombre, estado, precio, stock; input de cantidad y botón "Agregar".
export function crearCardProducto(producto, onAgregar) {
    // Crea la columna responsive que contendrá la card (grid de Bootstrap).
    const col = document.createElement('div');
    col.className = 'col-sm-6 col-md-4 col-lg-3';

    // Crea el contenedor visual del producto con estilos de card.
    const card = document.createElement('div');
    card.className = 'card product-card h-100 shadow-sm';    // <div class="card product-card h-100 shadow-sm"></div>

    // Define el HTML interno de la card (estructura y contenido del producto).
    // Usamos escapeHtml para evitar inyectar HTML accidentalmente (XSS).
    // formatMoney da formato de dos decimales al precio.
    // `mt-auto` empuja el bloque inferior al final para alinear contenido.
    card.innerHTML = `
        <div class="card-body d-flex flex-column">
            <h5 class="card-title">${escapeHtml(producto.nombre)}</h5>
            <p class="small-muted mb-2">${escapeHtml(producto.estado || '')}</p>
            <div class="mt-auto">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <div class="card-price text-primary">$${formatMoney(producto.precio)}</div>
                    <div class="small-muted">Stock: ${producto.stock}</div>
                </div>
                <div class="d-flex gap-2">
                    <input type="number" min="1" max="${producto.stock}" value="1" class="form-control form-control-sm qty-input">
                    <button class="btn btn-sm btn-outline-primary btn-agregar">Agregar</button>
                </div>
            </div>
        </div>
    `;

    // Inserta la card dentro de la columna.
    col.appendChild(card);

    // ------- Interacciones (eventos) -------

    // Obtiene el botón "Agregar" generado por innerHTML.
    const btn = card.querySelector('.btn-agregar');
    // Obtiene el input de cantidad generado por innerHTML.
    const input = card.querySelector('.qty-input');

    // Al hacer click en "Agregar": valida cantidad y llama al callback onAgregar.
    btn.addEventListener('click', () => {
        // Lee y convierte el valor del input a número entero en base 10.
        const cantidad = parseInt(input.value, 10);

        // Validaciones simples: cantidad positiva y no mayor al stock.
        if (Number.isNaN(cantidad) || cantidad <= 0) return alert('Cantidad inválida');
        if (cantidad > producto.stock) return alert('No hay suficiente stock');

        // Dispara el callback externo con la info necesaria para el carrito.
        onAgregar({ productoId: producto.id, cantidad });
    });

    // Devuelve la columna completa con la card ya armada (lista para append al DOM).
    return col;
}

// Recorre la lista de productos, crea una card por cada uno y la inserta en el contenedor.
export function renderProductos(container, productos, onAgregar) {
    // Limpia el contenedor antes de renderizar.
    container.innerHTML = '';
    
    // Para cada producto, arma la card y la agrega al DOM.
    productos.forEach(producto => {
        const elemento = crearCardProducto(producto, onAgregar);
        container.appendChild(elemento);
    });
}

// Renderiza el carrito dentro de un contenedor. Cada ítem muestra:
// nombre, precio unitario, input para cantidad, subtotal y botón "Eliminar".
export function renderCarrito(container, carrito, onRemove, onChangeQty) {
    // Limpia el contenedor antes de renderizar.
    container.innerHTML = '';

    // Si no hay items, muestra un mensaje y termina.
    if (!carrito.length) {  
        container.innerHTML = '<p class="text-muted">Carrito vacío</p>';
        return;
    }

    // Crea un contenedor tipo lista (Bootstrap list-group) para los items.
    const list = document.createElement('div');
    list.className = 'list-group';
    
    // Crea el bloque visual de cada ítem del carrito.
    carrito.forEach(item => {
        // Cada ítem es un list-group-item con layout horizontal.
        const div = document.createElement('div');
        div.className = 'list-group-item d-flex justify-content-between align-items-center';

        // Contenido del ítem: nombre, precio unitario, input de cantidad, subtotal y botón eliminar.
        // Se usa escapeHtml para nombre y formatMoney para montos.
        div.innerHTML = `
            <div>
                <div class="fw-semibold">${escapeHtml(item.nombre)}</div>
                <div class="small-muted">Precio unitario: $${formatMoney(item.precioUnitario)}</div>
            </div>
            <div class="d-flex align-items-center gap-2">
                <input type="number" min="1" value="${item.cantidad}" class="form-control form-control-sm qty-cart" style="width:70px;">
                <div>$${formatMoney(item.subtotal)}</div>
                <button class="btn btn-sm btn-danger btn-remove">Eliminar</button>
            </div>
        `;

        // -------- Eventos del ítem --------

        // Al hacer click en "Eliminar", llama al callback externo con el id del producto.
        div.querySelector('.btn-remove').addEventListener('click', () => onRemove(item.productoId));
        
        // Al cambiar la cantidad, valida y notifica el nuevo valor mediante onChangeQty.
        div.querySelector('.qty-cart').addEventListener('change', (e) => {
            const q = parseInt(e.target.value, 10);

            // Si el valor es inválido o <= 0, restaura la cantidad anterior y no continúa.
            if (Number.isNaN(q) || q <= 0) {
                e.target.value = item.cantidad; // restaura visualmente
                return;
            }

            // Llama al callback para actualizar la cantidad del producto en el carrito.
            onChangeQty(item.productoId, q); 
        });

        // Agrega el ítem a la lista.
        list.appendChild(div);
    });

    // Inserta la lista completa en el contenedor recibido.
    container.appendChild(list);
}

// Muestra una alerta Bootstrap temporal dentro del container (se autocierra a los 4s).
export function showToast(container, message, type = 'info') {
    // Crea el div de alerta con clases Bootstrap y botón de cierre.
    const div = document.createElement('div');
    div.className = `alert alert-${type} alert-dismissible fade show`;
    div.role = 'alert';
    div.innerHTML = `
        ${escapeHtml(message)}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;

    // Inserta la alerta en el contenedor.
    container.appendChild(div);

    // Programa el autocierre: quita la clase de visibilidad y remueve el elemento.
    setTimeout(() => {
        try {
            div.classList.remove('show');
            div.remove();
        } catch (error) {
            // Silencia errores si ya fue removido por el usuario.
        }
    }, 4000);
}

// Convierte un número a string con dos decimales (ej.: 12 -> "12.00").
export function formatMoney(n) {
    return Number(n).toFixed(2);
}

// Escapa caracteres especiales para evitar inyección de HTML (XSS) cuando se imprimen strings.
export function escapeHtml(str) {
    // Si es null/undefined (excepto 0), devuelve cadena vacía.
    if (!str && str !== 0) return '';

    // Convierte a string y reemplaza caracteres peligrosos por sus entidades HTML.
    return String(str)
        .replaceAll('&','&amp;')
        .replaceAll('<','&lt;')
        .replaceAll('>','&gt;')
        .replaceAll('"','&quot;')
        .replaceAll("'",'&#039;');
}
