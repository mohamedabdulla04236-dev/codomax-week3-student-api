import { getPool } from "../config/db.js";
import { mapStudentRow, validateStudentPayload } from "../utils/studentValidator.js";

export async function healthCheck(_req, res, next) {
  try {
    await getPool().query("SELECT 1 AS ok");
    res.json({
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
}

export async function listStudents(req, res, next) {
  try {
    const q = String(req.query.q ?? "").trim();
    const department = String(req.query.department ?? "").trim();

    const conditions = [];
    const params = [];

    if (department && department.toUpperCase() !== "ALL") {
      conditions.push("department = ?");
      params.push(department);
    }

    if (q) {
      const like = `%${q}%`;
      conditions.push(
        "(roll_number LIKE ? OR full_name LIKE ? OR email LIKE ? OR phone LIKE ? OR department LIKE ?)"
      );
      params.push(like, like, like, like, like);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const [rows] = await getPool().query(
      `SELECT id, roll_number, full_name, email, phone, department, academic_year, gpa, created_at, updated_at
       FROM students
       ${whereClause}
       ORDER BY id DESC`,
      params
    );

    res.json({
      count: rows.length,
      students: rows.map(mapStudentRow),
    });
  } catch (err) {
    next(err);
  }
}

export async function getStudentById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid student ID." });
    }

    const [rows] = await getPool().query(
      `SELECT id, roll_number, full_name, email, phone, department, academic_year, gpa, created_at, updated_at
       FROM students
       WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Student not found." });
    }

    res.json({ student: mapStudentRow(rows[0]) });
  } catch (err) {
    next(err);
  }
}

export async function registerStudent(req, res, next) {
  try {
    const validation = validateStudentPayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        error: "Validation failed.",
        details: validation.errors,
      });
    }

    const { rollNumber, fullName, email, phone, department, year, gpa } = validation.data;
    const pool = getPool();

    const [result] = await pool.query(
      `INSERT INTO students (roll_number, full_name, email, phone, department, academic_year, gpa)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [rollNumber, fullName, email, phone, department, year, gpa]
    );

    const [rows] = await pool.query(
      `SELECT id, roll_number, full_name, email, phone, department, academic_year, gpa, created_at, updated_at
       FROM students
       WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      message: "Student registered successfully.",
      student: mapStudentRow(rows[0]),
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        error: "A student with this roll number or email already exists.",
      });
    }
    next(err);
  }
}

export async function updateStudent(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid student ID." });
    }

    const validation = validateStudentPayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        error: "Validation failed.",
        details: validation.errors,
      });
    }

    const { rollNumber, fullName, email, phone, department, year, gpa } = validation.data;
    const pool = getPool();

    const [result] = await pool.query(
      `UPDATE students
       SET roll_number = ?, full_name = ?, email = ?, phone = ?, department = ?, academic_year = ?, gpa = ?
       WHERE id = ?`,
      [rollNumber, fullName, email, phone, department, year, gpa, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Student not found." });
    }

    const [rows] = await pool.query(
      `SELECT id, roll_number, full_name, email, phone, department, academic_year, gpa, created_at, updated_at
       FROM students
       WHERE id = ?`,
      [id]
    );

    res.json({
      message: "Student updated successfully.",
      student: mapStudentRow(rows[0]),
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        error: "Another student already uses that roll number or email.",
      });
    }
    next(err);
  }
}

export async function deleteStudent(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid student ID." });
    }

    const [result] = await getPool().query("DELETE FROM students WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Student not found." });
    }

    res.json({ message: "Student deleted successfully.", id });
  } catch (err) {
    next(err);
  }
}
