const mongoose = require("mongoose");
const { mongoUri } = require("../src/config/env");
const Student = require("../src/models/Student");
const studentRepository = require("../src/repositories/studentRepository");

async function runTests() {
  try {
    await mongoose.connect(mongoUri);
    console.log("Połączono z bazą MongoDB dla testów.\n");

    await Student.deleteMany({});
    await Student.syncIndexes();

    // 1. Test CREATE
    console.log("--- 1. Test CREATE ---");
    const newStudent = await studentRepository.create({
      fullName: "Jan Kowalski",
      email: "jan.kowalski@example.com",
      city: "Lublin",
      fieldOfStudy: "Informatyka",
      year: 2
    });
    console.log("Utworzono studenta:", newStudent._id, newStudent.fullName);

    // 2. Test FIND ALL
    console.log("\n--- 2. Test FIND ALL ---");
    const allStudents = await studentRepository.findAll();
    console.log(`Liczba pobranych studentów: ${allStudents.length}`);

    // 3. Test FIND BY ID
    console.log("\n--- 3. Test FIND BY ID ---");
    const foundStudent = await studentRepository.findById(newStudent._id);
    console.log("Znaleziono studenta:", foundStudent?.fullName);

    // 4. Test UPDATE
    console.log("\n--- 4. Test UPDATE ---");
    const updatedStudent = await studentRepository.update(newStudent._id, {
      city: "Warszawa",
      year: 3
    });
    console.log("Zaktualizowano miasto na:", updatedStudent?.city, "oraz rok na:", updatedStudent?.year);

    console.log("\n--- 5. Test bezpiecznego wyszukiwania ---");
    const invalidIdResult = await studentRepository.findById("abc");
    console.log("Wynik dla nieprawidłowego ID 'abc':", invalidIdResult); // Powinno być: null

    const fakeValidId = new mongoose.Types.ObjectId();
    const notFoundResult = await studentRepository.findById(fakeValidId);
    console.log("Wynik dla nieistniejącego ObjectId:", notFoundResult); 

    console.log("\n--- 6. Test unikalności e-mail (błąd 11000) ---");
    try {
      await studentRepository.create({
        fullName: "Inny Jan",
        email: "jan.kowalski@example.com", 
        city: "Kraków",
        fieldOfStudy: "Informatyka",
        year: 1
      });
      console.error("BŁĄD: Pozwolono dodać duplikat e-maila!");
    } catch (err) {
      if (err.code === 11000) {
        console.log("Sukces: Wykryto błąd unikalności (kod 11000) dla powtarzającego się e-maila.");
      } else {
        console.error("Wystąpił inny błąd:", err);
      }
    }

    console.log("\nTest REMOVE");
    const deletedStudent = await studentRepository.remove(newStudent._id);
    console.log("Usunięto studenta:", deletedStudent?._id);

    const checkAfterDelete = await studentRepository.findById(newStudent._id);
    console.log("Sprawdzenie po usunięciu (powinno być null):", checkAfterDelete);

    console.log("\nWszystkie testy wykonane pomyślnie!");
  } catch (err) {
    console.error("Błąd podczas testów:", err);
  } finally {
    await mongoose.disconnect();
    console.log("Rozłączono z MongoDB.");
  }
}

runTests();