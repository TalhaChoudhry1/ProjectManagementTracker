
# Project Management Tracker — MongoDB

A NoSQL database project built with MongoDB that models a real-world project management system. Designed as part of the Advanced Database Management Systems (ADBMS) course at PUCIT.

---

## Overview

This project re-implements an 11-table relational Oracle schema as a MongoDB document model — demonstrating key NoSQL design decisions around embedding vs. referencing, aggregation pipelines, and index optimization.

---

## Schema Design

Four collections replace 11 relational tables:

| Collection | Design Decision |
|---|---|
| `employees` | Department and job embedded — always read together, no join needed |
| `projects` | Tasks and milestones embedded — tightly coupled to the project document |
| `stakeholders` | Separate collection — referenced by projects, reused across multiple |
| `activity_logs` | Separate collection — grows unbounded, embedding would bloat projects |

> **Why not embed everything?**  
> Activity logs are append-heavy and grow without limit. Embedding them inside project documents would cause unbounded document growth and hurt write performance — so they're kept as a separate collection with indexed foreign references.

---

## Features

- **DDL** — Schema design with justification for embedding vs. referencing choices  
- **DML** — `insertMany` for 12 employees, 5 stakeholders, 4 projects (with nested tasks, milestones), and 10 activity logs  
- **CRUD** — Create, Read, Update (including nested array update with `$`), Delete  
- **Indexes** — 7 indexes on high-query fields (`department`, `salary`, `status`, `emp_id`, etc.)  
- **Filter & Sort Queries** — 5 queries covering salary filters, project status, date ranges, and log retrieval  
- **Aggregation Pipelines** — 3 pipelines:
  - Task status breakdown per project (`$unwind` + `$group`)
  - Salary analytics per department (`$avg`, `$min`, `$max`)
  - Project-manager join (`$lookup` — equivalent to SQL JOIN)

---

## How to Run

**Prerequisites:** MongoDB installed with `mongosh` available.

```bash
# Option 1 — Load the script directly in mongosh
mongosh
> load("pmt_mongodb.js")

# Option 2 — Paste sections directly into mongosh shell
```

All output is printed inline as each section runs. Expected final output:

```
════════════════════════════════════════
 ALL SECTIONS COMPLETE.
 Collections: employees, projects,
              stakeholders, activity_logs
════════════════════════════════════════
```

---

## Project Structure

```
project-management-tracker/
├── pmt_mongodb.js    # Full implementation: schema, data, queries, aggregations
└── README.md
```

---

## Concepts Demonstrated

- Document-oriented schema design
- Embedding vs. referencing trade-off analysis
- Aggregation pipeline stages: `$unwind`, `$group`, `$lookup`, `$project`, `$sort`
- Index strategy for read-heavy queries
- Nested array updates using positional operator `$`
- MongoDB equivalents of SQL: JOIN, GROUP BY, ORDER BY, WHERE

---

## Tech Stack

- **Database:** MongoDB
- **Shell:** mongosh (MongoDB Shell)
- **Language:** JavaScript (mongosh scripting)
