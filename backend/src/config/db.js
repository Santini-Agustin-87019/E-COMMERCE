// Configuracion de la base de datos
// En este codigo definimos la conexion a la base de datos SQLite usando Sequelize ORM
import { Sequelize } from 'sequelize';
import path from 'path';


// Esto es porque en ES Modules no tenemos __dirname por defecto y lo tenemos que definir asi
import { fileURLToPath } from 'url';
import { dirname } from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);


const sequelize = new Sequelize({
    dialect: 'sqlite',  
    storage: path.join(__dirname, '../../data/db.sqlite'),    // <-- Ruta al archivo de la base de datos SQLite
    logging: false,                                           // <-- Desactivar logging para evitar mensajes en la consola
});

export default sequelize;