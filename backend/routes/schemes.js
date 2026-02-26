router.get("/", async (req, res) => {
  try {
    const { category, state } = req.query;

    const query = {
      category: { $regex: new RegExp(`^${category}$`, "i") },
      $or: [
        { state: { $regex: new RegExp(`^${state}$`, "i") } },
        { state: "All" },
        { state: "India" }
      ]
    };
    app.get("/api/schemes", async (req, res) => {
  const { category, state } = req.query;

  console.log("Query:", category, state); // ✅ SAFE

  // बाकी code
});

    const schemes = await Scheme.find(query);
    res.json(schemes);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});