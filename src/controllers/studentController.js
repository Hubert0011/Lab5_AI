const studentRepository = require("../repositories/mysql/studentRepository");
const enrollmentRepository = require("../repositories/mysql/enrollmentRepository");
const { toStudentDto } = require("../mappers/studentMapper");

async function getStudents(req, res, next) {
  try {
    const result = await studentRepository.findAll(req.query);
    res.json({
      items: result.items.map(toStudentDto),
      total: result.total,
      page: result.page,
      limit: result.limit
    });
  } catch (err) {
    next(err);
  }
}

async function getStudentById(req, res, next) {
  try {
    const student = await studentRepository.findById(req.studentId);
    if (!student) {
      return res.status(404).json({
        error: "STUDENT_NOT_FOUND",
        message: `Nie znaleziono studenta o ID=${req.studentId}.`
      });
    }
    res.json(toStudentDto(student));
  } catch (err) {
    next(err);
  }
}

async function getStudentCourses(req, res, next) {
  try {
    const student = await studentRepository.findById(req.studentId);
    if (!student) {
      return res.status(404).json({
        error: "STUDENT_NOT_FOUND",
        message: `Nie znaleziono studenta o ID=${req.studentId}.`
      });
    }
    const courses = await enrollmentRepository.findCoursesByStudent(req.studentId);
    res.json({
      student: toStudentDto(student),
      courses
    });
  } catch (err) {
    next(err);
  }
}

async function createStudent(req, res, next) {
  try {
    const created = await studentRepository.create(req.body);
    const dto = toStudentDto(created);
    res.status(201).location(`/api/students/${dto.id}`).json(dto);
  } catch (err) {
    next(err);
  }
}

async function updateStudent(req, res, next) {
  try {
    const updated = await studentRepository.update(req.studentId, req.body);
    if (!updated) {
      return res.status(404).json({
        error: "STUDENT_NOT_FOUND",
        message: `Nie znaleziono studenta o ID=${req.studentId}.`
      });
    }
    res.json(toStudentDto(updated));
  } catch (err) {
    next(err);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const deleted = await studentRepository.remove(req.studentId);
    if (!deleted) {
      return res.status(404).json({
        error: "STUDENT_NOT_FOUND",
        message: `Nie znaleziono studenta o ID=${req.studentId}.`
      });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getStudents,
  getStudentById,
  getStudentCourses,
  createStudent,
  updateStudent,
  deleteStudent
};