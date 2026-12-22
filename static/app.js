const $ = id => document.getElementById(id);

function fill(id, items, empty) {
  $(id).replaceChildren(...(items.length ? items : [empty]).map(text => {
    const li = document.createElement("li");
    li.textContent = text;
    return li;
  }));
}

async function loadHistory() {
  try {
    const rows = await (await fetch("/api/history")).json();
    fill("history", rows.map(r => `${r.company}: ${r.score}/100, ${r.verdict}`), "No checks yet.");
  } catch { fill("history", [], "History could not be loaded."); }
}

$("form").addEventListener("submit", async e => {
  e.preventDefault();
  const button = e.target.querySelector("button");
  button.disabled = true;
  $("result").hidden = true;
  $("status").textContent = "Checking…";
  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(e.target)))
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    $("score").textContent = data.score + "/100";
    $("verdict").textContent = data.verdict;
    $("stamp").className = data.score >= 60 ? "high" : data.score >= 30 ? "mid" : "low";
    $("summary").textContent = data.ai ? data.ai.summary : "AI analysis unavailable. This score uses rule checks only.";
    fill("flags", [...data.flags, ...(data.ai?.reasons || [])], "None found.");
    fill("checks", data.checks, "No company domain to check.");
    fill("advice", data.ai?.advice || [], "Verify the offer directly with the company.");
    $("result").hidden = false;
    $("status").textContent = "";
    loadHistory();
  } catch (err) {
    $("status").textContent = err.message || "Check failed. Is the server running?";
  } finally {
    button.disabled = false;
  }
});

loadHistory();
