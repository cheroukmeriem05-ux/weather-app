const $ = (id) => document.getElementById(id);
const formatDate = (t) => new Date(t).toLocaleString("en-GB", { timeZone: "Africa/Algiers" });

async function api(url, options) {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

async function loadCurrent() {
  try {
    const r = await api("/api/readings/current");
    $("temperature").textContent = r.temperature;
    $("humidity").textContent = r.humidity;
    $("updated").textContent = "Last reading: " + formatDate(r.timestamp);
  } catch (err) {
    $("temperature").textContent = $("humidity").textContent = "--";
    $("updated").textContent = err.message;
  }
}

function fillTable(tbody, readings, withDelete) {
  tbody.innerHTML = "";
  for (const r of readings) {
    const row = tbody.insertRow();
    for (const value of [formatDate(r.timestamp), r.temperature + " °C", r.humidity + " %"]) {
      row.insertCell().textContent = value;
    }
    if (withDelete) {
      const btn = document.createElement("button");
      btn.textContent = "Delete";
      btn.onclick = async () => {
        try {
          await api("/api/readings/" + r._id, { method: "DELETE" });
          await refresh();
        } catch (err) {
          $("status").textContent = err.message;
        }
      };
      row.insertCell().appendChild(btn);
    }
  }
}

async function refresh() {
  await loadCurrent();
  try {
    fillTable($("last24"), await api("/api/readings/last24"), false);
    fillTable($("all"), await api("/api/readings"), true);
  } catch (err) {
    $("status").textContent = err.message;
  }
}

$("fetchBtn").onclick = async () => {
  $("fetchBtn").disabled = true;
  $("status").textContent = "Fetching…";
  try {
    await api("/api/readings/fetch-now", { method: "POST" });
    $("status").textContent = "New reading saved.";
    await refresh();
  } catch (err) {
    $("status").textContent = "Fetch failed: " + err.message;
  }
  $("fetchBtn").disabled = false;
};

refresh();
setInterval(refresh, 5 * 60 * 1000);
