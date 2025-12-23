import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

// Definicion del modelo ItemPedido

const ItemPedido = sequelize.define('ItemPedido', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    pedidoId:{
        type: DataTypes.INTEGER,
        allowNull: false
    },
    productoId:{
        type: DataTypes.INTEGER,
        allowNull: false
    },
    cantidad:{
        type: DataTypes.INTEGER,
        allowNull: false
    },
    precioUnitario:{
        type: DataTypes.FLOAT,
        allowNull: false
    },
    subtotal:{
        type: DataTypes.FLOAT,
        allowNull: false
    }
},{
    tableName: 'itemPedidos', // Nombre de la tabla en la base de datos
    timestamps: false // Desactiva la creación automática de campos 'createdAt' y 'updatedAt'
});

export default ItemPedido;