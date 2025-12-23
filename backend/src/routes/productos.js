// Importamos express y el modelo Producto
import express from 'express';
import Producto from '../models/Producto.js';

// Creamos un router de express el cual nos permitira definir las rutas relacionadas a productos.
const router = express.Router();


// --- GET ---
// GET /api/productos --> Listar todos los productos
router.get('/', async function (req, res)  {
    try {
        const productos = await Producto.findAll();
        res.json(productos);
    } catch (error) {
        console.error('Error al obtener los productos:', error);
        res.status(500).json({ error: 'Error al obtener los productos' });
    }
});

// GET /api/productos/:id --> Obtener un producto por su ID
router.get('/:id', async function (req, res) {
    const { id } = req.params;
    try {
        const producto = await Producto.findByPk(id);
        producto ? res.json(producto) : res.status(404).json({ error: 'Producto no encontrado' });
    } catch (error) {
        console.error('Error al obtener el producto:', error);
        res.status(500).json({ error: 'Error al obtener el producto' });
    }
});


// --- POST ---
// POST /api/productos --> Crear un nuevo producto
// body esperado: { nombre, precio, stock, estado } => {"nombre": "P", "precio": 100,...}
router.post('/', async function (req, res) {
    try{
        const nuevoProducto = await Producto.create(req.body);
        res.status(201).json(nuevoProducto);
    } catch (error) {
        console.error('Error al crear el producto:', error);
        res.status(500).json({ error: 'Error al crear el producto' });
    }
});

// --- PUT ---
// PUT /api/productos/:id --> Actualizar un producto existente
router.put('/:id', async function (req, res) {
    try {
        const producto = await Producto.findByPk(req.params.id);
        if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
        await producto.update(req.body);
        res.json(producto);

    } catch (error) {
        console.error('Error al actualizar el producto:', error);
        res.status(500).json({ error: 'Error al actualizar el producto' });
    }
});

// --- DELETE ---
// DELETE /api/productos/:id --> Eliminar un producto
router.delete('/:id', async function (req, res) {
    try {
        const producto = await Producto.findByPk(req.params.id);
        if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
        await producto.destroy();
        res.status(204).end(); // Responder con 204 No Content
    } catch(error) {
        console.error('Error al eliminar el producto:', error);
        res.status(500).json({ error: 'Error al eliminar el producto' });
    }
});


export default router;
