const express = require("express");
const router = express.Router();
const db = require("../db");

// GET all students
router.get("/", (req, res) => {
    const sql = "SELECT * FROM students";

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error fetching students",
                error: err
            });
        }

        res.status(200).json(result);
    });
});

// GET student by ID
router.get("/:id", (req, res) => {
    const id = req.params.id;

    const sql = "SELECT * FROM students WHERE id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error fetching student",
                error: err.message
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json(result[0]);
    });
});

// POST - Add a new student
router.post("/", (req, res) => {
    const { name, email, age, course } = req.body;

    const sql = "INSERT INTO students (name, email, age, course) VALUES (?, ?, ?, ?)";

    db.query(sql, [name, email, age, course], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error adding student",
                error: err.message
            });
        }

        res.status(201).json({
            message: "Student added successfully!",
            studentId: result.insertId
        });
    });
});

// PUT - Update student by ID
router.put("/:id", (req, res) => {
    const { id } = req.params;
    const { name, email, age, course } = req.body;

const sql = "UPDATE students SET name = ?, email = ?, age = ?, course = ? WHERE id = ?";

db.query(sql, [name, email, age, course, id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error updating student",
                error: err
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student updated successfully"
        });
    });
});

// DELETE - Delete student by ID
router.delete("/:id", (req, res) => {
    const id = req.params.id;

    const sql = "DELETE FROM students WHERE id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error deleting student",
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student deleted successfully"
        });
    });
});

module.exports = router;