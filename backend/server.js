const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const db = require("./database");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

// ✅ Get all colleges with optional filters
app.get("/colleges", (req, res) => {
  let { location, course, minFee, maxFee, search, sort } = req.query;
  let sql = "SELECT * FROM colleges WHERE 1=1";
  let params = [];

  if (location) {
    sql += " AND location = ?";
    params.push(location);
  }
  if (course) {
    sql += " AND course = ?";
    params.push(course);
  }
  if (minFee) {
    sql += " AND fee >= ?";
    params.push(minFee);
  }
  if (maxFee) {
    sql += " AND fee <= ?";
    params.push(maxFee);
  }
  if (search) {
    sql += " AND name LIKE ?";
    params.push(`%${search}%`);
  }
  if (sort === "low") sql += " ORDER BY fee ASC";
  if (sort === "high") sql += " ORDER BY fee DESC";

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ✅ Add a review
app.post("/reviews", (req, res) => {
  const { collegeId, rating, comment } = req.body;
  db.run(
    `INSERT INTO reviews (collegeId, rating, comment) VALUES (?, ?, ?)`,
    [collegeId, rating, comment],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, collegeId, rating, comment });
    }
  );
});

// ✅ Get all reviews
app.get("/reviews", (req, res) => {
  db.all("SELECT * FROM reviews", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ✅ Add to favorites
app.post("/favorites", (req, res) => {
  const { collegeId } = req.body;
  db.run(
    `INSERT INTO favorites (collegeId) VALUES (?)`,
    [collegeId],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, collegeId });
    }
  );
});

// ✅ Get favorites
app.get("/favorites", (req, res) => {
  db.all(
    "SELECT f.id, c.* FROM favorites f JOIN colleges c ON f.collegeId = c.id",
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// ✅ Remove favorite
app.delete("/favorites/:id", (req, res) => {
  db.run(`DELETE FROM favorites WHERE id = ?`, [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
