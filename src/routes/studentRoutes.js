import { Router } from "express";
import {
  deleteStudent,
  getStudentById,
  healthCheck,
  listStudents,
  registerStudent,
  updateStudent,
} from "../controllers/studentController.js";

const router = Router();

router.get("/health", healthCheck);
router.get("/students", listStudents);
router.get("/students/:id", getStudentById);
router.post("/students", registerStudent);
router.put("/students/:id", updateStudent);
router.delete("/students/:id", deleteStudent);

export default router;
