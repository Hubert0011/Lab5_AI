const pool = require("../../db/mysql");

async function findAll({ city, page = 1, limit = 10 } = {}) {
  const conditions = [];
  const params = [];

  if (city) {
    conditions.push("city = ?");
    params.push(city);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);
  const offset = (safePage - 1) * safeLimit;

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM students ${whereClause}`,
    params
  );

  const [rows] = await pool.execute(
    `SELECT id, full_name, email, city, field_of_study, year, active, created_at
     FROM students
     ${whereClause}
     ORDER BY full_name, id
     LIMIT ? OFFSET ?`,
    [...params, String(safeLimit), String(offset)]
  );

  return { items: rows, total: countRows[0].total };
}

module.exports = { findAll };