const { body, param, validationResult } = require("express-validator");
const ApiError = require("../errors/ApiError");

function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((e) =>
    e.type === "unknown_fields"
      ? { field: e.fields.map((f) => f.path).join(","), message: "Pole spoza kontraktu API" }
      : { field: e.path, message: e.msg }
  );

  next(new ApiError(400, "Bad Request", "Niepoprawne dane wejściowe.", { errors }));
}

const idRule = param("id")
  .isInt({ min: 1 })
  .withMessage("Identyfikator musi być dodatnią liczbą całkowitą")
  .toInt();

const studentRules = [
  body("fullName")
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage("Imię i nazwisko: od 3 do 120 znaków"),
  body("email").trim().isEmail().withMessage("Niepoprawny adres e-mail"),
  body("city").trim().notEmpty().withMessage("Miasto jest wymagane"),
  body("fieldOfStudy").trim().notEmpty().withMessage("Kierunek jest wymagany"),
  body("year")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rok musi należeć do zakresu 1-5")
    .toInt(),
  body("active")
    .optional()
    .isBoolean({ strict: true })
    .withMessage("Pole active musi być wartością logiczną")
];

const studentPatchRules = [
  body("fullName")
    .optional()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage("Imię i nazwisko: od 3 do 120 znaków"),
  body("email").optional().trim().isEmail().withMessage("Niepoprawny adres e-mail"),
  body("city").optional().trim().notEmpty().withMessage("Miasto nie może być puste"),
  body("fieldOfStudy").optional().trim().notEmpty().withMessage("Kierunek nie może być pusty"),
  body("year")
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage("Rok musi należeć do zakresu 1-5")
    .toInt(),
  body("active")
    .optional()
    .isBoolean({ strict: true })
    .withMessage("Pole active musi być wartością logiczną")
];

module.exports = {
  validate,
  idRule,
  studentRules,
  studentPatchRules
};