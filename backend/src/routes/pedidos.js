import express from 'express';
import Pedido from '../models/Pedido.js';
import Producto from '../models/Producto.js';
import ItemPedido from '../models/ItemPedido.js';
import sequelize from '../config/db.js';

const router = express.Router();

// --- GET ---
// GET /api/pedidos --> Listar todos los pedidos
router.get('/', async function (req, res) {

    try {
        const pedidos = await Pedido.findAll({
            include: [{
                model: ItemPedido,
                as: 'items',
                include: [{
                    model: Producto,
                    as: 'producto'
                }]
            }]
        })
        res.json(pedidos);
    } catch (error) {
        console.error('Error al obtener los pedidos:', error);
        res.status(500).json({ error: 'Error al obtener los pedidos' });
    }

});


// GET /api/pedidos/:id --> Obtener un pedido por su ID
router.get('/:id', async function (req, res) {
    try {
        const pedido = await Pedido.findByPk(req.params.id, {
            include: [{
                model: ItemPedido,
                as: 'items',
                include: [{
                    model: Producto,
                    as: 'producto'
                }]
            }]
        });

        if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado' });
        res.json(pedido);

    } catch (error) {
        console.error('Error al obtener el pedido:', error);
        res.status(500).json({ error: 'Error al obtener el pedido' });
    }
    
});

// --- POST ---
// POST /api/pedidos --> Crear un nuevo pedido + items + cliente + productos
// Lo que vine es largo y no lo entiendo tan bien
router.post('/', async function (req, res) {

    const { clienteId, estado = 'pendiente', items } = req.body;
    
    // Validaciones
    if (!clienteId || !Number.isInteger(Number(clienteId))) {
        return res.status(400).json({ message: 'clienteId es requerido y debe ser un número entero' });
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: 'El pedido debe incluir items' });
    }

/**
 * Transacciones en Sequelize
 * ----------------
 * Imagina que queres crear un pedido que incluye varios pasos:
 * 1. Crear un cliente (si no existe)
 * 2. Crear el pedido
 * 3. Crear varios items de pedido asociados a ese pedido
 * Si alguna de estas operaciones falla (por ejemplo, si no hay stock suficiente para un producto) no se quiere que
 * quede el pedido 'a medias' en la base de datos. Nosotros queremos que se guarde TODO o si algo falla, que no se guarde NADA.
 * 
 * Para manejar este tipo de situaciones, se usan las transacciones.
 * Una transaccion es un bloque de opearciones SQL que se ejecutan como una unidad atómica.
 * Todas las operaciones dentro de la transacción deben completarse con éxito; si alguna falla, se revierte todo.
 */
    
    try {
    const pedidoFinal = await sequelize.transaction(async (t) => {
        // 1) Crear pedido provisional
        const pedido = await Pedido.create(
            { clienteId: Number(clienteId), estado, total: 0 },
            { transaction: t }
        );

        let total = 0;

        // 2) Recorrer items
        for (const it of items) {
            // Validamos que 
            if (!it.productoId || !Number.isInteger(Number(it.cantidad)) || Number(it.cantidad) <= 0) {
                throw { status: 400, message: `Item inválido: ${JSON.stringify(it)}` };
            }

            // Uso de lock para evitar race conditions
            const producto = await Producto.findByPk(it.productoId, {
                transaction: t,
                lock: t.LOCK.UPDATE
            });

            if (!producto) throw { status: 400, message: `Producto ${it.productoId} no existe` };
            if (producto.stock < Number(it.cantidad)) {
                throw { status: 400, message: `Stock insuficiente para ${producto.nombre}` };
            }

            const precioUnitario = Number(producto.precio);
            const cantidad = Number(it.cantidad);
            const subtotal = Number((precioUnitario * cantidad).toFixed(2)); // guardo Number

            await ItemPedido.create({
                pedidoId: pedido.id,
                productoId: producto.id,
                cantidad,
                precioUnitario,
                subtotal
            }, { transaction: t });

            // actualizar stock
            producto.stock = producto.stock - cantidad;
            await producto.save({ transaction: t });

            total += subtotal;

    
        }

        // 3) Actualizar total del pedido (Number con 2 decimales)
        pedido.total = Number(total.toFixed(2));
        await pedido.save({ transaction: t });

        // 4) Obtener pedido con items y productos anidados
        const pedidoConItems = await Pedido.findByPk(pedido.id, {
            transaction: t,
            include: [{
                model: ItemPedido,
                as: 'items', // <-- debe coincidir con hasMany(..., as: 'items')
                include: [{
                    model: Producto,
                    as: 'producto' // <-- debe coincidir con belongsTo(..., as: 'producto')
                }]
          }]
        });

        return pedidoConItems;
    }); // si todo ok, commit automático

        res.status(201).json(pedidoFinal);
    } catch (err) {
        // err puede ser el objeto que tiramos {status, message}
        console.error('Error en POST /pedidos:', err);
        if (err && err.status && err.message) {
            return res.status(err.status).json({ message: err.message });
        }
        // Error genérico
        res.status(500).json({ message: 'Error interno del servidor al crear el pedido' });
    }
});

// --- PUT ---
// PUT /api/pedidos/:id
router.put('/:id', async function (req, res) {
    try {
        const pedido = await Pedido.findByPk(req.params.id,{
            include: [{
                model: ItemPedido,
                as: 'items',
                include: [{
                    model: Producto,
                    as: 'producto'
                }]
            }]
        });
        if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado' });
        await pedido.update(req.body);
        res.json(pedido);


    } catch (error) {
        console.error('Error al actualizar el pedido:', error);
        res.status(500).json({ error: 'Error al actualizar el pedido' });
    }
});


// --- DELETE ---
// DELETE /api/pedidos/:id --> Eliminar un pedido
router.delete('/:id', async function (req, res) {
    try {

        const pedido = await Pedido.findByPk(req.params.id);
        if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado' });
        await pedido.destroy();
        res.json({ message: 'Pedido eliminado correctamente' }); 

    } catch (error) {
        console.error('Error al eliminar el pedido:', error);
        res.status(500).json({ error: 'Error al eliminar el pedido' });
    }
});

export default router;