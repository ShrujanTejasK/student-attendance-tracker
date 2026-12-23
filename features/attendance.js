"use strict";

pages.attendance = parameter => {
  screen.innerHTML = heading("Mark attendance", "Choose a date, mark the roster, and save the session.") + `
    <section class="panel"><form id="attendance-form">
      <div class="toolbar attendance-toolbar"><label>Session date<input required type="date" id="attendance-date"></label>
      <button type="button" id="mark-all">Mark all present</button></div>
      <div id="attendance-list"></div>
      <div class="toolbar attendance-toolbar"><div class="attendance-progress"><span class="muted" id="attendance-count" aria-live="polite"></span>
      <progress id="attendance-progress" aria-label="Roster marked" max="1" value="0"></progress></div>
      <button class="primary" id="save-attendance" type="submit">Save attendance</button></div>
    </form></section>`;

  const form = screen.querySelector("form");
  const date = screen.querySelector("#attendance-date");
  const list = screen.querySelector("#attendance-list");
  const counter = screen.querySelector("#attendance-count");
  const progress = screen.querySelector("#attendance-progress");
  const markAll = screen.querySelector("#mark-all");
  const submit = screen.querySelector("#save-attendance");
  const drafts = new Map();
  date.max = localDate();
  date.value = /^\d{4}-\d{2}-\d{2}$/.test(parameter ?? "") ? parameter : localDate();
  if (!date.value || date.value > date.max) date.value = localDate();

  function currentDraft() {
    if (!drafts.has(date.value)) drafts.set(date.value, { ...state.records[date.value] });
    return drafts.get(date.value);
  }

  function updateCount() {
    const draft = currentDraft();
    const marked = state.students.filter(student => draft[student.id]).length;
    const { present, absent } = summary(draft);
    counter.textContent = `${present} present · ${absent} absent · ${state.students.length - marked} unmarked`;
    progress.max = Math.max(1, state.students.length);
    progress.value = marked;
  }

  function drawList() {
    const draft = currentDraft();
    const enabled = Boolean(state.students.length && date.value && date.validity.valid);
    markAll.disabled = submit.disabled = !enabled;
    if (!enabled) {
      list.innerHTML = state.students.length ? '<p class="empty">Choose a valid date.</p>'
        : '<p class="empty">Add students before taking attendance. <a class="button" href="#students">Open roster</a></p>';
    } else {
      list.innerHTML = `<div class="table-wrap"><table><thead><tr><th scope="col">Student</th><th scope="col">USN</th><th scope="col">Status</th></tr></thead>
      <tbody>${state.students.map(student => `<tr><td><strong>${escapeText(student.name)}</strong></td><td>${escapeText(student.usn)}</td>
        <td><fieldset class="status-options"><legend class="sr-only">Attendance for ${escapeText(student.name)}</legend>
        ${["present", "absent"].map(status => `<label><input type="radio" required name="${escapeText(student.id)}" value="${status}" ${draft[student.id] === status ? "checked" : ""}><span>${status}</span></label>`).join("")}</fieldset></td></tr>`).join("")}</tbody></table></div>`;
    }
    updateCount();
  }

  date.oninput = drawList;
  list.onchange = event => {
    if (event.target.type === "radio") currentDraft()[event.target.name] = event.target.value;
    updateCount();
  };
  markAll.onclick = () => {
    const draft = currentDraft();
    for (const student of state.students) draft[student.id] = "present";
    drawList();
  };
  form.onsubmit = event => {
    event.preventDefault();
    if (submit.disabled || !form.reportValidity()) return;
    const records = { ...state.records, [date.value]: { ...currentDraft() } };
    if (save({ ...state, records })) {
      const { present, absent } = summary(records[date.value]);
      notify(`Attendance saved for ${displayDate(date.value)}. Present: ${present}, Absent: ${absent}.`);
    }
  };
  drawList();
};
