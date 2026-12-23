"use strict";

pages.reports = () => {
  const dates = Object.keys(state.records).sort().reverse();
  screen.innerHTML = heading("Reports", "Review class sessions and individual attendance rates.",
    '<button class="primary" id="export-report">Export filtered report CSV</button>') + `
    <section class="panel"><div class="panel-head"><div><h2>Student attendance</h2><p>Rates use each student's marked sessions.</p></div>
    <div class="report-filters"><label>Session<select id="report-date"><option value="">All sessions</option>
    ${dates.map(date => `<option value="${date}">${displayDate(date)}</option>`).join("")}</select></label><label>Attendance rate<select id="report-rate"><option value="">All students</option><option value="low">Below 75%</option></select></label></div></div>
    <div id="student-report"></div></section>
    <section class="panel"><div class="panel-head"><h2>Session history</h2></div>
    ${dates.length ? `<div class="table-wrap"><table><thead><tr><th scope="col">Date</th><th scope="col">Present</th><th scope="col">Absent</th><th scope="col">Action</th></tr></thead>
    <tbody>${dates.map(date => {
      const { present, absent } = summary(state.records[date]);
      return `<tr><td>${displayDate(date)}</td><td>${present}</td><td>${absent}</td><td><a class="button" href="#attendance/${date}">Edit session</a></td></tr>`;
    }).join("")}</tbody></table></div>` : '<p class="empty">No saved sessions yet.</p>'}</section>`;

  const filter = screen.querySelector("#report-date");

  const rateFilter = screen.querySelector("#report-rate");

  function reportRows() {
    const selectedDates = filter.value ? [filter.value] : dates;
    return state.students.map(student => {
      const statuses = selectedDates.map(date => state.records[date][student.id]);
      const { present, absent } = summary(statuses);
      const marked = present + absent;
      return { ...student, present, absent, percentage: rate(present, marked), low: marked > 0 && present * 4 < marked * 3 };
    }).filter(row => rateFilter.value !== "low" || row.low);
  }

  function drawReport() {
    const rows = reportRows();
    screen.querySelector("#export-report").disabled = !rows.length;
    screen.querySelector("#student-report").innerHTML = rows.length ? `<div class="table-wrap"><table><thead><tr>
      <th scope="col">Student</th><th scope="col">USN</th><th scope="col">Present</th><th scope="col">Absent</th><th scope="col">Attendance</th></tr></thead>
      <tbody>${rows.map(row => `<tr><td><strong>${escapeText(row.name)}</strong></td><td>${escapeText(row.usn)}</td>
        <td>${row.present}</td><td>${row.absent}</td><td><span class="badge ${row.low ? "low" : ""}">${row.percentage}</span></td></tr>`).join("")}</tbody></table></div>`
      : '<p class="empty">No students match the selected filters.</p>';
  }

  filter.onchange = drawReport;
  rateFilter.onchange = drawReport;
  screen.querySelector("#export-report").onclick = () => {
    const rows = [["Name", "USN", "Present", "Absent", "Attendance"], ...reportRows().map(row =>
      [row.name, row.usn, row.present, row.absent, row.percentage === "—" ? "" : row.percentage])];
    const csv = rows.map(row => row.map(value => {
      const cell = String(value);
      const safe = /^[\s]*[=+@-]/.test(cell) || /^[\t\r\n]/.test(cell) ? "'" + cell : cell;
      return '"' + safe.replaceAll('"', '""') + '"';
    }).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `rollcall-${filter.value || "all-sessions"}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  drawReport();
};
