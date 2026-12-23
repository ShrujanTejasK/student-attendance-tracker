"use strict";

pages.students = () => {
  screen.innerHTML = heading("Students", "Manage the names and USNs in your class roster.",
    '<button class="primary" id="add-student">+ Add student</button>') + `
    <section class="panel"><div class="toolbar roster-search"><label>Search roster
    <input type="search" id="student-search" placeholder="Search by name or USN"></label></div>
    <div id="roster-results"></div></section>
    <dialog id="student-dialog" aria-labelledby="student-dialog-title">
      <form id="student-form"><h2 id="student-dialog-title">Add student</h2>
        <label>Full name<input name="studentName" maxlength="80" required></label>
        <label>USN<input name="usn" maxlength="20" pattern="[A-Za-z0-9]+" title="Use letters and numbers only" required></label>
        <p class="error" role="alert" hidden></p>
        <div class="actions"><button class="primary" type="submit">Save student</button><button type="button" id="cancel-student">Cancel</button></div>
      </form>
    </dialog>`;

  const search = screen.querySelector("#student-search");
  const results = screen.querySelector("#roster-results");
  const dialog = screen.querySelector("dialog");
  const form = dialog.querySelector("form");
  const error = form.querySelector(".error");
  let editing;

  function drawRoster() {
    const query = search.value.trim().toLowerCase();
    const matches = state.students.filter(student =>
      student.name.toLowerCase().includes(query) || student.usn.toLowerCase().includes(query));
    results.innerHTML = matches.length ? `<div class="table-wrap"><table><thead><tr>
      <th scope="col">Name</th><th scope="col">USN</th><th scope="col">Action</th>
      </tr></thead><tbody>${matches.map(student => `<tr><td><strong>${escapeText(student.name)}</strong></td>
      <td>${escapeText(student.usn)}</td><td><button data-edit="${escapeText(student.id)}" aria-label="Edit ${escapeText(student.name)}">Edit</button></td></tr>`).join("")}
      </tbody></table></div>` : '<p class="empty">No students match this roster search.</p>';
  }

  function openForm(student) {
    editing = student;
    form.reset();
    error.hidden = true;
    dialog.querySelector("h2").textContent = student ? "Edit student" : "Add student";
    form.elements.studentName.value = student?.name ?? "";
    form.elements.usn.value = student?.usn ?? "";
    dialog.showModal();
  }

  screen.querySelector("#add-student").onclick = () => openForm();
  screen.querySelector("#cancel-student").onclick = () => dialog.close();
  search.oninput = drawRoster;
  results.onclick = event => {
    const button = event.target.closest("button[data-edit]");
    if (button) openForm(state.students.find(student => student.id === button.dataset.edit));
  };
  form.onsubmit = event => {
    event.preventDefault();
    const name = form.elements.studentName.value.trim();
    const usn = form.elements.usn.value.trim().toUpperCase();
    const duplicate = state.students.some(student => student.usn.toUpperCase() === usn && student.id !== editing?.id);
    if (!name || duplicate) {
      error.textContent = duplicate ? "This USN is already registered. Enter a different USN." : "Enter a student name.";
      error.hidden = false;
      return;
    }
    const id = editing?.id ?? "student-" + Array.from(crypto.getRandomValues(new Uint32Array(4)), value => value.toString(16).padStart(8, "0")).join("");
    const student = { id, name, usn };
    const students = editing ? state.students.map(item => item.id === student.id ? student : item) : [...state.students, student];
    if (!save({ ...state, students })) {
      error.textContent = "Could not save. Check that browser storage is available.";
      error.hidden = false;
      return;
    }
    dialog.close();
    search.value = "";
    drawRoster();
    (editing ? results.querySelector(`[data-edit="${student.id}"]`) : screen.querySelector("#add-student"))?.focus();
    notify(editing ? "Student updated." : "Student added.");
  };
  drawRoster();
};