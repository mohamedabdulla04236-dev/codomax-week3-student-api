export function validateStudentPayload(payload = {}) {
  const errors = {};
  const rollNumber = String(payload.rollNumber ?? payload.roll_number ?? "").trim().toUpperCase();
  const fullName = String(payload.fullName ?? payload.full_name ?? "").trim();
  const email = String(payload.email ?? "").trim().toLowerCase();
  const phone = String(payload.phone ?? "").trim();
  const department = String(payload.department ?? "").trim();
  const year = String(payload.year ?? payload.academic_year ?? "").trim();
  const gpaRaw = payload.gpa === null || payload.gpa === undefined ? "" : String(payload.gpa).trim();

  if (!/^[A-Z0-9-]{3,20}$/.test(rollNumber)) {
    errors.rollNumber = "Roll number must be 3–20 alphanumeric characters or hyphens.";
  }

  if (fullName.length < 3 || fullName.length > 120) {
    errors.fullName = "Full name must be between 3 and 120 characters.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "A valid email address is required.";
  }

  const digits = phone.replace(/[\s+-]/g, "");
  if (!/^\d{10,13}$/.test(digits)) {
    errors.phone = "Phone number must contain 10 to 13 digits.";
  }

  if (department.length < 2 || department.length > 100) {
    errors.department = "Department is required.";
  }

  if (year.length < 2 || year.length > 30) {
    errors.year = "Academic year is required.";
  }

  let gpa = null;
  if (gpaRaw !== "") {
    const parsedGpa = Number(gpaRaw);
    if (Number.isNaN(parsedGpa) || parsedGpa < 0 || parsedGpa > 10) {
      errors.gpa = "CGPA must be a number between 0 and 10.";
    } else {
      gpa = Number(parsedGpa.toFixed(2));
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: {
      rollNumber,
      fullName,
      email,
      phone,
      department,
      year,
      gpa,
    },
  };
}

export function mapStudentRow(row) {
  return {
    id: row.id,
    rollNumber: row.roll_number,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    department: row.department,
    year: row.academic_year,
    gpa: row.gpa === null ? null : Number(row.gpa),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
