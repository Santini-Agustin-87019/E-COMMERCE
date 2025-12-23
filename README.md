# E-COMMERCE SIMPLE

## Descripción

Este es un proyecto de e-commerce simple que incluye un backend construido con Node.js, Express y Sequelize (utilizando SQLite como base de datos) y un frontend desarrollado con HTML, CSS y JavaScript puro. La aplicación permite gestionar productos, clientes y pedidos, ofreciendo una interfaz básica para interactuar con el sistema.

## Estructura del Proyecto

El proyecto está organizado de la siguiente manera:

### Backend

```
backend/
├── README.md
├── package.json          # Archivo de configuración del proyecto Node.js
├── data/
│   └── db.sqlite         # Archivo de base de datos SQLite
└── src/
    ├── app.js            # Arranque Express
    ├── seed.js           # Datos iniciales para pruebas
    ├── config/
    │   └── db.js         # Conexión Sequelize
    ├── models/           # Modelos Sequelize
    │   ├── index.js
    │   ├── Cliente.js
    │   ├── Producto.js
    │   ├── Pedido.js
    │   └── ItemPedido.js
    └── routes/           # Definición de rutas
        ├── clientes.js
        ├── productos.js
        └── pedidos.js
```

### Frontend

```
frontend/
├── index.html            # Página principal
├── css/
│   └── styles.css        # Estilos CSS
└── js/
    ├── app.js            # Punto de entrada
    ├── api.js            # Funciones fetch para el backend
    └── ui.js             # Render dinámico de vistas/tablas
```

## Requisitos Previos

- Node.js y npm instalados
- Con npm instalar las dependencias del backend:
  - `cd backend `
  - `npm install sequelize sqlite3 express`
  - `npm install --save-dev nodemon`

# 1 . Estructura de Carpetas y Dependencias

1. **Configuración del Backend**:
   - Cree en entorno de trabajo con Node.js.
   - Instale Sequelize, SQLite3, Express en la carpeta backend.
   - Instale nodemon como dependencia de desarrollo para reiniciar el servidor automáticamente durante el desarrollo.
   - Agregue un script en el `package.json` para iniciar el servidor con nodemon.
   - Agregue un script en el `package.json` para iniciar el servidor con node.
2. **Configuracion del Frontend**:
   - Cree la estructura de carpetas para el frontend con HTML, CSS y JS.

# 2. Backend (Configuarar BD, Modelos , Rutas y Transcaciones para CRUD)

1. **Configuracion de la Base de Datos con Sequelize**:

   - Connfiguere `db.js` para conectar con SQLite.
   - ```javascript
     const { Sequelize } = require("sequelize");
     const sequelize = new Sequelize({
       dialect: "sqlite",
       storage: "./data/db.sqlite",
     });
     module.exports = sequelize;
     ```

2. **Definición de Modelos**:

   - Defini los modelos de `Producto`, `Cliente`, `Pedido` y `ItemPedido` con sus atributos en sus respectivos archivos en la carpeta `models`.
   - Estableci las relaciones entre los modelos es un archivo diferente llamado `index.js` en la carpeta `models`.
   - Luego de hacer todo esto, le pedi a Copilot que me buscara algun error en los modelos y en las asociaciones. Esto me ayudo porque tube un error de tipeo.

3. **Configuramos APP.JS**:

   - Importe las rutas y los modelos.
   - Configure `app.js` para iniciar un servidor Express y sincronizar los modelos con la base de datos.
   - Ademas de eso configure Middlewares como `express.json()` para parsear JSON y `cors()` para manejar solicitudes de diferentes orígenes.

4. **Definición de Rutas**:

   - Cree rutas para cada modelo en la carpeta `routes` para manejar las operaciones CRUD. Son las siguientes:
     - `routes/productos.js`
     - `routes/clientes.js`
     - `routes/pedidos.js`
   - Cada ruta maneja las operaciones CRUD utilizando los modelos definidos.

5. **Manejo de Errores**:

   - Agregue middleware para manejar errores y respuestas 404 en `app.js`. (aunque no entendi muy bien como)

6. **Levantamos el Servidor en el PORT 3000**:

   - Finalmente levante el servidor en el puerto 3000 y verifique que todo funcione correctamente.
   - ```javascript
     const PORT = 3000;
     sequelize
       .sync()
       .then(() => {
         app.listen(PORT, () => {
           console.log(`Servidor corriendo en http://localhost:${PORT}`);
         });
       })
       .catch((err) => {
         console.error("Error al sincronizar la base de datos:", err);
       });
     ```
   - Verifique que el servidor este corriendo correctamente y que la base de datos se haya sincronizado sin errores. para eso agregue un `app.get('/')` que me devolviera un json con un mensaje, timestamp y uptime.

7. **Configuramos el CRUD o los routes**:
   - Importamos express y el modelo correspondiente en cada archivo de rutas.
   - Cree un router de express el cual nos permitira definir las rutas relacionadas a cada modelo.
     `const router = express.Router();`
   - Defini las rutas para las operaciones CRUD (Crear, Leer, Actualizar, Eliminar) utilizando los métodos HTTP adecuados (GET, POST, PUT, DELETE).
   - Exporte todos los routers para usarlos en `app.js`.
   - Cree un archivo `seed.js` para poblar la base de datos con datos iniciales para pruebas.
   - Tuve algunos problemas con las asociaciones y los includes, pero despues de varios intentos y con una excesiba ayuda de Copilot logre solucionarlo, logro solucionarlo.

# 3. Frontend (HTML, CSS y JS)

1. **Estructura HTML**:

   - Cree un archivo `index.html` con la estructura básica de HTML.
   - Agregue enlaces a los archivos CSS y JS. Ademas de eso agrege Bootstrap para mejorar el diseño.
   - Cree una barra de navegacion y el contenido principal de la aplicacion.
   - ademas agregue un carrito lateral que se despliega al hacer click en un boton.

2. **Estilos CSS**:
   - Cree un archivo `styles.css` para estilos personalizados.
   - Y agregue muy pocos estilos ya que use Bootstrap.
3. **JavaScript**:
   - Cree un archivo `api.js` para manejar las llamadas a la API del backend (encapsula las llamadas del backend).
     - `fetchProductos`: Obtiene la lista de productos.
     - `fetchClientes`: Obtiene la lista de clientes.
     - `fetchCrearPedido`: Crea un nuevo pedido.
   - Cree un archivo `ui.js` para manejar la interfaz de usuario (renderiza las vistas). Osea todo lo que ve el usuario. Con renderizar me refiero a que crea dinamicamente los elementos HTML y los agrega al DOM.
     - `renderProductos`: Renderiza la lista de productos en la interfaz.
     - `renderCarrito`: Renderiza el carrito de compras.
     - `showToast`: Muestra mensajes emergentes (toasts) para notificaciones.
     - `formatMoney`: Formatea números como moneda.
   - Cree un archivo `app.js` como punto de entrada de la aplicación.
     - Importa las funciones de `api.js` y `ui.js`.
