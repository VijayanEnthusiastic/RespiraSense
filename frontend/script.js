/****************************
 * DOM ELEMENTS
 ****************************/
const hrValue = document.getElementById("hrValue");
const rrValue = document.getElementById("rrValue");

const hrCanvas = document.getElementById("hrChart");
const rrCanvas = document.getElementById("rrChart");

/****************************
 * GLOBAL CHART OBJECTS
 ****************************/
let hrChart;
let rrChart;

/****************************
 * INITIALIZE CHARTS (ONCE)
 ****************************/
function initCharts() {

  hrChart = new Chart(hrCanvas, {
    type: "line",
    data: {
      labels: [],
      datasets: [{
        data: [],
        borderColor: "#38bdf8",
        backgroundColor: "rgba(56,189,248,0.15)",
        fill: true,
        tension: 0.4,
        pointRadius: 0
      }]
    },
    options: {
      responsive: true,
      animation: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { display: false },
        y: { display: false }
      }
    }
  });

  rrChart = new Chart(rrCanvas, {
    type: "line",
    data: {
      labels: [],
      datasets: [{
        data: [],
        borderColor: "#22c55e",
        backgroundColor: "rgba(34,197,94,0.15)",
        fill: true,
        tension: 0.4,
        pointRadius: 0
      }]
    },
    options: {
      responsive: true,
      animation: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { display: false },
        y: { display: false }
      }
    }
  });
}

initCharts();

/****************************
 * FETCH REAL-TIME DATA
 ****************************/
async function fetchVitals() {
  try {
    const response = await fetch("/data");
    const data = await response.json();

    const hr = Number(data.heart);
    const rr = Number(data.resp);

    if (isNaN(hr) || isNaN(rr)) return;

    // Update numeric readings
    hrValue.innerText = Math.round(hr);
    rrValue.innerText = Math.round(rr);

    // Update graphs
    updateCharts(hr, rr);

    console.log("Fetched data:", data);

  } catch (error) {
    console.error("Failed to fetch ESP32 data", error);
  }
}

/****************************
 * UPDATE GRAPH DATA
 ****************************/
function updateCharts(hr, rr) {

  hrChart.data.labels.push("");
  hrChart.data.datasets[0].data.push(hr);

  rrChart.data.labels.push("");
  rrChart.data.datasets[0].data.push(rr);

  // Keep only last 30 points
  if (hrChart.data.labels.length > 30) {
    hrChart.data.labels.shift();
    hrChart.data.datasets[0].data.shift();

    rrChart.data.labels.shift();
    rrChart.data.datasets[0].data.shift();
  }

  hrChart.update("none");
  rrChart.update("none");
}

/****************************
 * LOAD STORED DATA
 ****************************/
function updateStoredValues() {
  const pNameEl = document.getElementById("pName");
  const pCondEl = document.getElementById("pCondition");
  const tempEl = document.getElementById("tempValue");

  if (pNameEl) pNameEl.innerText = localStorage.getItem("pName") || "John Doe, 45";
  if (pCondEl) pCondEl.innerText = localStorage.getItem("pCondition") || "Physiotherapy";

  if (tempEl) {
    const storedTemp = localStorage.getItem("temperature");
    if (storedTemp) {
      tempEl.innerText = storedTemp + " °F";
    }
  }
}

// Run on load
updateStoredValues();

/****************************
 * START REAL-TIME LOOP
 ****************************/
setInterval(fetchVitals, 2000);
