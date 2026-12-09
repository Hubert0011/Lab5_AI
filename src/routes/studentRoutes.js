const express = require("express");
const studentController = require("../controllers/studentController");
const { validateIdParam } = require("../middlewares/validateStudent");

const router = express.Router();

router.get("/", studentController.getStudents);
router.get("/:id", validateIdParam, studentController.getStudentById);
router.get("/:id/courses", validateIdParam, studentController.getStudentCourses);

module.exports = router;