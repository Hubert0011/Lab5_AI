const pool = require("../../db/mysql");

const SORT = {
  fullName: "full_name",
  city: "city",
  year: "year",
  createdAt: "created_at"
};

async function findAll({ city, fieldOfStudy, page = 1, limit = 10, sortBy, order = "asc" } = {}) {
  const conditions = [];
  const params = [];

  if (city) {
    conditions.push("city = ?");
    params.push(city);
  }

  if (fieldOfStudy) {
    conditions.push("field_of_study = ?");
    params.push(fieldOfStudy);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const sortColumn = SORT[sortBy] || "full_name";
  const sortDirection = order === "desc" ? "DESC" : "ASC";
  const offset = (page - 1) * limit;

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
    [...params, String(limit), String(offset)]
  );

  return {
    items: rows,
    total: Number(countRows[0].total)
  };
}

async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT id, full_name, email, city, field_of_study, year, active, created_at
     FROM students
     WHERE id = ?`,
    [id]
  );
  return rows[0] ?? null;
}

async function create({ fullName, email, city, fieldOfStudy, year, active = true }) {
  const [result] = await pool.execute(
    `INSERT INTO students (full_name, email, city, field_of_study, year, active)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [fullName, email, city, fieldOfStudy, year, active]
  );
  return findById(result.insertId);
}

async function update(id, { fullName, email, city, fieldOfStudy, year, active = true }) {
  const [result] = await pool.execute(
    `UPDATE students
     SET full_name = ?, email = ?, city = ?, field_of_study = ?, year = ?, active = ?
     WHERE id = ?`,
    [fullName, email, city, fieldOfStudy, year, active, id]
  );
  return result.affectedRows === 1;
}

async function updatePartial(id, data) {
  const columns = {
    fullName: "full_name",
    email: "email",
    city: "city",
    fieldOfStudy: "field_of_study",
    year: "year",
    active: "active"
  };

  const entries = Object.entries(data).filter(([key]) => key in columns);
  if (entries.length === 0) return false;

  const setClause = entries.map(([key]) => `${columns[key]} = ?`).join(", ");
  const values = entries.map(([, value]) => value);

  const [result] = await pool.execute(
    `UPDATE students SET ${setClause} WHERE id = ?`,
    [...values, id]
  );
  return result.affectedRows === 1;
}

async function remove(id) {
  const [result] = await pool.execute("DELETE FROM students WHERE id = ?", [id]);
  return result.affectedRows === 1;
}

module.exports = { findAll, findById, create, update, updatePartial, remove };