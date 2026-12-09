function validateCreateStudent(req, res, next) {
  const { fullName, email, city, fieldOfStudy, year, active } = req.body;
  const errors = [];

  if (typeof fullName !== "string" || fullName.trim().length < 3 || fullName.trim().length > 120) {
    errors.push({ field: "fullName", message: "Imię i nazwisko musi mieć od 3 do 120 znaków." });
  }

  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    errors.push({ field: "email", message: "Podaj poprawny adres e-mail." });
  }

  if (typeof city !== "string" || !city.trim() || city.trim().length > 80) {
    errors.push({ field: "city", message: "Miasto jest wymagane (maks. 80 znaków)." });
  }

  if (typeof fieldOfStudy !== "string" || !fieldOfStudy.trim() || fieldOfStudy.trim().length > 100) {
    errors.push({ field: "fieldOfStudy", message: "Kierunek studiów jest wymagany (maks. 100 znaków)." });
  }

  const parsedYear = Number(year);
  if (!Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > 5) {
    errors.push({ field: "year", message: "Rok studiów musi być liczbą całkowitą z zakresu 1-5." });
  }

  if (active !== undefined && typeof active !== "boolean") {
    errors.push({ field: "active", message: "Pole active musi być wartością logiczną (boolean)." });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: "VALIDATION_ERROR",
      message: "Niepoprawne dane wejściowe.",
      details: errors
    });
  }

  req.body = {
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    city: city.trim(),
    fieldOfStudy: fieldOfStudy.trim(),
    year: parsedYear,
    active: active !== undefined ? active : true
  };

  next();
}

function validateUpdateStudent(req, res, next) {
  const { fullName, email, city, fieldOfStudy, year, active } = req.body;
  const errors = [];
  const sanitized = {};

  if (fullName !== undefined) {
    if (typeof fullName !== "string" || fullName.trim().length < 3 || fullName.trim().length > 120) {
      errors.push({ field: "fullName", message: "Imię i nazwisko musi mieć od 3 do 120 znaków." });
    } else {
      sanitized.fullName = fullName.trim();
    }
  }

  if (email !== undefined) {
    if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      errors.push({ field: "email", message: "Podaj poprawny adres e-mail." });
    } else {
      sanitized.email = email.trim().toLowerCase();
    }
  }

  if (city !== undefined) {
    if (typeof city !== "string" || !city.trim() || city.trim().length > 80) {
      errors.push({ field: "city", message: "Miasto nie może być puste (maks. 80 znaków)." });
    } else {
      sanitized.city = city.trim();
    }
  }

  if (fieldOfStudy !== undefined) {
    if (typeof fieldOfStudy !== "string" || !fieldOfStudy.trim() || fieldOfStudy.trim().length > 100) {
      errors.push({ field: "fieldOfStudy", message: "Kierunek nie może być pusty (maks. 100 znaków)." });
    } else {
      sanitized.fieldOfStudy = fieldOfStudy.trim();
    }
  }

  if (year !== undefined) {
    const parsedYear = Number(year);
    if (!Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > 5) {
      errors.push({ field: "year", message: "Rok studiów musi być liczbą całkowitą z zakresu 1-5." });
    } else {
      sanitized.year = parsedYear;
    }
  }

  if (active !== undefined) {
    if (typeof active !== "boolean") {
      errors.push({ field: "active", message: "Pole active musi być wartością logiczną (boolean)." });
    } else {
      sanitized.active = active;
    }
  }

  if (Object.keys(sanitized).length === 0 && errors.length === 0) {
    return res.status(400).json({
      error: "VALIDATION_ERROR",
      message: "Brak pól do aktualizacji."
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: "VALIDATION_ERROR",
      message: "Niepoprawne dane wejściowe.",
      details: errors
    });
  }

  req.body = sanitized;
  next();
}

function validateIdParam(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "INVALID_ID",
      message: "Identyfikator musi być dodatnią liczbą całkowitą."
    });
  }
  req.studentId = id;
  next();
}

module.exports = {
  validateCreateStudent,
  validateUpdateStudent,
  validateIdParam
};