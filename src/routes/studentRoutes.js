const express = require("express");
const studentController = require("../controllers/studentController");
const {
  validateCreateStudent,
  validateUpdateStudent,
  validateIdParam
} = require("../middlewares/validateStudent");

const router = express.Router();

router.get("/", studentController.getStudents);
router.get("/:id", validateIdParam, studentController.getStudentById);
router.get("/:id/courses", validateIdParam, studentController.getStudentCourses);
router.post("/", validateCreateStudent, studentController.createStudent);
router.put("/:id", validateIdParam, validateUpdateStudent, studentController.updateStudent);
router.patch("/:id", validateIdParam, validateUpdateStudent, studentController.updateStudent);
router.delete("/:id", validateIdParam, studentController.deleteStudent);

module.exports = router;