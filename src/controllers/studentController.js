const studentRepository = require("../repositories/mysql/studentRepository");
const enrollmentRepository = require("../repositories/mysql/enrollmentRepository");
const { toStudent } = require("../mappers/studentMapper");
const ApiError = require("../errors/ApiError");

function parseListQuery(query) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
  const sortBy = typeof query.sort === "string" ? query.sort : undefined;
  const order = query.order === "desc" ? "desc" : "asc";
  const city = typeof query.city === "string" ? query.city.trim() : undefined;
  const fieldOfStudy =
    typeof query.fieldOfStudy === "string" ? query.fieldOfStudy.trim() : undefined;

  return { page, limit, sortBy, order, city, fieldOfStudy };
}

async function getAll(req, res, next) {
  try {
    const query = parseListQuery(req.query);
    const { items, total } = await studentRepository.findAll(query);
    const pages = Math.ceil(total / query.limit);

    res.json({
      items: items.map(toStudent),
      page: query.page,
      limit: query.limit,
      total,
      pages
    });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const row = await studentRepository.findById(req.params.id);
    if (!row) {
      throw new ApiError(404, "Not Found", "Student o podanym identyfikatorze nie istnieje.");
    }
    res.json(toStudent(row));
  } catch (err) {
    next(err);
  }
}

async function getCourses(req, res, next) {
  try {
    const row = await studentRepository.findById(req.params.id);
    if (!row) {
      throw new ApiError(404, "Not Found", "Student o podanym identyfikatorze nie istnieje.");
    }
    const courses = await enrollmentRepository.findCoursesByStudent(req.params.id);
    res.json(courses);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const row = await studentRepository.create(req.body);
    const student = toStudent(row);
    res.status(201).location(`/api/v1/students/${student.id}`).json(student);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const updated = await studentRepository.update(req.params.id, req.body);
    if (!updated) {
      throw new ApiError(404, "Not Found", "Student o podanym identyfikatorze nie istnieje.");
    }
    const row = await studentRepository.findById(req.params.id);
    res.json(toStudent(row));
  } catch (err) {
    next(err);
  }
}

async function patch(req, res, next) {
  try {
    const allowed = ["fullName", "email", "city", "fieldOfStudy", "year", "active"];
    const hasValidField = Object.keys(req.body).some((key) => allowed.includes(key));

    if (!hasValidField) {
      throw new ApiError(400, "Bad Request", "Żądanie PATCH musi zawierać co najmniej jedno dozwolone pole.");
    }

    const updated = await studentRepository.updatePartial(req.params.id, req.body);
    if (!updated) {
      throw new ApiError(404, "Not Found", "Student o podanym identyfikatorze nie istnieje.");
    }
    const row = await studentRepository.findById(req.params.id);
    res.json(toStudent(row));
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const deleted = await studentRepository.remove(req.params.id);
    if (!deleted) {
      throw new ApiError(404, "Not Found", "Student o podanym identyfikatorze nie istnieje.");
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAll,
  getById,
  getCourses,
  create,
  update,
  patch,
  remove
};