export const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  if (err.name === "SequelizeValidationError") {
    return res.status(400).json({
      error: "Error de validación",
      details: err.errors.map((e) => e.message),
    });
  }

  if (err.name === "SequelizeUniqueConstraintError") {
    return res.status(400).json({
      error: "El registro ya existe",
      details: err.errors.map((e) => e.message),
    });
  }

  res.status(err.status || 500).json({
    error: err.message || "Error interno del servidor",
  });
};

