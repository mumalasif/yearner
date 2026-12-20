const STORAGE_KEY = "yearnerEntries";
let entries = loadEntries();
let currentId = null;
let editingId = null;

function loadEntries() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}
function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
  document.getElementById(pageId).classList.add("active");
  if (pageId === "library") renderEntries();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function newEntry() {
  editingId = null;
  document.getElementById("editor-heading").textContent = "A new encounter";
  document.getElementById("entry-form").reset();
  document.getElementById("entry-date").value = new Date().toLocaleDateString("en-CA");
  showPage("editor");
}
function renderEntries() {
  const container = document.getElementById("entries-list");
  container.replaceChildren();
  if (!entries.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.innerHTML = "Nothing here just yet...<br>Go make a memory worth keeping. ♡";
    container.appendChild(empty);
    return;
  }
  entries.forEach(entry => {
    const card = document.createElement("button");
    card.className = "entry-card";
    const title = document.createElement("h3");
    title.textContent = "♡ " + entry.title;
    const date = document.createElement("p");
    date.textContent = entry.date || "An undated encounter";
    const preview = document.createElement("p");
    preview.className = "entry-preview";
    preview.textContent = entry.content.slice(0, 100) + (entry.content.length > 100 ? "..." : "");
    card.append(title, date, preview);
    card.addEventListener("click", () => openEntry(entry.id));
    container.appendChild(card);
  });
}
function openEntry(id) {
  currentId = id;
  const entry = entries.find(item => item.id === id);
  if (!entry) return;
  document.getElementById("story-title").textContent = entry.title;
  document.getElementById("story-date").textContent = entry.date || "An undated encounter";
  document.getElementById("story-content").textContent = entry.content;
  showPage("reading");
}
function editEntry() {
  const entry = entries.find(item => item.id === currentId);
  if (!entry) return;
  editingId = currentId;
  document.getElementById("editor-heading").textContent = "Revisiting a memory";
  document.getElementById("entry-title").value = entry.title;
  document.getElementById("entry-date").value = entry.date || "";
  document.getElementById("entry-content").value = entry.content;
  showPage("editor");
}
function deleteEntry() {
  if (!window.confirm("Are you sure you want to delete this memory?")) return;
  entries = entries.filter(item => item.id !== currentId);
  saveData();
  showPage("library");
}

document.getElementById("show-library").addEventListener("click", () => showPage("library"));
document.getElementById("add-entry-home").addEventListener("click", newEntry);
document.getElementById("add-entry-library").addEventListener("click", newEntry);
document.getElementById("edit-entry").addEventListener("click", editEntry);
document.getElementById("delete-entry").addEventListener("click", deleteEntry);
document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});
document.getElementById("entry-form").addEventListener("submit", event => {
  event.preventDefault();
  const title = document.getElementById("entry-title").value.trim();
  const date = document.getElementById("entry-date").value;
  const content = document.getElementById("entry-content").value.trim();
  if (!title || !content) {
    alert("Give your encounter a title and write a little something ♡");
    return;
  }
  if (editingId !== null) {
    const entry = entries.find(item => item.id === editingId);
    if (entry) Object.assign(entry, { title, date, content });
  } else {
    entries.unshift({ id: Date.now(), title, date, content });
  }
  saveData();
  showPage("library");
});
