import express from "express";
import Cliente from "../models/Cliente.js";

const router = express.Router();

// GET /api/clientes - Obtener todos los clientes
router.get("/", async (req, res) => {
  try {
    const clientes = await Cliente.findAll({
      order: [["nombre", "ASC"]], // Ordenar por nombre alfabéticamente
    });

    res.json({
      success: true,
      data: clientes,
      count: clientes.length,
    });
  } catch (error) {
    console.error("Error al obtener clientes:", error);
    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      error: error.message,
    });
  }
});

// GET /api/clientes/:id - Obtener un cliente por ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Validar que el ID sea un número
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "El ID debe ser un número válido",
      });
    }

    const cliente = await Cliente.findByPk(id);

    if (!cliente) {
      return res.status(404).json({
        success: false,
        message: "Cliente no encontrado",
      });
    }

    res.json({
      success: true,
      data: cliente,
    });
  } catch (error) {
    console.error("Error al obtener cliente:", error);
    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      error: error.message,
    });
  }
});

// POST /api/clientes - Crear un nuevo cliente
router.post("/", async (req, res) => {
  try {
    const { nombre, email, barrio } = req.body;

    // Validaciones básicas
    if (!nombre || !email) {
      return res.status(400).json({
        success: false,
        message: "Nombre y email son requeridos",
      });
    }

    // Verificar si el email ya existe
    const clienteExistente = await Cliente.findOne({
      where: { email },
    });

    if (clienteExistente) {
      return res.status(409).json({
        success: false,
        message: "Ya existe un cliente con ese email",
      });
    }

    // Crear el cliente
    const nuevoCliente = await Cliente.create({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      barrio: barrio ? barrio.trim() : null,
    });

    res.status(201).json({
      success: true,
      message: "Cliente creado exitosamente",
      data: nuevoCliente,
    });
  } catch (error) {
    console.error("Error al crear cliente:", error);

    // Manejar errores de validación de Sequelize
    if (error.name === "SequelizeValidationError") {
      const errores = error.errors.map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: "Errores de validación",
        errors: errores,
      });
    }

    // Manejar error de email duplicado
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "Ya existe un cliente con ese email",
      });
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      error: error.message,
    });
  }
});

// PUT /api/clientes/:id - Actualizar un cliente
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, barrio } = req.body;

    // Validar que el ID sea un número
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "El ID debe ser un número válido",
      });
    }

    // Validaciones básicas
    if (!nombre || !email) {
      return res.status(400).json({
        success: false,
        message: "Nombre y email son requeridos",
      });
    }

    // Verificar si el cliente existe
    const cliente = await Cliente.findByPk(id);
    if (!cliente) {
      return res.status(404).json({
        success: false,
        message: "Cliente no encontrado",
      });
    }

    // Verificar si el email ya existe (excluyendo el cliente actual)
    const clienteConEmail = await Cliente.findOne({
      where: {
        email: email.trim().toLowerCase(),
        id: { [Op.ne]: id }, // Op.ne = "not equal"
      },
    });

    if (clienteConEmail) {
      return res.status(409).json({
        success: false,
        message: "Ya existe otro cliente con ese email",
      });
    }

    // Actualizar el cliente
    await cliente.update({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      barrio: barrio ? barrio.trim() : null,
    });

    res.json({
      success: true,
      message: "Cliente actualizado exitosamente",
      data: cliente,
    });
  } catch (error) {
    console.error("Error al actualizar cliente:", error);

    if (error.name === "SequelizeValidationError") {
      const errores = error.errors.map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: "Errores de validación",
        errors: errores,
      });
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      error: error.message,
    });
  }
});

// DELETE /api/clientes/:id - Eliminar un cliente
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Validar que el ID sea un número
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "El ID debe ser un número válido",
      });
    }

    const cliente = await Cliente.findByPk(id);

    if (!cliente) {
      return res.status(404).json({
        success: false,
        message: "Cliente no encontrado",
      });
    }

    await cliente.destroy();

    res.json({
      success: true,
      message: "Cliente eliminado exitosamente",
    });
  } catch (error) {
    console.error("Error al eliminar cliente:", error);
    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      error: error.message,
    });
  }
});

export default router;
