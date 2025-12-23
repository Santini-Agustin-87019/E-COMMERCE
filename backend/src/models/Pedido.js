import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

// Definicion del modelo Pedido
const Pedido = sequelize.define('Pedido', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    clienteId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    estado: {
        type: DataTypes.STRING,
        allowNull: false
    },
    total: {
        type: DataTypes.FLOAT,
        allowNull: false,
    },
    fecha: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW 
    }
},{
    tableName: 'pedidos', // Nombre de la tabla en la base de datos
    timestamps: false // Desactiva la creación automática de campos 'createdAt' y 'updatedAt'
});

export default Pedido;