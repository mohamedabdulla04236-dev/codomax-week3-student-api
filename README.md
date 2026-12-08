# Week 3 — Student Management REST API

RESTful API built with **Node.js, Express.js, and MySQL (`mysql2`)** for Module 03 of the Codomax Digital Solutions Full Stack Web Development Internship.

## Endpoints
- `GET /api/health` — Verifies server and MySQL database connectivity
- `POST /api/students` — Register a new student with validation and duplicate check
- `GET /api/students` — Retrieve all students (supports `?q=` search and `?department=` filter)
- `GET /api/students/:id` — Retrieve a single student by ID
- `PUT /api/students/:id` — Update student record by ID
- `DELETE /api/students/:id` — Delete student record by ID

## Setup
1. Copy `.env.example` to `.env` and configure MySQL credentials (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`).
2. Optionally run `sql/schema.sql` in MySQL (the server also creates the database and `students` table automatically on startup).
3. Install dependencies and run:
```bash
npm install
npm start
npm test
```

## Postman Collection
Import `postman/Student_Management_API.postman_collection.json` into Postman to test all endpoints.
