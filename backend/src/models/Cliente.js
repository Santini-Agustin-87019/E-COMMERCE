import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

// Definicion del modelo Cliente
const Cliente = sequelize.define('Cliente', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    nombre: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    barrio: {
        type: DataTypes.STRING,
        allowNull: true
    }
},{
    tableName: 'clientes', // Nombre de la tabla en la base de datos 
    timestamps: false // Desactiva la creación automática de campos 'createdAt' y 'updatedAt'
});

export default Cliente;