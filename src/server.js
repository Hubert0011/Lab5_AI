const app = require("./app");
const pool = require("./db/mysql");
const { port } = require("./config/env");

async function start() {
  try {
    await pool.query("SELECT 1");
    console.log("Połączono z bazą MySQL");

    app.listen(port, () => {
      console.log(`Serwer REST API działa pod adresem http://localhost:${port}`);
    });
  } catch (err) {
    console.error("Nie udało się połączyć z bazą MySQL:", err.message);
    process.exit(1);
  }
}

start();