const { describe, it, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/db/mysql");

describe("REST API /api/v1/students", () => {
  after(async () => {
    await pool.end();
  });

  it("GET /api/v1/students zwraca listę z metadanymi paginacji", async () => {
    const res = await request(app).get("/api/v1/students?page=1&limit=2");
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.items));
    assert.equal(res.body.page, 1);
    assert.equal(res.body.limit, 2);
    assert.ok("total" in res.body);
    assert.ok("pages" in res.body);
  });

  it("GET /api/v1/students/99999 zwraca 404 w formacie application/problem+json", async () => {
    const res = await request(app).get("/api/v1/students/99999");
    assert.equal(res.status, 404);
    assert.match(res.headers["content-type"], /application\/problem\+json/);
    assert.equal(res.body.status, 404);
  });

  it("POST /api/v1/students z błędnymi danymi zwraca 400 i tablicę errors", async () => {
    const res = await request(app)
      .post("/api/v1/students")
      .send({ fullName: "Ab", email: "zly", city: "", fieldOfStudy: "", year: 9 });
    assert.equal(res.status, 400);
    assert.match(res.headers["content-type"], /application\/problem\+json/);
    assert.ok(Array.isArray(res.body.errors));
  });
});