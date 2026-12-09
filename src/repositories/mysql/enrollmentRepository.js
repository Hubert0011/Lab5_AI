const pool = require("../../db/mysql");

async function findCoursesByStudent(studentId) {
  const [rows] = await pool.execute(
    `SELECT
       s.id,
       s.full_name AS fullName,
       c.name AS courseName,
       c.ects,
       e.grade
     FROM enrollments e
     JOIN students s ON s.id = e.student_id
     JOIN courses c ON c.id = e.course_id
     WHERE s.id = ?
     ORDER BY c.name`,
    [studentId]
  );
  return rows;
}

async function enrollStudent(studentId, courseId) {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();
    const [studentRows] = await conn.execute(
      "SELECT id, full_name FROM students WHERE id = ? FOR UPDATE",
      [studentId]
    );
    if (studentRows.length === 0) {
      throw new Error("STUDENT_NOT_FOUND");
    }
    const [courseRows] = await conn.execute(
      "SELECT id, name, ects FROM courses WHERE id = ?",
      [courseId]
    );
    if (courseRows.length === 0) {
      throw new Error("COURSE_NOT_FOUND");
    }

    const [ectsRows] = await conn.execute(
      `SELECT COALESCE(SUM(c.ects), 0) AS currentEcts
       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
       WHERE e.student_id = ?`,
      [studentId]
    );

    const currentEcts = Number(ectsRows[0].currentEcts);
    const newCourseEcts = Number(courseRows[0].ects);

    if (currentEcts + newCourseEcts > 30) {
      throw new Error(`ECTS_LIMIT_EXCEEDED: Aktualnie ${currentEcts} ECTS, kurs wymaga ${newCourseEcts} ECTS (limit 30).`);
    }


    await conn.execute(
      "INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)",
      [studentId, courseId]
    );

    
    await conn.execute(
      "INSERT INTO audit_log (action, details) VALUES (?, ?)",
      [
        "ENROLL_STUDENT",
        `Zapisano studenta ID=${studentId} (${studentRows[0].full_name}) na kurs ID=${courseId} (${courseRows[0].name})`
      ]
    );

    await conn.commit();
    return {
      studentId,
      courseId,
      totalEctsAfter: currentEcts + newCourseEcts
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { findCoursesByStudent, enrollStudent };