const pool = require("../src/db/mysql");
const studentRepository = require("../src/repositories/mysql/studentRepository");
const enrollmentRepository = require("../src/repositories/mysql/enrollmentRepository");

async function run() {
  try {
    console.log("PAGINACJA I FILTROWANIE (city = Lublin)");
    const list = await studentRepository.findAll({ city: "Lublin", page: 1, limit: 2 });
    console.log("Total w Lublinie:", list.total);
    console.table(list.items);

    console.log("\nKURSY STUDENTA ID = 2 (JOIN)");
    const courses = await enrollmentRepository.findCoursesByStudent(2);
    console.table(courses);

    console.log("\nTEST TRANSAKCJI (zapis na kurs + przekroczenie 30 ECTS)");
    const okResult = await enrollmentRepository.enrollStudent(2, 4); 
    console.log("Poprawny zapis (21 ECTS):", okResult);

    await enrollmentRepository.enrollStudent(2, 5); 
    console.log("Poprawny zapis (26 ECTS)");


    try {
      await enrollmentRepository.enrollStudent(2, 6);
    } catch (err) {
      console.log("ROLLBACK transakcji:", err.message);
    }
    console.log("\nWPISY W AUDIT_LOG");
    const [logs] = await pool.query("SELECT * FROM audit_log");
    console.table(logs);
  } catch (err) {
    console.error("Błąd:", err);
  } finally {
    await pool.end();
  }
}

run();