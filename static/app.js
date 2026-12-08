const $ = (id) => document.getElementById(id);
let tasks = [],
  filter = "all";
$("today").textContent = new Date().toLocaleDateString(undefined, {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});
async function api(url, opt = {}) {
  let r = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...opt,
    }),
    d = await r.json();
  if (!r.ok) throw Error(d.error || "Request failed");
  return d;
}
function toast(s) {
  $("toast").textContent = s;
  $("toast").classList.add("show");
  setTimeout(() => $("toast").classList.remove("show"), 2000);
}
async function load() {
  tasks = await api("/api/tasks");
  render();
}
function render() {
  let done = tasks.filter((t) => t.done).length;
  $("total").textContent = tasks.length;
  $("completed").textContent = done;
  $("remaining").textContent = tasks.length - done;
  $("count").textContent = tasks.length;
  let shown = tasks.filter(
    (t) => filter === "all" || (filter === "completed" ? t.done : !t.done),
  );
  $("summary").textContent = shown.length + " tasks";
  document
    .querySelectorAll("[data-filter]")
    .forEach((b) => b.classList.toggle("active", b.dataset.filter === filter));
  if (!shown.length) {
    $("list").innerHTML =
      '<div class="empty"><br><b>Your list is looking fresh</b><br>Add a task above and make today count.</div>';
    return;
  }
  $("list").innerHTML = shown
    .map(
      (t) =>
        `<div class="row ${t.done ? "done" : ""}"><button class="check" data-a="toggle" data-id="${t.id}">${t.done ? "✓" : ""}</button><span class="title"></span><small>${t.done ? "Completed" : "In progress"}</small><button class="edit" data-a="edit" data-id="${t.id}">✎</button><button class="del" data-a="delete" data-id="${t.id}">×</button></div>`,
    )
    .join("");
  [...$("list").querySelectorAll(".row")].forEach(
    (r, i) => (r.querySelector(".title").textContent = shown[i].title),
  );
}
$("form").onsubmit = async (e) => {
  e.preventDefault();
  let title = $("task").value.trim();
  if (!title) return;
  try {
    await api("/api/tasks", {
      method: "POST",
      body: JSON.stringify({ title }),
    });
    $("task").value = "";
    filter = "all";
    await load();
    toast("Task added!");
  } catch (e) {
    toast(e.message);
  }
};
document.querySelector("nav").onclick = (e) => {
  let b = e.target.closest("[data-filter]");
  if (b) {
    filter = b.dataset.filter;
    render();
  }
};
$("list").onclick = async (e) => {
  let b = e.target.closest("[data-a]");
  if (!b) return;
  let id = +b.dataset.id,
    t = tasks.find((x) => x.id === id);
  try {
    if (b.dataset.a === "toggle")
      await api("/api/tasks/" + id, {
        method: "PATCH",
        body: JSON.stringify({ done: !t.done }),
      });
    else if (b.dataset.a === "edit") {
      let title = prompt("Edit task:", t.title);
      if (title === null) return;
      await api("/api/tasks/" + id, {
        method: "PATCH",
        body: JSON.stringify({ title }),
      });
    } else {
      if (!confirm("Delete this task?")) return;
      await api("/api/tasks/" + id, { method: "DELETE" });
    }
    await load();
    toast("Task updated");
  } catch (e) {
    toast(e.message);
  }
};
load().catch((e) => toast(e.message));
