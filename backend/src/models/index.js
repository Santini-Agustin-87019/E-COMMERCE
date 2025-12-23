// Dentro de este archivo index.js, importamos y asociamos los modelos definidos en otros archivos
import sequelize from "../config/db.js";
import ItemPedido from "./ItemPedido.js";
import Pedido from "./Pedido.js";
import Producto from "./Producto.js";
import Cliente from "./Cliente.js";

// Definicion de las relaciones entre los modelos

// Un cliente puede tener MUCHOS PEDIDOS y un pedido pertenece a UN CLIENTE
// Relacion Uno a Muchos (1:N) entre Cliente y Pedido
Cliente.hasMany(Pedido, { foreignKey: 'clienteId', as: 'pedidos' });
Pedido.belongsTo(Cliente, { foreignKey: 'clienteId', as: 'cliente' });

// Un pedido puede tener MUCHOS ITEMS y un item pertenece a UN PEDIDO
// Relacion Uno a Muchos (1:N) entre Pedido e ItemPedido
Pedido.hasMany(ItemPedido, { foreignKey: 'pedidoId', as: 'items' });
ItemPedido.belongsTo(Pedido, { foreignKey: 'pedidoId', as: 'pedido' });

// Un producto puede tener MUCHOS ITEMS y un item pertenece a UN PRODUCTO
// Relacion Uno a Muchos (1:N) entre Producto e ItemPedido
Producto.hasMany(ItemPedido, { foreignKey: 'productoId', as: 'items' });
ItemPedido.belongsTo(Producto, { foreignKey: 'productoId', as: 'producto' });

export default {sequelize, Cliente, Pedido, ItemPedido, Producto};
