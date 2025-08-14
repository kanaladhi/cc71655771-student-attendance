// server.js
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const Admin = require("./models/Admin");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api", authRoutes);  // Authentication routes


// MongoDB Connection
const mongoURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/college";

mongoose
  .connect(mongoURI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(async () => {
    console.log("✅ Connected to MongoDB");

    // ===== Create default admin if not exists =====
    const existingAdmin = await Admin.findOne({ username: "admin" });
    if (!existingAdmin) {
      await Admin.create({ username: "admin", password: "admin" });
      console.log("✅ Default admin created: username=admin, password=admin");
    } else {
      console.log("ℹ️ Default admin already exists");
    }

    // =======================
// Staff Model
// =======================
const StaffSchema = new mongoose.Schema({
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const Staff = mongoose.model("Staff", StaffSchema);



    // =======================
    // Student Model
    // =======================
    const StudentSchema = new mongoose.Schema({
      roll_no: { type: String, required: true, unique: true },
      name: { type: String, required: true },
      mobile: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      department: { type: String, required: true },
      semester: { type: String, required: true },
      year: { type: String, required: true },
      password: { type: String, required: true },
      staff_id: { type: mongoose.Schema.Types.ObjectId, ref: "Staff" },
      createdAt: { type: Date, default: Date.now }
    });

    const Student = mongoose.model("Student", StudentSchema);


   const AttendanceSchema = new mongoose.Schema({
  attendanceid: { type: String, required: true, unique: true }, // unique timestamp-based id from frontend
  staff_id: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", required: true },
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  date: { type: String, required: true }, // YYYY-MM-DD format
  status: { type: String, enum: ["Present", "Absent"], required: true },
  createdAt: { type: Date, default: Date.now },
});

const Attendance = mongoose.model("Attendance", AttendanceSchema);






// Routes
// =======================
app.post("/api/staff/register", async (req, res) => {
  try {
    const { name, mobile, email, department, password } = req.body;

    // Check if email already exists
    const existingStaff = await Staff.findOne({ email });
    if (existingStaff) {
      return res.status(400).json({ status: "error", message: "Email already exists" });
    }



// Create new staff
    const newStaff = new Staff({
      name,
      mobile,
      email,
      department,
      password,
    });

    await newStaff.save();

    res.json({ status: "success", message: "Staff added successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "Server error" });
  }
});


// =======================
// Get all staff
// =======================
app.get("/api/staff", async (req, res) => {
  try {
    const staffList = await Staff.find();
    res.json(staffList); // ✅ return array directly
  } catch (err) {
    res.status(500).json({ status: "error", message: "Server error" });
  }
});

// =======================
// Update staff
// =======================
app.put("/api/staff/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updatedStaff = await Staff.findByIdAndUpdate(id, req.body, { new: true });

    if (!updatedStaff) {
      return res.status(404).json({ status: "error", message: "Staff not found" });
    }

    res.json({ status: "success", message: "Staff updated successfully", data: updatedStaff });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "Server error" });
  }
});

// =======================
// Delete staff
// =======================
app.delete("/api/staff/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deletedStaff = await Staff.findByIdAndDelete(id);

    if (!deletedStaff) {
      return res.status(404).json({ status: "error", message: "Staff not found" });
    }

    res.json({ status: "success", message: "Staff deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "Server error" });
  }
});


// =======================
// Staff Login
// =======================
// =======================
// Staff Login
// =======================
app.post("/api/staff/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const staff = await Staff.findOne({ email });

    if (!staff) {
      return res.status(400).json({ status: "error", message: "Invalid email or password" });
    }

    // For now, plain text password match (you should hash later)
    if (staff.password !== password) {
      return res.status(400).json({ status: "error", message: "Invalid email or password" });
    }

    res.json({
      status: "success",
      staff_id: staff._id,
      staff_name: staff.name,
      staff_department: staff.department,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "Server error" });
  }
});


 // =======================
    // Student Routes
    // =======================
    app.post("/api/students", async (req, res) => {
      try {
        const { roll_no, name, mobile, email, department, semester, year, password, staff_id } = req.body;
        const existingStudent = await Student.findOne({ $or: [{ roll_no }, { email }] });
        if (existingStudent) {
          return res.status(400).json({ status: "error", message: "Roll number or email already exists" });
        }
        const newStudent = new Student({ roll_no, name, mobile, email, department, semester, year, password, staff_id });
        await newStudent.save();
        res.json({ status: "success", message: "Student added successfully" });
      } catch (err) {
        console.error(err);
        res.status(500).json({ status: "error", message: "Server error" });
      }
    });


    
// =======================
// View All Students
// =======================
// server.js

app.get("/api/student", async (req, res) => {
  const { staff_id } = req.query;
  console.log("staff_id in GET /api/student:", staff_id);

  try {
    if (!staff_id) {
      return res.status(400).json({ message: "staff_id query param missing" });
    }

    // Use 'new' here:
    const staffObjectId = new mongoose.Types.ObjectId(staff_id);

    const students = await Student.find({ staff_id: staffObjectId });
    console.log("Students found:", students.length);
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch students" });
  }
});




// =======================
// Update Student
// =======================
app.put("/api/student/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Student.findByIdAndUpdate(id, req.body, { new: true });

    if (!updated) {
      return res.status(404).json({ status: "error", message: "Student not found" });
    }

    res.json({ status: "success", message: "Student updated successfully", data: updated });
  } catch (err) {
    res.status(500).json({ status: "error", message: "Server error" });
  }
});

// =======================
// Delete Student
// =======================
app.delete("/api/student/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log("Delete request for student ID:", id);

    // Validate ObjectId format (optional but recommended)
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ status: "error", message: "Invalid student ID" });
    }

    const student = await Student.findById(id);
    if (!student) {
      console.log("Student not found with ID:", id);
      return res.status(404).json({ status: "error", message: "Student not found" });
    }

    await Student.findByIdAndDelete(id);
    console.log("Student deleted:", id);

    res.json({ status: "success", message: "Student deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "Server error" });
  }
});


app.post("/api/check_today_attendance", async (req, res) => {
  try {
    const { staff_id } = req.body;

    if (!staff_id) {
      return res.status(400).json({ status: "error", message: "staff_id missing" });
    }

    const todayDate = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

    // Check if any attendance record exists for this staff and date
    const exists = await Attendance.exists({ staff_id, date: todayDate });

    res.json({ already_marked: Boolean(exists) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "Server error" });
  }
});


app.post("/api/mark_attendance", async (req, res) => {
  try {
    const { attendanceid, staff_id, student_id, date, status } = req.body;

    if (!attendanceid || !staff_id || !student_id || !date || !status) {
      return res.status(400).json({ status: "error", message: "Missing required fields" });
    }

    // Optional: check if record with same attendanceid exists (to avoid duplicates)
    const existing = await Attendance.findOne({ attendanceid });
    if (existing) {
      return res.status(400).json({ status: "error", message: "Attendance already marked with this ID" });
    }

    const attendance = new Attendance({
      attendanceid,
      staff_id,
      student_id,
      date,
      status,
    });

    await attendance.save();

    res.json({ status: "success", message: "Attendance marked" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "Server error" });
  }
});


// =======================
// Get Attendance Summary for a Staff
// =======================
//const mongoose = require("mongoose");

app.post("/api/attendance_summary", async (req, res) => {
  try {
    const { staff_id } = req.body;
    if (!staff_id) {
      return res.json({ status: "error", message: "Staff ID required" });
    }

    // Fetch students under this staff (staff_id is stored as string)
    const students = await Student.find({ staff_id });

    const summary = await Promise.all(
      students.map(async (student) => {
        const studentIdStr = student._id.toString(); // match Attendance format

        const totalDays = await Attendance.countDocuments({ student_id: studentIdStr });
        const presentDays = await Attendance.countDocuments({
          student_id: studentIdStr,
          status: "Present",
        });
        const absentDays = totalDays - presentDays;
        const percentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

        return {
          roll_no: student.roll_no,
          name: student.name,
          total_days: totalDays,
          present_days: presentDays,
          absent_days: absentDays,
          percentage,
        };
      })
    );

    res.json({ status: "success", summary });
  } catch (err) {
    console.error("Error in /api/attendance_summary:", err);
    res.status(500).json({ status: "error", message: "Server error" });
  }
});


// =======================
// Student Login
// =======================
app.post("/api/student/login", async (req, res) => {
  try {
    const { roll_no, password } = req.body;

    if (!roll_no || !password) {
      return res.status(400).json({ status: "error", message: "Roll number and password are required" });
    }

    const student = await Student.findOne({ roll_no });

    if (!student) {
      return res.status(400).json({ status: "error", message: "Invalid roll number or password" });
    }

    // NOTE: This is plain-text password comparison — in production, use bcrypt!
    if (student.password !== password) {
      return res.status(400).json({ status: "error", message: "Invalid roll number or password" });
    }

    res.json({
      status: "success",
      student_id: student._id,
      roll_no: student.roll_no,
      name: student.name,
      department: student.department,
      semester: student.semester,
      year: student.year,
      staff_id: student.staff_id
    });
  } catch (err) {
    console.error("Error in /api/student/login:", err);
    res.status(500).json({ status: "error", message: "Server error" });
  }
});

// =======================
// Student Dashboard API
// =======================
app.post("/api/student_dashboard", async (req, res) => {
  try {
    const { roll_no } = req.body;

    // 1. Find student by roll_no
    const student = await Student.findOne({ roll_no });
    if (!student) {
      return res.json({ status: "error", message: "Student not found" });
    }

    // 2. Get attendance records for that student
    const attendanceList = await Attendance.find({ student_id: student._id })
      .sort({ date: -1 })
      .lean();

    // 3. Calculate totals
    const totalDays = attendanceList.length;
    const presentDays = attendanceList.filter(a => a.status === "Present").length;
    const absentDays = totalDays - presentDays;

    // 4. Calculate percentage
    const percentage = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(2) : 0;

    // 5. Send combined response
    res.json({
      status: "success",
      student,
      attendance: {
        total_days: totalDays,
        present_days: presentDays,
        absent_days: absentDays,
        percentage
      },
      attendanceList
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Server error" });
  }
});




    // Start server
    app.listen(PORT, () =>
      console.log(`🚀 Server running on http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error", err);
  });
