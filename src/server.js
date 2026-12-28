const express = require("express");
const path = require("path");
const db = require("./db");
const studentRoutes = require("./routes/students");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));
app.use("/api/students", studentRoutes);

app.get("/", (req, res) => {
    res.send("Student Management REST API is running!");
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});