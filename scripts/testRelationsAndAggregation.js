const fs = require("fs");
const mongoose = require("mongoose");
const { mongoUri } = require("../src/config/env");
const Student = require("../src/models/Student");
const Course = require("../src/models/Course");
const Enrollment = require("../src/models/Enrollment");

async function run() {
  try {
    await mongoose.connect(mongoUri);
    console.log("Połączono z MongoDB.\n");

    await Enrollment.deleteMany({});
    await Course.deleteMany({});
    await Enrollment.syncIndexes();

    const courses = await Course.insertMany([
      { name: "Aplikacje internetowe", ects: 5 },
      { name: "Bazy danych", ects: 6 },
      { name: "Interakcja człowiek-komputer", ects: 4 }
    ]);

    const students = await Student.find().limit(4);
    if (students.length < 4) {
      throw new Error("Za mało studentów w bazie. Uruchom najpierw skrypt seedujący z zadania 5.3.");
    }

    await Enrollment.insertMany([
      { student: students[0]._id, course: courses[0]._id, grade: 4.5 },
      { student: students[0]._id, course: courses[1]._id, grade: 5.0 },
      { student: students[1]._id, course: courses[0]._id, grade: 3.5 },
      { student: students[2]._id, course: courses[0]._id, grade: 4.0 },
      { student: students[2]._id, course: courses[2]._id },
      { student: students[3]._id, course: courses[1]._id, grade: 3.0 }
    ]);

    console.log("=== WYNIK POPULATE() ===");
    const enrollments = await Enrollment.find()
      .populate("student", "fullName email")
      .populate("course", "name ects")
      .sort({ createdAt: -1 });

    const populatedSummary = enrollments.map((e) => ({
      student: e.student?.fullName,
      email: e.student?.email,
      course: e.course?.name,
      ects: e.course?.ects,
      grade: e.grade ?? "Brak oceny"
    }));
    console.table(populatedSummary);

    console.log("\n=== WYNIK AGREGACJI ($group + $avg + $lookup + $unwind) ===");
    const aggregationResult = await Enrollment.aggregate([
      {
        $group: {
          _id: "$course",
          enrollmentsCount: { $sum: 1 },
          averageGrade: { $avg: "$grade" }
        }
      },
      {
        $lookup: {
          from: "courses",
          localField: "_id",
          foreignField: "_id",
          as: "courseDetails"
        }
      },
      {
        $unwind: "$courseDetails"
      },
      {
        $project: {
          _id: 0,
          courseId: "$_id",
          courseName: "$courseDetails.name",
          ects: "$courseDetails.ects",
          enrollmentsCount: 1,
          averageGrade: { $round: ["$averageGrade", 2] }
        }
      },
      {
        $sort: { enrollmentsCount: -1 }
      }
    ]);

    console.table(aggregationResult);

    fs.writeFileSync(
      "test-output-5.4.json",
      JSON.stringify({ populated: populatedSummary, aggregation: aggregationResult }, null, 2)
    );
    console.log("\nWynik zapisano również do pliku test-output-5.4.json");
  } catch (err) {
    console.error("Błąd:", err.message);
  } finally {
    await mongoose.disconnect();
  }
}

run();