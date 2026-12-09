function notFoundHandler(req, res) {
  res.status(404).json({
    error: "NOT_FOUND",
    message: `Nie znaleziono zasobu: ${req.method} ${req.originalUrl}`
  });
}

function errorHandler(err, req, res, _next) {
  if (err && err.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      error: "DUPLICATE_EMAIL",
      message: "Student o podanym adresie e-mail już istnieje."
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      error: "INVALID_JSON",
      message: "Niepoprawny format danych JSON."
    });
  }

  console.error("Nieobsłużony błąd serwera:", err);
  res.status(500).json({
    error: "INTERNAL_SERVER_ERROR",
    message: "Wystąpił wewnętrzny błąd serwera."
  });
}

module.exports = { notFoundHandler, errorHandler };