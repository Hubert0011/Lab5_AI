const mongoose = require("mongoose");
const { mongoUri } = require("../config/env");
const Student = require("../models/Student");

const cities = ["Lublin", "Warszawa", "Kraków", "Wrocław", "Gdańsk", "Poznań", "Rzeszów"];
const fields = ["Informatyka", "Elektrotechnika", "Mechatronika", "Automatyka", "Inżynieria Biomedyczna"];
const firstNames = ["Jan", "Anna", "Piotr", "Maria", "Tomasz", "Katarzyna", "Michał", "Agnieszka", "Paweł", "Magdalena"];
const lastNames = ["Kowalski", "Nowak", "Wiśniewski", "Wójcik", "Kowalczyk", "Kamiński", "Lewandowski", "Zieliński", "Szymański", "Woźniak"];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function seed() {
  try {
    await mongoose.connect(mongoUri);
    console.log("Połączono z MongoDB. Czyszczenie kolekcji");

    await Student.deleteMany({});

    const COUNT = 5000;
    const students = [];

    for (let i = 1; i <= COUNT; i++) {
      const firstName = randomItem(firstNames);
      const lastName = randomItem(lastNames);
      const albumNumber = String(100000 + i);

      students.push({
        albumNumber,
        fullName: `${firstName} ${lastName}`,
        email: `student${i}@pollub.edu.pl`,
        city: randomItem(cities),
        fieldOfStudy: randomItem(fields),
        year: (i % 5) + 1,
        active: Math.random() > 0.1 
      });
    }

    await Student.insertMany(students);
    console.log(`dodano ${COUNT} studentow do bazy.`);
  } catch (err) {
    console.error("Błąd podczas seedowania:", err);
  } finally {
    await mongoose.disconnect();
    console.log("Rozłączono z MongoDB.");
  }
}

seed();