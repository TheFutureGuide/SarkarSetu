/***************************************
 GLOBAL STATE
***************************************/
let selectedCategory = "";
let selectedState = "";

/***************************************
 SCREEN REFERENCES
***************************************/
const screens = {
  category: document.getElementById("selectionScreen"),
  state: document.getElementById("stateScreen"),
  form: document.getElementById("formScreen"),
  result: document.getElementById("resultScreen"),
};

const steps = {
  1: document.getElementById("step1"),
  2: document.getElementById("step2"),
  3: document.getElementById("step3"),
  4: document.getElementById("step4"),
};

/***************************************
 HELPERS
***************************************/
function stripHTML(html) {
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.innerText || div.textContent || "";
}

function speakHindi(text) {
  if (!text || typeof text !== "string") return;
  if (!("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();
  const msg = new SpeechSynthesisUtterance(text);
  msg.lang = "hi-IN";
  msg.rate = 0.9;
  window.speechSynthesis.speak(msg);
}

/***************************************
 SCREEN SWITCHER
***************************************/
function showScreen(screenName, stepNo, voiceText = "") {
  Object.values(screens).forEach(s => s && s.classList.remove("active"));
  screens[screenName]?.classList.add("active");

  Object.values(steps).forEach(s => s && s.classList.remove("active"));
  steps[stepNo]?.classList.add("active");

  if (voiceText) speakHindi(voiceText);
}
function goBackToForm() {
  showScreen("form", 3, "अब अपनी जानकारी फिर से भरें।");
}

/***************************************
 CATEGORY SELECTION
***************************************/
function selectCategory(el, category) {
  document.querySelectorAll(".category-card")
    .forEach(c => c.classList.remove("selected"));

  el.classList.add("selected");
  selectedCategory = category;

  setTimeout(() => {
    showScreen("state", 2, "अब अपना राज्य चुनिए।");
  }, 300);
}

/***************************************
 STATE SELECTION
***************************************/
function selectState(el, state) {
  document.querySelectorAll("#stateScreen .category-card")
    .forEach(c => c.classList.remove("selected"));

  el.classList.add("selected");
  selectedState = state;

  const title = document.getElementById("selectedTitle");
  if (title) {
    title.innerText =
      `आप ${state} राज्य के ${selectedCategory} के लिए योजनाएँ देख रहे हैं`;
  }

  setTimeout(() => {
    showScreen("form", 3, "अब अपनी जानकारी भरिए।");
  }, 300);
}

/***************************************
 CHECK ELIGIBILITY
***************************************/
async function checkEligibility() {
  const resultDiv = document.getElementById("schemesContainer");
  resultDiv.innerHTML = "लोड हो रहा है...";

  try {
    const res = await fetch(
      `http://localhost:5000/api/schemes?category=${encodeURIComponent(
        selectedCategory
      )}&state=${encodeURIComponent(selectedState)}`
    );
console.log("Selected:", selectedCategory, selectedState);
    const schemes = await res.json();
    resultDiv.innerHTML = "";

    if (!Array.isArray(schemes) || schemes.length === 0) {
      resultDiv.innerHTML = "<p>कोई योजना नहीं मिली।</p>";
      goToResult();
      return;
    }

    schemes.forEach(scheme => {
  const schemeId = scheme?._id || "";

  resultDiv.innerHTML += `
    <div class="scheme-card">
      <h3>${scheme?.name || "योजना नाम"}</h3>

      <p><strong>विवरण:</strong> ${scheme?.description || "उपलब्ध नहीं"}</p>
      <p><strong>श्रेणी:</strong> ${scheme?.category || "निर्दिष्ट नहीं"}</p>
      <p><strong>राज्य:</strong> ${scheme?.state || "सभी राज्य"}</p>

      <p><strong>आधिकारिक वेबसाइट:</strong>
        ${
          scheme?.officialLink || scheme?.website
            ? `<a href="${scheme.officialLink || scheme.website}" target="_blank">
                वेबसाइट देखें
              </a>`
            : "उपलब्ध नहीं"
        }
      </p>

   
    </div>
  `;

  explainSchemeAI(schemeId);
});

    goToResult();

  } catch (err) {
    console.error(err);
    resultDiv.innerHTML = "<p>सर्वर त्रुटि</p>";
  }
}
/***************************************
 AI EXPLANATION (ZERO COST – NO API)
***************************************/
function explainSchemeAI(scheme) {
  if (!scheme || !scheme._id) return;

  const box = document.getElementById(`ai-${scheme._id}`);
  if (!box) return;

  const explanation = `
📌 ${scheme.name}

यह एक सरकारी योजना है जो ${scheme.state} राज्य के
${scheme.category} वर्ग के लोगों के लिए बनाई गई है।

योजना का उद्देश्य:
${scheme.description || "जानकारी उपलब्ध नहीं है।"}

यदि आप पात्र हैं, तो आप इस योजना का लाभ ले सकते हैं।
`;

  box.innerText = explanation;
  speakHindi(explanation);
}
/***************************************
 SEARCH
***************************************/
function filterSchemes() {
  const input = document.getElementById("searchInput");
  if (!input) return;

  const value = input.value.toLowerCase();

  document.querySelectorAll(".scheme-card").forEach(card => {
    card.style.display =
      card.innerText.toLowerCase().includes(value)
        ? "block"
        : "none";
  });
}
function goBackToState() {
  showScreen("state", 2, "कृपया राज्य चुनिए");
}
function goBackToCategory() {
  showScreen("category", 1);
}

function goBackToForm() {
  showScreen("form", 3);
}
/***************************************
 NAVIGATION
***************************************/
function goToResult() {
  showScreen("result", 4, "आपके लिए योजनाएँ दिखा दी गई हैं।");
}

function restart() {
  selectedCategory = "";
  selectedState = "";
  showScreen("category", 1, "नई खोज शुरू करें।");
}
function sendAnalytics(scheme) {
  fetch("http://localhost:5000/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      event: "SCHEME_VIEW",
      category: scheme.category,
      state: scheme.state,
      schemeName: scheme.name
    })
  });
}
/***************************************
 AUTO LOAD
***************************************/
window.onload = () => {
  showScreen("category", 1, "सरकार सेतु में आपका स्वागत है।");
};