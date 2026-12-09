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
  validateIdParam
};