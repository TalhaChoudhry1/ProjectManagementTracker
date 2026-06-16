// ================================================================
// PROJECT MANAGEMENT TRACKER — MongoDB Implementation
// Advanced Database Management Systems (ADBMS)
// PUCIT — Group 1
// ================================================================
// HOW TO RUN:
// Option 1 → Open mongosh and type: load("pmt_mongodb.js")
// Option 2 → Paste each section directly into mongosh
// ================================================================


// ================================================================
// SECTION 0 — DATABASE SETUP
// ================================================================

use("project_management_tracker");

// Drop existing collections for a clean start
db.employees.drop();
db.projects.drop();
db.stakeholders.drop();
db.activity_logs.drop();

print("✔ Database ready: project_management_tracker");


// ================================================================
// SECTION 1 — DDL (Collection Design)
// ================================================================
// In MongoDB there is no CREATE TABLE command.
// Collections are created implicitly on first insert.
// But we define our schema design here as comments so the
// instructor can see the structure we planned.
//
// COLLECTION: employees
//   _id        → unique employee ID (replaces EMP_ID)
//   name       → { first, last }
//   email      → string
//   department → string (embedded — replaces DEPARTMENT table join)
//   job        → { designation, salary } (embedded — replaces JOB table join)
//
// COLLECTION: projects
//   _id          → unique project ID
//   name         → string
//   status       → "In Progress" | "Completed" | "Not Started"
//   manager      → { emp_id, name } (reference to employees)
//   start_date   → ISODate
//   end_date     → ISODate
//   tasks[]      → embedded array (replaces TASKS + ASSIGNMENT + TASK_DEPENDENCY)
//                  task_id, title, status, assigned_to { emp_id, name }, dependencies[]
//   milestones[] → embedded array (replaces MILESTONE table)
//   stakeholders[] → embedded array (replaces PROJ_STAKEHOLDER table)
//
// COLLECTION: stakeholders
//   _id   → unique stakeholder ID
//   name  → string
//   email → string
//
// COLLECTION: activity_logs
//   _id        → unique log ID
//   emp_id     → references employees._id
//   project_id → references projects._id
//   task_title → string
//   log_time   → ISODate
//   comment    → string
//
// WHY THIS DESIGN?
// The original Oracle schema had 11 tables with many JOINs.
// In MongoDB we embed related data inside parent documents:
//   → tasks are embedded inside projects (always read together)
//   → department + job are embedded inside employees (no join needed)
//   → activity_logs are a SEPARATE collection (they grow without limit
//     so embedding them would bloat project documents)

print("✔ Section 1 (DDL / Schema Design) — documented above");


// ================================================================
// SECTION 2 — DML : INSERT DATA
// ================================================================

// ── 2.1 EMPLOYEES ─────────────────────────────────────────────
db.employees.insertMany([
  { _id: 1001, name: { first: "Aisha",  last: "Khan"      }, email: "aisha.khan@example.com",    department: "Engineering",        job: { designation: "Senior Software Engineer", salary: 115000 } },
  { _id: 1002, name: { first: "Bilal",  last: "Ahmed"     }, email: "bilal.ahmed@example.com",   department: "Engineering",        job: { designation: "Software Engineer II",     salary: 90000  } },
  { _id: 1003, name: { first: "Sana",   last: "Rizvi"     }, email: "sana.rizvi@example.com",    department: "Engineering",        job: { designation: "Software Engineer I",      salary: 70000  } },
  { _id: 1004, name: { first: "Omar",   last: "Sheikh"    }, email: "omar.sheikh@example.com",   department: "Quality Assurance",  job: { designation: "QA Engineer",             salary: 75000  } },
  { _id: 1005, name: { first: "Fatima", last: "Nawaz"     }, email: "fatima.nawaz@example.com",  department: "Product Management", job: { designation: "Product Manager",          salary: 120000 } },
  { _id: 1006, name: { first: "Zoya",   last: "Kazmi"     }, email: "zoya.kazmi@example.com",    department: "Design",             job: { designation: "UX Designer",             salary: 85000  } },
  { _id: 1007, name: { first: "Nadia",  last: "Amin"      }, email: "nadia.amin@example.com",    department: "HR",                 job: { designation: "HR Specialist",           salary: 60000  } },
  { _id: 1008, name: { first: "Rashid", last: "Ali"       }, email: "rashid.ali@example.com",    department: "IT Support",         job: { designation: "IT Technician",           salary: 65000  } },
  { _id: 1009, name: { first: "Tariq",  last: "Malik"     }, email: "tariq.malik@example.com",   department: "Engineering",        job: { designation: "Software Engineer II",     salary: 90000  } },
  { _id: 1010, name: { first: "Hina",   last: "Farooq"    }, email: "hina.farooq@example.com",   department: "Engineering",        job: { designation: "Software Engineer I",      salary: 70000  } },
  { _id: 1011, name: { first: "Mariam", last: "Siddiqui"  }, email: "mariam.siddiqui@example.com", department: "Quality Assurance", job: { designation: "QA Engineer",            salary: 75000  } },
  { _id: 1012, name: { first: "Samir",  last: "Iqbal"     }, email: "samir.iqbal@example.com",   department: "Product Management", job: { designation: "Product Manager",          salary: 120000 } }
]);
print("✔ Employees inserted: " + db.employees.countDocuments());


// ── 2.2 STAKEHOLDERS ──────────────────────────────────────────
db.stakeholders.insertMany([
  { _id: 5001, name: "Acme Corp",       email: "contact@acmecorp.com" },
  { _id: 5002, name: "Beta Ltd",        email: "info@betaltd.com"     },
  { _id: 5003, name: "Gamma Partners",  email: "partners@gamma.com"   },
  { _id: 5004, name: "Delta Ventures",  email: "hello@deltav.com"     },
  { _id: 5005, name: "Epsilon Inc",     email: "team@epsilon.com"     }
]);
print("✔ Stakeholders inserted: " + db.stakeholders.countDocuments());


// ── 2.3 PROJECTS (with embedded tasks + milestones) ──────────
db.projects.insertMany([
  {
    _id: 2001, name: "Project Orion", status: "In Progress",
    start_date: new Date("2025-01-10"), end_date: new Date("2025-06-30"),
    manager: { emp_id: 1001, name: "Aisha Khan" },
    stakeholders: [
      { sh_id: 5001, name: "Acme Corp", role: "Client"   },
      { sh_id: 5002, name: "Beta Ltd",  role: "Investor" }
    ],
    milestones: [
      { m_id: 4001, name: "Requirements Complete", due_date: new Date("2025-02-15"), status: "Completed"   },
      { m_id: 4002, name: "MVP Release",           due_date: new Date("2025-04-30"), status: "In Progress" }
    ],
    tasks: [
      {
        task_id: 3001, title: "Database Design", status: "Completed",
        start_date: new Date("2025-01-11"), due_date: new Date("2025-01-20"),
        assigned_to: { emp_id: 1001, name: "Aisha Khan" },
        dependencies: []
      },
      {
        task_id: 3002, title: "Build REST API", status: "In Progress",
        start_date: new Date("2025-01-21"), due_date: new Date("2025-03-01"),
        assigned_to: { emp_id: 1002, name: "Bilal Ahmed" },
        dependencies: [ { prev_task_id: 3001, dep_type: "Finish-to-Start", dep_status: "Resolved" } ]
      },
      {
        task_id: 3003, title: "Frontend Development", status: "In Progress",
        start_date: new Date("2025-02-01"), due_date: new Date("2025-04-15"),
        assigned_to: { emp_id: 1003, name: "Sana Rizvi" },
        dependencies: [ { prev_task_id: 3001, dep_type: "Finish-to-Start", dep_status: "Resolved" } ]
      },
      {
        task_id: 3004, title: "Integration Testing", status: "Not Started",
        start_date: new Date("2025-03-01"), due_date: new Date("2025-04-30"),
        assigned_to: { emp_id: 1004, name: "Omar Sheikh" },
        dependencies: [
          { prev_task_id: 3002, dep_type: "Finish-to-Start", dep_status: "Pending" },
          { prev_task_id: 3003, dep_type: "Finish-to-Start", dep_status: "Pending" }
        ]
      }
    ]
  },
  {
    _id: 2002, name: "Project Nova", status: "In Progress",
    start_date: new Date("2025-02-01"), end_date: new Date("2025-09-15"),
    manager: { emp_id: 1005, name: "Fatima Nawaz" },
    stakeholders: [
      { sh_id: 5003, name: "Gamma Partners", role: "Sponsor" }
    ],
    milestones: [
      { m_id: 4003, name: "Design Phase Complete", due_date: new Date("2025-03-20"), status: "In Progress" }
    ],
    tasks: [
      {
        task_id: 3005, title: "Gather Requirements", status: "Completed",
        start_date: new Date("2025-02-01"), due_date: new Date("2025-02-28"),
        assigned_to: { emp_id: 1009, name: "Tariq Malik" },
        dependencies: []
      },
      {
        task_id: 3006, title: "System Design", status: "In Progress",
        start_date: new Date("2025-02-15"), due_date: new Date("2025-03-15"),
        assigned_to: { emp_id: 1006, name: "Zoya Kazmi" },
        dependencies: [ { prev_task_id: 3005, dep_type: "Finish-to-Start", dep_status: "Resolved" } ]
      },
      {
        task_id: 3007, title: "Development Sprint 1", status: "Not Started",
        start_date: new Date("2025-03-16"), due_date: new Date("2025-05-01"),
        assigned_to: { emp_id: 1010, name: "Hina Farooq" },
        dependencies: [ { prev_task_id: 3006, dep_type: "Finish-to-Start", dep_status: "Pending" } ]
      }
    ]
  },
  {
    _id: 2003, name: "Project Vega", status: "Completed",
    start_date: new Date("2024-09-01"), end_date: new Date("2025-01-31"),
    manager: { emp_id: 1012, name: "Samir Iqbal" },
    stakeholders: [
      { sh_id: 5004, name: "Delta Ventures", role: "Client"  },
      { sh_id: 5005, name: "Epsilon Inc",    role: "Partner" }
    ],
    milestones: [
      { m_id: 4004, name: "Final Release", due_date: new Date("2025-01-20"), status: "Completed" }
    ],
    tasks: [
      {
        task_id: 3008, title: "Project Planning", status: "Completed",
        start_date: new Date("2024-09-01"), due_date: new Date("2024-09-15"),
        assigned_to: { emp_id: 1012, name: "Samir Iqbal" },
        dependencies: []
      },
      {
        task_id: 3009, title: "Core Development", status: "Completed",
        start_date: new Date("2024-09-16"), due_date: new Date("2024-12-01"),
        assigned_to: { emp_id: 1002, name: "Bilal Ahmed" },
        dependencies: [ { prev_task_id: 3008, dep_type: "Finish-to-Start", dep_status: "Resolved" } ]
      },
      {
        task_id: 3010, title: "QA and Bug Fixes", status: "Completed",
        start_date: new Date("2024-12-02"), due_date: new Date("2025-01-15"),
        assigned_to: { emp_id: 1011, name: "Mariam Siddiqui" },
        dependencies: [ { prev_task_id: 3009, dep_type: "Finish-to-Start", dep_status: "Resolved" } ]
      }
    ]
  },
  {
    _id: 2004, name: "Project Sirius", status: "Not Started",
    start_date: new Date("2025-07-01"), end_date: new Date("2025-12-31"),
    manager: { emp_id: 1005, name: "Fatima Nawaz" },
    stakeholders: [
      { sh_id: 5001, name: "Acme Corp", role: "Sponsor" }
    ],
    milestones: [
      { m_id: 4005, name: "Kickoff", due_date: new Date("2025-07-10"), status: "Not Started" }
    ],
    tasks: [
      {
        task_id: 3011, title: "Infrastructure Setup", status: "Not Started",
        start_date: new Date("2025-07-01"), due_date: new Date("2025-07-20"),
        assigned_to: { emp_id: 1008, name: "Rashid Ali" },
        dependencies: []
      },
      {
        task_id: 3012, title: "Security Audit", status: "Not Started",
        start_date: new Date("2025-07-21"), due_date: new Date("2025-08-10"),
        assigned_to: { emp_id: 1004, name: "Omar Sheikh" },
        dependencies: [ { prev_task_id: 3011, dep_type: "Finish-to-Start", dep_status: "Pending" } ]
      }
    ]
  }
]);
print("✔ Projects inserted: " + db.projects.countDocuments());


// ── 2.4 ACTIVITY LOGS ─────────────────────────────────────────
db.activity_logs.insertMany([
  { _id: 6001, emp_id: 1001, project_id: 2001, task_title: "Database Design",      log_time: new Date("2025-01-11T09:05:00"), comment: "Schema diagram finalized."              },
  { _id: 6002, emp_id: 1002, project_id: 2001, task_title: "Build REST API",        log_time: new Date("2025-01-22T10:30:00"), comment: "Endpoints scaffolded for auth module."  },
  { _id: 6003, emp_id: 1003, project_id: 2001, task_title: "Frontend Development",  log_time: new Date("2025-02-05T11:00:00"), comment: "Login and dashboard pages done."        },
  { _id: 6004, emp_id: 1004, project_id: 2001, task_title: "Integration Testing",   log_time: new Date("2025-03-02T09:45:00"), comment: "Test plan drafted, waiting on API."     },
  { _id: 6005, emp_id: 1009, project_id: 2002, task_title: "Gather Requirements",   log_time: new Date("2025-02-05T09:00:00"), comment: "Client signoff received."               },
  { _id: 6006, emp_id: 1006, project_id: 2002, task_title: "System Design",         log_time: new Date("2025-02-20T14:00:00"), comment: "Architecture diagrams shared with team."},
  { _id: 6007, emp_id: 1012, project_id: 2003, task_title: "Project Planning",      log_time: new Date("2024-09-02T08:30:00"), comment: "Kickoff meeting completed."             },
  { _id: 6008, emp_id: 1002, project_id: 2003, task_title: "Core Development",      log_time: new Date("2024-11-15T10:00:00"), comment: "Main modules 80% complete."            },
  { _id: 6009, emp_id: 1011, project_id: 2003, task_title: "QA and Bug Fixes",      log_time: new Date("2025-01-10T13:00:00"), comment: "All critical bugs resolved."           },
  { _id: 6010, emp_id: 1001, project_id: 2001, task_title: "Database Design",       log_time: new Date("2025-01-15T16:00:00"), comment: "Indexes added for performance."        }
]);
print("✔ Activity logs inserted: " + db.activity_logs.countDocuments());


// ── 2.5 INDEXES ───────────────────────────────────────────────
// Indexes speed up the queries below by avoiding full collection scans.
db.employees.createIndex({ department: 1 });
db.employees.createIndex({ "job.salary": 1 });
db.projects.createIndex({ status: 1 });
db.projects.createIndex({ "manager.emp_id": 1 });
db.projects.createIndex({ "tasks.status": 1 });
db.activity_logs.createIndex({ emp_id: 1 });
db.activity_logs.createIndex({ project_id: 1 });
print("✔ Indexes created.");

print("");
print("════════════════════════════════════════════");
print(" DATA LOADED — RUNNING QUERIES BELOW");
print("════════════════════════════════════════════");
print("");


// ================================================================
// SECTION 3 — CRUD OPERATIONS
// ================================================================

// ── C : CREATE ────────────────────────────────────────────────
print("── CREATE: Insert a new employee ──");
db.employees.insertOne({
  _id: 1013,
  name: { first: "Kamran", last: "Rauf" },
  email: "kamran.rauf@example.com",
  department: "Design",
  job: { designation: "UX Designer", salary: 85000 }
});
print(" Inserted: Kamran Rauf (ID 1013)");


// ── R : READ ──────────────────────────────────────────────────
print("");
print("── READ: All Engineering department employees ──");
db.employees.find(
  { department: "Engineering" },
  { _id: 1, "name.first": 1, "name.last": 1, "job.designation": 1, "job.salary": 1 }
).forEach(e =>
  print("  " + e.name.first + " " + e.name.last + " | " + e.job.designation + " | PKR " + e.job.salary)
);


// ── U : UPDATE ────────────────────────────────────────────────
print("");
print("── UPDATE: Give all QA Engineers a 10% raise ──");
db.employees.updateMany(
  { "job.designation": "QA Engineer" },
  { $mul: { "job.salary": 1.10 } }
);
print(" New QA Engineer salary: PKR " + db.employees.findOne({ "job.designation": "QA Engineer" }).job.salary);

print("");
print("── UPDATE: Mark 'Database Design' task as Reviewed ──");
db.projects.updateOne(
  { _id: 2001, "tasks.task_id": 3001 },
  { $set: { "tasks.$.status": "Reviewed" } }
);
print(" Task 3001 new status: " + db.projects.findOne({ _id: 2001 }).tasks.find(t => t.task_id === 3001).status);


// ── D : DELETE ────────────────────────────────────────────────
print("");
print("── DELETE: Remove log entry 6010 ──");
db.activity_logs.deleteOne({ _id: 6010 });
print(" Logs remaining: " + db.activity_logs.countDocuments());


// ================================================================
// SECTION 4 — FILTER AND SORT QUERIES
// ================================================================

// Q1: Employees with salary above 80,000, sorted high to low
print("");
print("── QUERY 1: Employees earning above PKR 80,000 (sorted desc) ──");
db.employees.find(
  { "job.salary": { $gt: 80000 } },
  { _id: 0, "name.first": 1, "name.last": 1, "job.designation": 1, "job.salary": 1 }
).sort({ "job.salary": -1 })
 .forEach(e =>
   print("  " + e.name.first + " " + e.name.last + " | " + e.job.designation + " | PKR " + e.job.salary)
 );

// Q2: Projects that are currently In Progress
print("");
print("── QUERY 2: All In-Progress projects ──");
db.projects.find(
  { status: "In Progress" },
  { _id: 0, name: 1, status: 1, "manager.name": 1 }
).forEach(p =>
  print("  " + p.name + " | Manager: " + p.manager.name)
);

// Q3: Projects with at least one Completed task
print("");
print("── QUERY 3: Projects with at least one Completed task ──");
db.projects.find(
  { "tasks.status": "Completed" },
  { _id: 0, name: 1 }
).forEach(p => print("  " + p.name));

// Q4: Projects ending before July 2025, sorted by end date
print("");
print("── QUERY 4: Projects ending before July 2025 (sorted by end date) ──");
db.projects.find(
  { end_date: { $lt: new Date("2025-07-01") } },
  { _id: 0, name: 1, status: 1, end_date: 1 }
).sort({ end_date: 1 })
 .forEach(p =>
   print("  " + p.name + " | Status: " + p.status + " | Ends: " + p.end_date.toISOString().split("T")[0])
 );

// Q5: Activity logs for Project Orion (project_id 2001), sorted by time
print("");
print("── QUERY 5: Activity logs for Project Orion (newest first) ──");
db.activity_logs.find(
  { project_id: 2001 },
  { _id: 0, emp_id: 1, task_title: 1, comment: 1, log_time: 1 }
).sort({ log_time: -1 })
 .forEach(l =>
   print("  Emp " + l.emp_id + " | " + l.task_title + " | " + l.comment)
 );


// ================================================================
// SECTION 5 — AGGREGATION QUERIES
// ================================================================

// AGG 1: Count tasks by status for each project
// $unwind flattens the tasks array → one doc per task
// $group then counts how many tasks per (project, status) pair
print("");
print("── AGGREGATION 1: Task status breakdown per project ──");
db.projects.aggregate([
  { $unwind: "$tasks" },
  { $group: {
      _id: { project: "$name", status: "$tasks.status" },
      count: { $sum: 1 }
  }},
  { $sort: { "_id.project": 1, "_id.status": 1 } },
  { $project: { _id: 0, project: "$_id.project", task_status: "$_id.status", count: 1 } }
]).forEach(r =>
  print("  " + r.project + " | " + r.task_status + ": " + r.count + " task(s)")
);

// AGG 2: Average, min, max salary per department
// Groups all employees by their department field
// Uses $avg, $min, $max, $sum accumulators
print("");
print("── AGGREGATION 2: Salary analytics per department ──");
db.employees.aggregate([
  { $group: {
      _id: "$department",
      avg_salary: { $avg: "$job.salary" },
      min_salary: { $min: "$job.salary" },
      max_salary: { $max: "$job.salary" },
      headcount:  { $sum: 1 }
  }},
  { $sort: { avg_salary: -1 } },
  { $project: {
      _id: 0,
      department: "$_id",
      avg_salary: { $round: ["$avg_salary", 0] },
      min_salary: 1,
      max_salary: 1,
      headcount: 1
  }}
]).forEach(r =>
  print("  " + r.department + " | Avg: " + r.avg_salary + " | Min: " + r.min_salary + " | Max: " + r.max_salary + " | Staff: " + r.headcount)
);

// AGG 3 ($lookup — JOIN): Project name + manager full salary details
// Joins projects collection with employees on manager.emp_id = employees._id
// Equivalent to: SELECT p.name, e.salary FROM projects p
//                JOIN employees e ON p.manager_id = e.emp_id
print("");
print("── AGGREGATION 3: Projects with manager salary (via $lookup / JOIN) ──");
db.projects.aggregate([
  { $lookup: {
      from: "employees",
      localField: "manager.emp_id",
      foreignField: "_id",
      as: "manager_info"
  }},
  { $unwind: "$manager_info" },
  { $project: {
      _id: 0,
      project_name: "$name",
      status: 1,
      manager_name:  { $concat: ["$manager_info.name.first", " ", "$manager_info.name.last"] },
      manager_salary: "$manager_info.job.salary",
      manager_dept:   "$manager_info.department"
  }},
  { $sort: { manager_salary: -1 } }
]).forEach(r =>
  print("  " + r.project_name + " | " + r.status + " | Manager: " + r.manager_name + " (" + r.manager_dept + ") | PKR " + r.manager_salary)
);

print("");
print("════════════════════════════════════════════");
print(" ALL SECTIONS COMPLETE.");
print(" Collections: employees, projects,");
print("              stakeholders, activity_logs");
print("════════════════════════════════════════════");
