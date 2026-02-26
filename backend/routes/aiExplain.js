import express from "express";
import { ObjectId } from "mongodb";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { schemeId } = req.body;
    const db = req.schemesDB;

    if (!schemeId) {
      return res.json({ explanation: "योजना की जानकारी उपलब्ध नहीं है।" });
    }

    const scheme = await db.collection("schemes").findOne({
      _id: new ObjectId(schemeId)
    });

    if (!scheme) {
      return res.json({ explanation: "यह योजना नहीं मिली।" });
    }

    // ✅ RULE‑BASED HINDI EXPLANATION (NO AI)
    const explanation = `
<b>📌 ${scheme.name}</b><br><br>

यह एक सरकारी योजना है जो <b>${scheme.state}</b> राज्य के
<b>${scheme.category}</b> वर्ग के लोगों के लिए बनाई गई है।<br><br>

<b>📝 योजना का उद्देश्य:</b><br>
${scheme.description || "जानकारी उपलब्ध नहीं है।"}<br><br>

<b>✅ पात्रता:</b><br>
${
  Array.isArray(scheme.eligibility)
    ? scheme.eligibility.join(", ")
    : "जानकारी उपलब्ध नहीं है।"
}<br><br>

<b>📄 आवश्यक दस्तावेज़:</b><br>
${
  Array.isArray(scheme.documents)
    ? scheme.documents.join(", ")
    : "जानकारी उपलब्ध नहीं है।"
}<br><br>

यदि आप पात्र हैं, तो आप इस योजना का लाभ ले सकते हैं।
    `;

    res.json({ explanation });

  } catch (err) {
    console.error(err);
    res.json({ explanation: "योजना का विवरण लोड नहीं हो सका।" });
  }
});

export default router;