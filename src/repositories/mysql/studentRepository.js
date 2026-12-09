const pool = require("../../db/mysql");

const ALLOWED_SORT_FIELDS = {
  fullName: "full_name",
  year: "year",
  city: "city",
  createdAt: "created_at",
  id: "id"
};

async function findAll({
  search = "",
  city = "",
  fieldOfStudy = "",
  active,
  sort = "fullName",
  order = "asc",
  page = 1,
  limit = 10
} = {}) {
  const conditions = [];
  const params = [];

  if (search.trim()) {
    conditions.push("(full_name LIKE ? OR email LIKE ?)");
    const pattern = `%${search.trim()}%`;
    params.push(pattern, pattern);
  }

  if (city.trim()) {
    conditions.push("city = ?");
    params.push(city.trim());
  }

  if (fieldOfStudy.trim()) {
    conditions.push("field_of_study = ?");
    params.push(fieldOfStudy.trim());
  }

  if (active === "true" || active === true) {
    conditions.push("active = 1");
  } else if (active === "false" || active === false) {
    conditions.push("active = 0");
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const sortColumn = ALLOWED_SORT_FIELDS[sort] || "full_name";
  const sortDirection = String(order).toLowerCase() === "desc" ? "DESC" : "ASC";

  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
  const offset = (safePage - 1) * safeLimit;

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM students ${whereClause}`,
    params
  );

  const [rows] = await pool.execute(
    `SELECT id, full_name, email, city, field_of_study, year, active, created_at
     FROM students
     ${whereClause}
     ORDER BY ${sortColumn} ${sortDirection}, id ASC
     LIMIT ? OFFSET ?`,
    [...params, String(safeLimit), String(offset)]
  );

  return {
    items: rows,
    total: Number(countRows[0].total),
    page: safePage,
    limit: safeLimit
  };
}

async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT id, full_name, email, city, field_of_study, year, active, created_at
     FROM students
     WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function create({ fullName, email, city, fieldOfStudy, year, active = true }) {
  const [result] = await pool.execute(
    `INSERT INTO students (full_name, email, city, field_of_study, year, active)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [fullName, email, city, fieldOfStudy, year, active ? 1 : 0]
  );
  return findById(result.insertId);
}

async function update(id, { fullName, email, city, fieldOfStudy, year, active }) {
  const fields = [];
  const params = [];

  if (fullName !== undefined) {
    fields.push("full_name = ?");
    params.push(fullName);
  }
  if (email !== undefined) {
    fields.push("email = ?");
    params.push(email);
  }
  if (city !== undefined) {
    fields.push("city = ?");
    params.push(city);
  }
  if (fieldOfStudy !== undefined) {
    fields.push("field_of_study = ?");
    params.push(fieldOfStudy);
  }
  if (year !== undefined) {
    fields.push("year = ?");
    params.push(year);
  }
  if (active !== undefined) {
    fields.push("active = ?");
    params.push(active ? 1 : 0);
  }

  if (fields.length === 0) {
    return findById(id);
  }

  params.push(id);
  const [result] = await pool.execute(
    `UPDATE students SET ${fields.join(", ")} WHERE id = ?`,
    params
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return findById(id);
}

async function remove(id) {
  const [result] = await pool.execute("DELETE FROM students WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

module.exports = { findAll, findById, create, update, remove };