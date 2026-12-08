import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import app from "../src/app.js";
import { closePool, getPool, initDatabase } from "../src/config/db.js";

let server;
let baseUrl;
let createdStudentId;

describe("Student Management REST API (MySQL Integration)", () => {
  before(async () => {
    await initDatabase();
    await getPool().query("DELETE FROM students WHERE roll_number LIKE 'TEST-%'");

    await new Promise((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await getPool().query("DELETE FROM students WHERE roll_number LIKE 'TEST-%'");
    await closePool();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("GET /api/health confirms MySQL connectivity", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "ok");
    assert.equal(body.database, "connected");
  });

  it("POST /api/students registers a student and returns 201", async () => {
    const res = await fetch(`${baseUrl}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollNumber: "TEST-101",
        fullName: "Mohamed Abdulla",
        email: "test101@example.edu",
        phone: "9876543210",
        department: "Cybersecurity",
        year: "3rd Year",
        gpa: 9.25,
      }),
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.student.rollNumber, "TEST-101");
    assert.equal(body.student.gpa, 9.25);
    createdStudentId = body.student.id;
  });

  it("POST /api/students rejects duplicate rollNumber with 409", async () => {
    const res = await fetch(`${baseUrl}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollNumber: "TEST-101",
        fullName: "Duplicate User",
        email: "dup101@example.edu",
        phone: "9876543211",
        department: "Computer Science",
        year: "2nd Year",
      }),
    });
    assert.equal(res.status, 409);
  });

  it("POST /api/students rejects invalid payload with 400", async () => {
    const res = await fetch(`${baseUrl}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollNumber: "A",
        fullName: "X",
        email: "bad-email",
        phone: "123",
      }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.ok(body.details.rollNumber);
    assert.ok(body.details.email);
  });

  it("GET /api/students and search query return registered student", async () => {
    const res = await fetch(`${baseUrl}/api/students?q=TEST-101`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.students.length, 1);
    assert.equal(body.students[0].id, createdStudentId);
  });

  it("GET /api/students/:id retrieves single student", async () => {
    const res = await fetch(`${baseUrl}/api/students/${createdStudentId}`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.student.email, "test101@example.edu");
  });

  it("PUT /api/students/:id updates student details", async () => {
    const res = await fetch(`${baseUrl}/api/students/${createdStudentId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollNumber: "TEST-101",
        fullName: "Mohamed Abdulla A",
        email: "test101@example.edu",
        phone: "9876543210",
        department: "Computer Science",
        year: "4th Year",
        gpa: 9.4,
      }),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.student.fullName, "Mohamed Abdulla A");
    assert.equal(body.student.year, "4th Year");
  });

  it("DELETE /api/students/:id removes student and subsequent GET returns 404", async () => {
    const delRes = await fetch(`${baseUrl}/api/students/${createdStudentId}`, {
      method: "DELETE",
    });
    assert.equal(delRes.status, 200);

    const getRes = await fetch(`${baseUrl}/api/students/${createdStudentId}`);
    assert.equal(getRes.status, 404);
  });
});
