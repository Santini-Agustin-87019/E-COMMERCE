import express from 'express'; // importamos el framework de Express.js para crear el servidor.🟢🔴
import cors from 'cors'; // cors sirve para permitir solicitudes entre diferentes dominios
import morgan from 'morgan'; // morgan es un middleware para registrar las solicitudes HTTP en la consola

// Importar la configuración de la base de datos y los modelos.
import models from './models/index.js' // conexion y modelos

// TODO: Descomentar cuando los routers estén implementados
import productosRouter from './routes/productos.js';
import pedidosRouter from './routes/pedidos.js';
// import clientesRouter from './routes/clientes.js';

const { sequelize } = models; // Extraer sequelize del objeto exportado

// Crear una instancia de la aplicación Express que actuará como el servidor.
const app = express();


// --- Middleware GLOBALES ---
/**
 * Un Middleware es una función que lo que hace es interceptar las peticiones que llegan al servidor antes
 * de que lleguen a las rutas definidas. 
 * Por ejemplo si queremos que todas las peticiones que lleguen al servidor se registren en la consola,
 * podemos usar un middleware como morgan que hace justamente eso.
 */
app.use(cors());            // Habilitar CORS para todas las rutas
app.use(express.json());    // Middleware para parsear JSON en el cuerpo de las peticiones
app.use(morgan('dev'));     // Usar morgan para registrar las solicitudes HTTP en la consola


// --- Rutas ---
// TODO: Descomentar cuando los routers estén implementados
app.use('/api/productos', productosRouter); // Usar el router de productos para manejar las rutas que comienzan con /api/productos
app.use('/api/pedidos', pedidosRouter);     // Usar el router de pedidos para manejar las rutas que comienzan con /api/pedidos
// app.use('/api/clientes', clientesRouter);   // Usar el router de clientes para manejar las rutas que comienzan con /api/clientes

// Ruta principal para verificar que el servidor está funcionando
app.get('/', (req, res) => {
    res.json({ 
        message: '🟢 Servidor funcionando correctamente',
        timestamp: new Date().toISOString(),
        uptime: `${Math.floor(process.uptime())} segundos`
    });
});

// --- 404 Not Found ---
// Middleware para manejar rutas no encontradas (404)
app.use((req, res, next) => {
    res.status(404).json({ message: 'Ruta no encontrada / Recurso no encontrado' });
});

// --- Middleware de manejo de errores ---
//      No entiendo esta parte
app.use((err, req, res, next) => {
    console.error(err);

    if (err.name === 'SequelizeValidationError') {
        return res.status(400).json({errors: err.errors.map(e => e.message)});
    }

    const status = err.status || 500;
    const body = { message: err.message || 'Error Interno del Servidor' };
    res.status(status).json(body);
});


// Levantamos el servidor en el puerto 3000
const PORT = 3000;
app.locals.fechaInicio = new Date(); // Guardar la fecha de inicio en las variables locales de la app
sequelize.sync()
    .then(() => {
        console.log('\n>>> 🟢 Base de datos sincronizada');
        app.listen(PORT, () => console.log(`>>> 🟢 Sitio escuchando en http://localhost:${PORT}`));
    })
    .catch(err => {
        console.error('>>> 🔴 Error al sincronizar la base de datos:', err);
        process.exit(1);
    });