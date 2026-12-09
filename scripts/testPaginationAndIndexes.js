const mongoose = require("mongoose");
const { mongoUri } = require("../src/config/env");
const Student = require("../src/models/Student");
const studentRepository = require("../src/repositories/studentRepository");

async function testLab53() {
  try {
    await mongoose.connect(mongoUri);
    console.log("TEST WARTOŚCI SKRAJNYCH PAGINACJI");

    const edgeCases = [
      { label: "Standardowe", params: { city: "Lublin", sortBy: "fullName", order: "asc", page: 1, limit: 10 } },
      { label: "page = 0", params: { page: 0, limit: 5 } },
      { label: "page = -1", params: { page: -1, limit: 5 } },
      { label: "limit = 1000 (powinno uciąć do 50)", params: { page: 1, limit: 1000 } },
      { label: "limit = 'abc' (powinno ustawić domyślne 10)", params: { page: 1, limit: "abc" } },
      { label: "Strona poza zakresem (page = 9999)", params: { page: 9999, limit: 10 } }
    ];

    for (const tc of edgeCases) {
      const res = await studentRepository.findAll(tc.params);
      console.log(`[${tc.label}] -> Zwrócono elementów: ${res.items.length}, total w bazie: ${res.total}`);
    }

    console.log("\nANALIZA INDEKSÓW");
    try {
      await Student.collection.dropIndex("city_1");
      await Student.collection.dropIndex("city_1_fullName_1__id_1");
    } catch (_) {
      
    }

    // przedutworzeniem idnexu
    const beforeExplain = await Student.find({ city: "Lublin" })
      .sort({ fullName: 1, _id: 1 })
      .limit(10)
      .explain("executionStats");

    console.log("\nPrzed utworzeniem indkesow");
    console.log("Etap wyszukiwania:", beforeExplain.queryPlanner.winningPlan.inputStage?.stage || beforeExplain.queryPlanner.winningPlan.stage);
    console.log("Przeskanowane dokumenty (totalDocsExamined):", beforeExplain.executionStats.totalDocsExamined);
    console.log("Czas wykonania (executionTimeMillis):", beforeExplain.executionStats.executionTimeMillis, "ms");

    // Tworzenie indekow
    await Student.collection.createIndex({ city: 1 });
    await Student.collection.createIndex({ city: 1, fullName: 1, _id: 1 });

    // po utworzeniu indeksu
    const afterExplain = await Student.find({ city: "Lublin" })
      .sort({ fullName: 1, _id: 1 })
      .limit(10)
      .explain("executionStats");

    console.log("\nPO UTWORZENIU INDEKSU ZŁOŻONEGO");
    console.log("Etap wyszukiwania:", afterExplain.queryPlanner.winningPlan.inputStage?.stage || afterExplain.queryPlanner.winningPlan.stage);
    console.log("Przeskanowane dokumenty (totalDocsExamined):", afterExplain.executionStats.totalDocsExamined);
    console.log("Czas wykonania (executionTimeMillis):", afterExplain.executionStats.executionTimeMillis, "ms");

  } catch (err) {
    console.error("Błąd:", err);
  } finally {
    await mongoose.disconnect();
  }
}

testLab53();