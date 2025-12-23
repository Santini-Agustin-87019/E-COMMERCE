import models from "./models/index.js";
const { sequelize, Cliente, Pedido, ItemPedido, Producto } = models;

async function seed() {
    await sequelize.sync({ force: true }); // Esto crea las tablas, borrando las previas

    // Crear algunos clientes de ejemplo
    await Cliente.bulkCreate([
        { nombre: 'Juan Perez', email:'JP@gmail.com' },
        { nombre: 'Maria Gomez', email:'MG@gmail.com'},
        { nombre: 'Carlos Lopez', email:'CL@gmail.com'},
        { nombre: 'Ana Martinez', email:'AM@gmail.com'},
        { nombre: 'Luis Rodriguez', email:'LR@gmail.com'},
        { nombre: 'Sofia Fernandez', email:'SF@gmail.com'},
        { nombre: 'Diego Sanchez', email:'DS@gmail.com'}
    ]);

    await Pedido.bulkCreate([
        { clienteId: 1 , estado: 'pendiente', total: 100.0 , fecha: new Date() },
        { clienteId: 2 , estado: 'completado', total: 250.5 , fecha: new Date() },
        { clienteId: 3 , estado: 'pendiente', total: 75.0 , fecha: new Date() },
        { clienteId: 4 , estado: 'cancelado', total: 180.0 , fecha: new Date() },
        { clienteId: 5 , estado: 'completado', total: 320.0 , fecha: new Date() },
        { clienteId: 6 , estado: 'pendiente', total: 95.5 , fecha: new Date() },
        { clienteId: 7 , estado: 'completado', total: 150.0 , fecha: new Date() },
        { clienteId: 1 , estado: 'pendiente', total: 200.0 , fecha: new Date() },
        { clienteId: 3 , estado: 'completado', total: 85.0 , fecha: new Date() },
        { clienteId: 2 , estado: 'pendiente', total: 300.0 , fecha: new Date() }
    ]);
    
    await Producto.bulkCreate([
        { nombre: 'Smartphone Samsung Galaxy', precio: 299.99, stock: 45, estado: 'disponible' },
        { nombre: 'Auriculares Bluetooth Sony', precio: 89.50, stock: 75, estado: 'disponible' },
        { nombre: 'Laptop HP Pavilion 15"', precio: 649.00, stock: 25, estado: 'disponible' },
        { nombre: 'Camiseta Nike Dri-FIT', precio: 29.99, stock: 120, estado: 'disponible' },
        { nombre: 'Cafetera Nespresso', precio: 159.90, stock: 35, estado: 'disponible' },
        { nombre: 'Libro "El Quijote"', precio: 15.50, stock: 80, estado: 'disponible' },
        { nombre: 'Mouse Gaming Logitech', precio: 45.00, stock: 60, estado: 'disponible' },
        { nombre: 'Perfume Chanel No. 5', precio: 125.00, stock: 20, estado: 'disponible' },
        { nombre: 'Zapatillas Adidas Running', precio: 89.99, stock: 55, estado: 'disponible' },
        { nombre: 'Tablet iPad Air 64GB', precio: 499.00, stock: 30, estado: 'disponible' }
    ]);

    await ItemPedido.bulkCreate([
        { pedidoId: 1, productoId: 1, cantidad: 2, precioUnitario: 10.0, subtotal: 20.0 },
        { pedidoId: 1, productoId: 2, cantidad: 1, precioUnitario: 20.0, subtotal: 20.0 },
        { pedidoId: 1, productoId: 3, cantidad: 3, precioUnitario: 15.5, subtotal: 46.5 },
        { pedidoId: 2, productoId: 4, cantidad: 5, precioUnitario: 5.0, subtotal: 25.0 },
        { pedidoId: 2, productoId: 5, cantidad: 2, precioUnitario: 12.0, subtotal: 24.0 },
        { pedidoId: 2, productoId: 6, cantidad: 4, precioUnitario: 8.0, subtotal: 32.0 },
        { pedidoId: 3, productoId: 7, cantidad: 1, precioUnitario: 25.0, subtotal: 25.0 },
        { pedidoId: 3, productoId: 8, cantidad: 2, precioUnitario: 30.0, subtotal: 60.0 },
        { pedidoId: 4, productoId: 9, cantidad: 3, precioUnitario: 18.0, subtotal: 54.0 },
        { pedidoId: 4, productoId: 10, cantidad: 1, precioUnitario: 22.0, subtotal: 22.0 },
        { pedidoId: 5, productoId: 1, cantidad: 4, precioUnitario: 10.0, subtotal: 40.0 },
        { pedidoId: 5, productoId: 3, cantidad: 2, precioUnitario: 15.5, subtotal: 31.0 },
        { pedidoId: 6, productoId: 2, cantidad: 3, precioUnitario: 20.0, subtotal: 60.0 },
        { pedidoId: 6, productoId: 4, cantidad: 6, precioUnitario: 5.0, subtotal: 30.0 },
        { pedidoId: 7, productoId: 5, cantidad: 1, precioUnitario: 12.0, subtotal: 12.0 },
        { pedidoId: 7, productoId: 7, cantidad: 2, precioUnitario: 25.0, subtotal: 50.0 },
        { pedidoId: 8, productoId: 6, cantidad: 5, precioUnitario: 8.0, subtotal: 40.0 },
        { pedidoId: 8, productoId: 9, cantidad: 1, precioUnitario: 18.0, subtotal: 18.0 },
        { pedidoId: 9, productoId: 8, cantidad: 2, precioUnitario: 30.0, subtotal: 60.0 },
        { pedidoId: 10, productoId: 10, cantidad: 3, precioUnitario: 22.0, subtotal: 66.0 }
    ]);

    console.log('Seed completado!');
    process.exit(0);
}

seed().catch(err => {
    console.error('Error durante el seed:', err);
    process.exit(1);
});

