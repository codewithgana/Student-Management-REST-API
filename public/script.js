
const API_URL = "/api/students";

let students = [];
let isEditing = false;

// NAVIGATION
function showPage(page) {
    document.querySelectorAll(".page").forEach(p =>
        p.classList.add("hidden")
    );

    document.getElementById(page + "Page").classList.remove("hidden");

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.page === page);
    });

    const titles = {
        dashboard: "Dashboard Overview",
        students: "All Students",
        add: isEditing ? "Update Student" : "Student Registration"
    };

    document.getElementById("pageTitle").textContent = titles[page];

    if (page === "add" && !isEditing) {
        resetForm();
    }

    if (page === "students" || page === "dashboard") {
        loadStudents();
    }
}

// TOAST
function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => toast.classList.remove("show"), 2500);
}

// LOAD STUDENTS
async function loadStudents() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) throw new Error("Unable to fetch students");

        students = await response.json();

        renderStudents();
        updateDashboard();

    } catch (error) {
        console.error(error);
        showToast("Unable to load students.");
    }
}

// DASHBOARD
function updateDashboard() {
    document.getElementById("totalStudents").textContent = students.length;

    const courses = new Set(
        students.map(s => s.course).filter(Boolean)
    );

    document.getElementById("totalCourses").textContent = courses.size;

    const average = students.length
        ? students.reduce((sum, s) => sum + Number(s.age || 0), 0) / students.length
        : 0;

    document.getElementById("averageAge").textContent = average.toFixed(1);

    const recent = [...students].reverse().slice(0, 5);

    document.getElementById("recentStudents").innerHTML =
        recent.length
            ? recent.map(s => `
                <tr>
                    <td>#${s.id}</td>
                    <td>${escapeHTML(s.name)}</td>
                    <td>${escapeHTML(s.email)}</td>
                    <td>${escapeHTML(s.course)}</td>
                    <td>${s.age}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="5">No students found.</td></tr>`;
}

// DISPLAY STUDENTS
function renderStudents(list = students) {
    document.getElementById("studentsTable").innerHTML =
        list.length
            ? list.map(s => `
                <tr>
                    <td>#${s.id}</td>
                    <td>${escapeHTML(s.name)}</td>
                    <td>${escapeHTML(s.email)}</td>
                    <td>${s.age}</td>
                    <td>${escapeHTML(s.course)}</td>
                    <td>
                        <button class="action-btn"
                            onclick="editStudent(${s.id})">
                            Edit
                        </button>

                        <button class="action-btn delete-btn"
                            onclick="deleteStudent(${s.id})">
                            Delete
                        </button>
                    </td>
                </tr>
            `).join("")
            : `<tr><td colspan="6">No students found.</td></tr>`;
}

// HTML ESCAPING
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ADD / UPDATE FORM
document.getElementById("studentForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const id = document.getElementById("studentId").value;

    const student = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        age: Number(document.getElementById("age").value),
        phone: document.getElementById("phone").value.trim(),
        course: document.getElementById("course").value.trim()
    };

    if (!student.name || !student.email || !student.age || !student.course) {
        showToast("Please fill all required fields.");
        return;
    }

    const button = document.getElementById("submitBtn");
    button.disabled = true;
    button.textContent = id ? "Updating..." : "Saving...";

    try {
        const response = await fetch(
            id ? `${API_URL}/${id}` : API_URL,
            {
                method: id ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(student)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Request failed");
        }

        showToast(result.message || "Student saved successfully!");

        resetForm();
        await loadStudents();
        showPage("students");

    } catch (error) {
        showToast(error.message);
    } finally {
        button.disabled = false;
        button.textContent = "Save Student ↗";
    }
});

// EDIT STUDENT
function editStudent(id) {
    const student = students.find(s => Number(s.id) === Number(id));

    if (!student) {
        showToast("Student not found.");
        return;
    }

    isEditing = true;

    document.getElementById("studentId").value = student.id;
    document.getElementById("name").value = student.name || "";
    document.getElementById("email").value = student.email || "";
    document.getElementById("age").value = student.age || "";
    document.getElementById("phone").value = student.phone || "";
    document.getElementById("course").value = student.course || "";

    document.getElementById("formTitle").textContent = "Update Student";
    document.getElementById("submitBtn").textContent = "Update Student ↗";

    showPage("add");
}

// DELETE STUDENT
async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Delete failed");
        }

        showToast(result.message || "Student deleted successfully!");

        await loadStudents();

    } catch (error) {
        showToast(error.message);
    }
}

// SEARCH
document.getElementById("searchInput").addEventListener("input", function() {
    const query = this.value.toLowerCase();

    const filtered = students.filter(s =>
        [s.name, s.email, s.course, s.id]
            .some(value =>
                String(value ?? "").toLowerCase().includes(query)
            )
    );

    renderStudents(filtered);
});

// RESET FORM
function resetForm() {
    document.getElementById("studentForm").reset();
    document.getElementById("studentId").value = "";

    document.getElementById("formTitle").textContent = "Add New Student";
    document.getElementById("submitBtn").textContent = "Save Student ↗";

    isEditing = false;
}

// NAVIGATION EVENTS
document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", function(e) {
        e.preventDefault();

        showPage(this.dataset.page);
    });
});

// START APPLICATION
loadStudents();
