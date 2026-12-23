"use strict";

const STORAGE_KEY = "rollcall.v1";
const labels = { dashboard: "Dashboard", students: "Students", attendance: "Mark Attendance", reports: "Reports" };
const screen = document.querySelector("#screen");
const pages = {};
let noticeTimer;

function localDate(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(value => String(value).padStart(2, "0")).join("-");
}

function displayDate(value) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" })
    .format(new Date(value + "T12:00:00"));
}

function sampleData() {
  const names = ["Aarav Rao", "Diya Shetty", "Ishaan Kumar", "Meera Hegde", "Nisha Reddy", "Vihaan Patil"];
  const students = names.map((name, index) => ({ id: String(index + 1), name, usn: "DEMO" + String(index + 1).padStart(3, "0") }));
  const records = {};
  for (let offset = 3; offset > 0; offset--) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    records[localDate(date)] = Object.fromEntries(students.map((student, index) => [
      student.id, (offset + index) % 5 === 0 ? "absent" : "present"
    ]));
  }
  return { students, records };
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved?.students) && saved.records && !Array.isArray(saved.records) && typeof saved.records === "object") return saved;
  } catch {
    setTimeout(() => notify("Saved data could not be read. Sample data is displayed."), 0);
  }
  return sampleData();
}

let state = load();

function save(next) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    state = next;
    return true;
  } catch {
    notify("Could not save. Check that browser storage is available.");
    return false;
  }
}

function escapeText(value) {
  const replacements = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value).replace(/[&<>"']/g, character => replacements[character]);
}

function notify(message) {
  clearTimeout(noticeTimer);
  const notice = document.querySelector("#notice");
  notice.textContent = message;
  noticeTimer = setTimeout(() => { notice.textContent = ""; }, 4000);
}

function summary(records) {
  const statuses = Object.values(records);
  return {
    present: statuses.filter(status => status === "present").length,
    absent: statuses.filter(status => status === "absent").length
  };
}

function rate(present, total) {
  return total ? Math.round(100 * present / total) + "%" : "—";
}

function heading(title, description, action = "") {
  return `<div class="heading"><div><h1>${title}</h1><p>${description}</p></div>${action}</div>`;
}

pages.dashboard = parameter => {
  const dates = Object.keys(state.records).sort().reverse();
  const counts = dates.map(date => summary(state.records[date]));
  const present = counts.reduce((sum, count) => sum + count.present, 0);
  const absent = counts.reduce((sum, count) => sum + count.absent, 0);
  const today = localDate();
  const weekday = new Intl.DateTimeFormat("en-IN", { weekday: "short" });
  const week = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setDate(day.getDate() + index - 6);
    const key = localDate(day);
    const saved = Object.hasOwn(state.records, key);
    return `<a href="#attendance/${key}" ${key === today ? 'aria-current="date"' : ""}
      aria-label="${displayDate(key)} · ${saved ? "Attendance saved" : "No saved attendance"}">
      <span>${weekday.format(day)}</span><strong>${day.getDate()}</strong><i class="${saved ? "saved-dot" : ""}" aria-hidden="true"></i></a>`;
  }).join("");
  const savedToday = Object.hasOwn(state.records, today);
  const recent = dates.slice(0, 7).reverse();
  const shortDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });
  screen.innerHTML = `
    <section class="hero"><small>C1 Git Batch</small><h1>Student Attendance Tracker</h1>
    <p>${savedToday ? "Today’s attendance is saved." : "Today’s attendance is ready to mark."}</p>
    <a class="button primary" href="#attendance">${savedToday ? "Review today’s attendance" : "Mark today’s attendance"} <span aria-hidden="true">→</span></a>
    <div class="hero-art" aria-hidden="true"><i class="art-orbit"></i><i class="art-tile">✓</i><i class="art-ball"></i></div></section>
    <section class="week-strip" aria-label="Last seven days">${week}</section>
    <section class="class-overview" aria-labelledby="overview-title">
      <h2 id="overview-title">Class overview</h2>
      <div class="stats">
        <a class="stat stat-roster" href="#students"><span>Students</span><strong>${state.students.length}</strong><small>Open roster ↗</small></a>
        <a class="stat stat-rate" href="#reports"><span>Attendance rate</span><strong>${rate(present, present + absent)}</strong><small>View reports ↗</small></a>
        <a class="stat stat-sessions" href="#dashboard/history"><span>Saved sessions</span><strong>${dates.length}</strong><small>View history ↓</small></a>
      </div>
    </section>
    <section class="panel trend-panel"><div class="panel-head"><div><h2>Attendance trend</h2><p>Present students as a share of each saved session.</p></div></div>
    ${recent.length ? `<ul class="trend" style="--sessions:${recent.length}">${recent.map(date => {
      const { present, absent } = summary(state.records[date]);
      const percentage = rate(present, present + absent);
      return `<li><a href="#attendance/${date}" aria-label="${displayDate(date)}, ${percentage} attendance">
        <strong>${percentage}</strong><span class="trend-track" aria-hidden="true"><span style="--rate:${percentage === "—" ? "0%" : percentage}"></span></span>
        <time datetime="${date}">${shortDate.format(new Date(date + "T12:00:00"))}</time></a></li>`;
    }).join("")}</ul>` : '<p class="empty">Save a session to start tracking attendance.</p>'}</section>
    <section class="panel" id="recent-sessions" tabindex="-1"><div class="panel-head"><div><h2>Recent sessions</h2><p>Open a session to review or correct attendance.</p></div><a class="button" href="#reports">View reports</a></div>
    ${dates.length ? `<div class="table-wrap"><table><thead><tr><th scope="col">Date</th><th scope="col">Present</th><th scope="col">Absent</th><th scope="col">Attendance</th><th scope="col">Action</th></tr></thead>
    <tbody>${dates.slice(0, 5).map((date, index) => {
      const { present, absent } = counts[index];
      return `<tr><td><strong>${displayDate(date)}</strong></td><td>${present}</td><td>${absent}</td><td><span class="badge">${rate(present, present + absent)}</span></td><td><a class="button" href="#attendance/${date}">Open session</a></td></tr>`;
    }).join("")}</tbody></table></div>` : '<p class="empty">No saved sessions yet.</p>'}</section>`;
  if (parameter === "history") screen.querySelector("#recent-sessions").scrollIntoView();
};

function render(focus = false) {
  const [candidate, parameter] = location.hash.slice(1).split("/");
  const page = Object.hasOwn(labels, candidate) ? candidate : "dashboard";
  document.querySelector("#breadcrumb").textContent = labels[page];
  document.title = labels[page] + " · Rollcall";
  for (const link of document.querySelectorAll("nav a")) {
    if (link.hash === "#" + page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (Object.hasOwn(pages, page)) pages[page](parameter);
  else screen.innerHTML = heading(labels[page], "This feature will be available after its branch is merged.");
  if (focus) (page === "dashboard" && parameter === "history" ? screen.querySelector("#recent-sessions") : screen).focus({ preventScroll: page === "dashboard" && parameter === "history" });
}

window.addEventListener("hashchange", () => render(true));
window.addEventListener("DOMContentLoaded", () => {
  document.querySelector("#today").textContent = displayDate(localDate());
  render();
});
