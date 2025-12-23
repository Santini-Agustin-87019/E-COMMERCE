// Definimos una constante BASE que contiene la URL base del servidor backend.
// En este caso, el backend está corriendo localmente en el puerto 3000, dentro del path /api.
const BASE = 'http://localhost:3000/api';

// ------------------------------------------------------
// FUNCION: fetchProductos
// ------------------------------------------------------
// Esta función asincrónica solicita al backend la lista de productos disponibles.
// Hace una petición GET al endpoint `${BASE}/productos`. `http://localhost:3000/api/productos`
// Si la respuesta no es correcta (res.ok es false), lanza un error.
// Si la respuesta es correcta, convierte el resultado a JSON y lo retorna.
export async function fetchProductos() {
    // Realiza la petición HTTP GET al endpoint de productos.
    const res = await fetch(`${BASE}/productos`);

    // Verifica si la respuesta fue exitosa (códigos 200–299).
    // Si no lo fue, lanza un error que puede ser capturado por quien llame a la función.
    if (!res.ok) throw new Error("Error al obtener productos");

    // Convierte la respuesta a formato JSON y la devuelve.
    return res.json();
}

// ------------------------------------------------------
// FUNCION: fetchClientes
// ------------------------------------------------------
// Esta función intenta obtener la lista de clientes desde el backend.
// IMPORTANTE: el comentario aclara que el endpoint de clientes no fue implementado,
// ya que el enunciado del trabajo no lo requería.
// Si existiera, funcionaría igual que fetchProductos.
export async function fetchClientes() {
    // Realiza la petición HTTP GET al endpoint de clientes.
    const res = await fetch(`${BASE}/clientes`);

    // Verifica si la respuesta fue exitosa.
    if (!res.ok) throw new Error("Error al obtener clientes");

    // Convierte la respuesta a JSON y la devuelve.
    return res.json();
}

// ------------------------------------------------------
// FUNCION: fetchCrearPedido
// ------------------------------------------------------
// Esta función se utiliza para crear un nuevo pedido en el backend.
// Recibe un objeto `pedido` con el siguiente formato:
// {
//   "clienteId": 1,
//   "items": [
//     { "productoId": 1, "cantidad": 2 },
//     { "productoId": 2, "cantidad": 1 }
//   ]
// }
// Envía ese objeto al backend mediante una petición POST a `${BASE}/pedidos`
// con el cuerpo en formato JSON.
export async function fetchCrearPedido(pedido) {
    // Se realiza una petición HTTP POST al endpoint de pedidos.
    // Se especifican los headers y se envía el cuerpo en formato JSON.
    const res = await fetch(`${BASE}/pedidos`, {
        method: 'POST',                                     // Define el método HTTP
        headers: { 'Content-Type': 'application/json' },    // Indica que se enviará JSON
        body: JSON.stringify(pedido)                        // Convierte el objeto pedido a cadena JSON
    });

    // Se intenta leer la respuesta del servidor como JSON,
    // incluso si hubo un error, para poder extraer mensajes de error detallados.
    const data = await res.json();

    // Si la respuesta no fue exitosa (por ejemplo, código 400 o 500):
    if (!res.ok){
        // Intenta obtener un mensaje de error desde la respuesta.
        // Puede venir en la propiedad `message` o dentro de un array `errors`.
        // Si no hay ninguno, usa un mensaje genérico.
        const msg = data && (data.message || (data.errors && data.errors.join(', '))) || 'Error creando pedido';
        
        // Lanza un error con el mensaje obtenido.
        throw new Error(msg);
    }

    // Si todo salió bien, devuelve la respuesta del backend (ya en formato JSON).
    return data;
}
