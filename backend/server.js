import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { MongoClient } from "mongodb";

const app = express();
const PORT = 5000;
const MONGO_URL = "mongodb://127.0.0.1:27017";

// middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.json());

let schemesDB;
let analyticsDB;

/********************************
 🔌 MongoDB Connection
*********************************/
MongoClient.connect(MONGO_URL)
  .then(async (client) => {
    schemesDB = client.db("sarkarsetu");
    analyticsDB = client.db("sarkar_setu");

    console.log("✅ MongoDB connected");

    const count = await schemesDB
      .collection("schemes")
      .countDocuments();

    console.log("📦 Total schemes:", count);
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

/********************************
 ANALYTICS API
*********************************/
app.post("/api/analytics", async (req, res) => {
  try {
    await analyticsDB.collection("analytics").insertOne({
      ...req.body,
      createdAt: new Date(),
    });

    res.json({ success: true });
  } catch (err) {
    console.error("Analytics Error:", err);
    res.status(500).json({ error: "Analytics save failed" });
  }
});

/********************************
 SCHEMES API (FIXED)
*********************************/
app.get("/api/schemes", async (req, res) => {
  try {
    const { category, state } = req.query;

    console.log("Query:", category, state);

    if (!category || !state) {
      return res
        .status(400)
        .json({ error: "Missing category or state" });
    }

    if (!schemesDB) {
      return res
        .status(500)
        .json({ error: "Database not connected" });
    }

    const schemes = await schemesDB
      .collection("schemes")
      .find({
        category: category,
        state: state,
      })
      .toArray();

    res.json(schemes);

  } catch (err) {
    console.error("API ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});
/********************************
 DASHBOARD APIs
*********************************/
app.get("/api/dashboard/category", async (req, res) => {
  const data = await Analytics.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 } } }
  ]);
  res.json(data);
});

app.get("/api/dashboard/state", async (req, res) => {
  const data = await Analytics.aggregate([
    { $group: { _id: "$state", count: { $sum: 1 } } }
  ]);
  res.json(data);
});

app.get("/api/dashboard/schemes", async (req, res) => {
  const data = await Analytics.aggregate([
    { $group: { _id: "$schemeName", views: { $sum: 1 } } },
    { $sort: { views: -1 } }
  ]);
  res.json(data);
});

app.get("/api/dashboard/budget", async (req, res) => {
  const data = await Analytics.aggregate([
    {
      $group: {
        _id: { state: "$state", category: "$category" },
        users: { $sum: 1 }
      }
    },
    {
      $project: {
        state: "$_id.state",
        category: "$_id.category",
        estimatedBudget: { $multiply: ["$users", 6000] }
      }
    }
  ]);
  res.json(data);
});


/********************************
 SERVER START
*********************************/
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});