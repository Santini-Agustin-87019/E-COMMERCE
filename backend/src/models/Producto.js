import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

// Definicion del modelo Producto

const Producto = sequelize.define('Producto', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    nombre: {
        type: DataTypes.STRING,
        allowNull: false
    },
    precio: {
        type: DataTypes.FLOAT,
        allowNull: false
    },
    stock: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    estado: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    tableName: 'productos', // Nombre de la tabla en la base de datos 
    timestamps: false // Desactiva la creación automática de campos 'createdAt' y 'updatedAt'
});

export default Producto;