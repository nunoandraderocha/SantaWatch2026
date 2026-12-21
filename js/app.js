import { EVENTS, getEventIndex, getNextEvent } from "./timeline.js";
import { CAMERAS } from "./cameras.js";

const $ = (id) => document.getElementById(id);
const formatter = new Intl.DateTimeFormat("pt-PT", { timeZone: "Europe/Lisbon", day: "2-digit", month: "2-digit", year: "numeric" });
const timeFormatter = new Intl.DateTimeFormat("pt-PT", { timeZone: "Europe/Lisbon", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
let selectedCamera = "square";
let testIndex = null;
let lastLogKey = "";
let map;
const markers = {};

function lisbonNow() {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Lisbon" }));
}
function addLog(message) {
  const now = timeFormatter.format(lisbonNow());
  const entry = document.createElement("p");
  const time = document.createElement("time");
  const text = document.createElement("span");
  time.textContent = now; text.textContent = message;
  entry.append(time, text); $("log-entries").prepend(entry);
  while ($("log-entries").children.length > 12) $("log-entries").lastElementChild.remove();
}
function selectCamera(id) {
  if (!CAMERAS[id]) return;
  selectedCamera = id;
  const camera = CAMERAS[id];
  $("camera-title").textContent = camera.code + " · " + camera.title;
  $("cam-code").textContent = "CAM " + camera.code.slice(-2) + " / " + camera.short;
  $("cam-coords").textContent = camera.coords;
  $("camera-description").textContent = camera.description;
  $("camera-index").textContent = Object.keys(CAMERAS).indexOf(id) + 1 + " / 04";
  $("camera-view").dataset.scene = id;
  setCameraVideo(camera);
  document.querySelectorAll(".camera-choice").forEach(button => button.classList.toggle("active", button.dataset.camera === id));
  Object.entries(markers).forEach(([key, marker]) => marker.setStyle({ color: key === id ? "#e4c47d" : "#b9dca8", fillColor: key === id ? "#e4c47d" : "#b9dca8" }));
}
function setCameraVideo(camera) {
  const video = $("camera-video");
  const view = $("camera-view");
  if (!video || !camera.video) {
    view.classList.remove("has-video");
    if (video) { video.pause(); video.removeAttribute("src"); video.load(); }
    return;
  }
  const nextSource = new URL(camera.video, document.baseURI).href;
  if (video.src === nextSource) return;
  view.classList.remove("has-video");
  video.pause();
  video.src = camera.video;
  video.load();
  const reveal = () => {
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) view.classList.add("has-video");
    video.play().catch(() => view.classList.remove("has-video"));
  };
  video.addEventListener("canplay", reveal, { once: true });
  video.addEventListener("error", () => view.classList.remove("has-video"), { once: true });
  if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) reveal();
}
function renderTimeline(index) {
  document.querySelectorAll("#timeline li").forEach((item, i) => {
    item.classList.toggle("done", index >= i);
    item.classList.toggle("current", index === i);
    item.querySelector("b").textContent = index > i ? "CONCLUÍDO" : index === i ? "EM CURSO" : "EM ESPERA";
  });
}
function renderState(now) {
  const index = testIndex === null ? getEventIndex(now) : testIndex;
  const active = index >= 0 ? EVENTS[index] : null;
  $("local-clock").textContent = timeFormatter.format(now);
  $("cam-date").textContent = formatter.format(now);
  $("camera-view").classList.toggle("detected", Boolean(active && index >= 1));
  $("tracked-count").textContent = active && index >= 1 ? "01" : "00";
  renderTimeline(index);
  if (active) {
    $("alert-title").textContent = active.alert;
    $("alert-message").textContent = active.description;
    $("alert-strip").style.borderColor = index >= 4 ? "#597b53" : "#665637";
    if (active.camera !== selectedCamera && testIndex === null) selectCamera(active.camera);
    const key = active.id + formatter.format(now);
    if (key !== lastLogKey) { addLog(active.log); lastLogKey = key; }
  } else {
    $("alert-title").textContent = "VIGILÂNCIA DE ROTINA";
    $("alert-message").textContent = "Todas as unidades em estado de prontidão. Sem ocorrências relevantes.";
    $("alert-strip").style.borderColor = "#344631";
  }
  const next = testIndex === null ? getNextEvent(now) : EVENTS[Math.min(index + 1, EVENTS.length - 1)];
  const christmas = new Date(now.getFullYear(), 11, 24, 23, 35, 0);
  if (now > christmas) christmas.setFullYear(christmas.getFullYear() + 1);
  const target = active && index < EVENTS.length - 1 ? new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 35) : christmas;
  if (active && index >= 0 && index < 3) {
    const mins = Math.max(0, next.minute - (now.getHours() * 60 + now.getMinutes()));
    $("countdown").textContent = "00d 00:" + String(mins).padStart(2, "0") + ":00";
    $("countdown-label").textContent = "Próximo evento · " + next.at;
  } else if (index >= 3 && index < 5) {
    $("countdown").textContent = "OPERAÇÃO";
    $("countdown-label").textContent = "Acompanhamento em curso";
  } else if (index === 5) {
    $("countdown").textContent = "CONCLUÍDA";
    $("countdown-label").textContent = "Obrigado, Matosinhos. Feliz Natal!";
  } else {
    const diff = Math.max(0, christmas - now);
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor(diff % 86400000 / 3600000);
    const minutes = Math.floor(diff % 3600000 / 60000);
    const seconds = Math.floor(diff % 60000 / 1000);
    $("countdown").textContent = String(days).padStart(2, "0") + "d " + [hours, minutes, seconds].map(n => String(n).padStart(2, "0")).join(":");
    $("countdown-label").textContent = "Início previsto · 24 Dezembro · 23:35";
  }
  if (map && active && active.camera && markers[active.camera]) map.panTo(markers[active.camera].getLatLng(), { animate: true, duration: .5 });
}
function initMap() {
  if (!window.L) { $("map").textContent = "Mapa indisponível — as câmaras continuam operacionais."; return; }
  map = L.map("map", { zoomControl: false, scrollWheelZoom: false }).setView([41.183, -8.696], 14);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
  L.control.zoom({ position: "bottomright" }).addTo(map);
  Object.entries(CAMERAS).forEach(([id, camera]) => {
    const marker = L.circleMarker([camera.lat, camera.lng], { radius: 6, color: "#b9dca8", fillColor: "#b9dca8", fillOpacity: .9, weight: 2 }).addTo(map).bindTooltip(camera.code + " · " + camera.title);
    marker.on("click", () => selectCamera(id));
    markers[id] = marker;
  });
  const route = [[41.1912,-8.7041],[41.1845,-8.7005],[41.1768,-8.6904],[41.1824,-8.6891]];
  L.polyline(route, { color: "#d9b66b", weight: 2, opacity: .8, dashArray: "5 7" }).addTo(map);
  setTimeout(() => map.invalidateSize(), 200);
}
document.querySelectorAll(".camera-choice").forEach(button => button.addEventListener("click", () => selectCamera(button.dataset.camera)));
$("test-toggle").addEventListener("click", () => {
  if (testIndex === null) { testIndex = -1; $("test-toggle").textContent = "AVANÇAR ENSAIO"; addLog("Modo de ensaio activado."); }
  else { testIndex = Math.min(testIndex + 1, EVENTS.length - 1); }
  const event = EVENTS[testIndex];
  if (event) { selectCamera(event.camera); addLog("[ENSAIO] " + event.log); }
  renderState(lisbonNow());
});
$("test-next").addEventListener("click", () => {
  testIndex = testIndex === null ? 0 : Math.min(testIndex + 1, EVENTS.length - 1);
  if (EVENTS[testIndex]) { selectCamera(EVENTS[testIndex].camera); addLog("[ENSAIO] " + EVENTS[testIndex].log); }
  $("test-toggle").textContent = "AVANÇAR ENSAIO"; renderState(lisbonNow());
});
$("test-prev").addEventListener("click", () => {
  testIndex = testIndex === null ? 0 : Math.max(0, testIndex - 1);
  if (EVENTS[testIndex]) selectCamera(EVENTS[testIndex].camera);
  $("test-toggle").textContent = "AVANÇAR ENSAIO"; renderState(lisbonNow());
});
$("test-reset").addEventListener("click", () => { testIndex = null; lastLogKey = ""; $("test-toggle").textContent = "INICIAR ENSAIO"; addLog("Modo de ensaio terminado. Relógio real retomado."); renderState(lisbonNow()); });
selectCamera(selectedCamera);
initMap();
renderState(lisbonNow());
setInterval(() => renderState(lisbonNow()), 1000);
