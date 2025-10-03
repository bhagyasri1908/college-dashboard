const db = require("./database");

const seedColleges = [
  { name: "ABC Engineering College", location: "Hyderabad", course: "Computer Science", fee: 120000 },
  { name: "XYZ Institute of Technology", location: "Bangalore", course: "Electronics", fee: 100000 },
  { name: "Sunrise Business School", location: "Chennai", course: "MBA", fee: 150000 },
  { name: "Greenfield Medical College", location: "Hyderabad", course: "MBBS", fee: 250000 }
];

db.serialize(() => {
  seedColleges.forEach(college => {
    db.run(`INSERT INTO colleges (name, location, course, fee) VALUES (?, ?, ?, ?)`,
      [college.name, college.location, college.course, college.fee],
      (err) => {
        if (err) console.error("⚠️ Already seeded or error:", err.message);
      }
    );
  });
});

console.log("✅ Seeding complete.");
