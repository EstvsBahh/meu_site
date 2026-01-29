const navBtns = document.querySelectorAll(".nav-btn");
const views = document.querySelectorAll(".view");
const topTitle = document.querySelector(".title");
const nowInfo = document.querySelector("#nowInfo");

const input = document.querySelector("#taskInput");
const priorityInput = document.querySelector("#priorityInput");
const tagInput = document.querySelector("#tagInput");
const statusInput = document.querySelector("#statusInput");
const dateInput = document.querySelector("#dateInput");

const addBtn = document.querySelector("#addBtn");
const list = document.querySelector("#list");
const counter = document.querySelector("#counter");
const clearDoneBtn = document.querySelector("#clearDone");
const filterBtns = document.querySelectorAll(".filter-btn");
const tagFiltersEl = document.querySelector("#tagFilters");

const dashTotal = document.querySelector("#dashTotal");
const dashPending = document.querySelector("#dashPending");
const dashDone = document.querySelector("#dashDone");
const dashHigh = document.querySelector("#dashHigh");
const statusBars = document.querySelector("#statusBars");

const kPlanned = document.querySelector("#kPlanned");
const kDoing = document.querySelector("#kDoing");
const kBlocked = document.querySelector("#kBlocked");
const kDone = document.querySelector("#kDone");
const kcolPlanned = document.querySelector("#kcol-planned");
const kcolDoing = document.querySelector("#kcol-doing");
const kcolBlocked = document.querySelector("#kcol-blocked");
const kcolDone = document.querySelector("#kcol-done");

const calendarList = document.querySelector("#calendarList");

const tagsTable = document.querySelector("#tagsTable");

const prodToday = document.querySelector("#prodToday");
const prod7 = document.querySelector("#prod7");
const prodTopTag = document.querySelector("#prodTopTag");
const prodRate = document.querySelector("#prodRate");
const prodBars = document.querySelector("#prodBars");

function makeId() {
  return (crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : String(Date.now()) + "-" + Math.random().toString(16).slice(2);
}

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatDateBR(iso) {
  if (!iso) return "Sem data";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function statusLabel(s) {
  if (s === "doing") return "Em andamento";
  if (s === "blocked") return "Aguardando";
  if (s === "done") return "Concluído";
  return "Planejado";
}

function priorityLabel(p) {
  if (p === "high") return "Alta";
  if (p === "low") return "Baixa";
  return "Média";
}

function priorityRank(p) {
  if (p === "high") return 0;
  if (p === "medium") return 1;
  return 2;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let currentTag = "all";

tasks = tasks.map(t => ({
  id: t.id || makeId(),
  text: t.text ?? "",
  done: !!t.done,
  priority: t.priority || "medium",
  tag: (t.tag && String(t.tag).trim()) ? String(t.tag).trim() : "Geral",
  status: t.status || (t.done ? "done" : "planned"),
  date: t.date || "",
  doneAt: t.doneAt || ""
}));
save();

function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function getTagsFromTasks() {
  const set = new Set();
  for (const t of tasks) {
    const tag = String(t.tag || "").trim();
    if (tag) set.add(tag);
  }
  return [...set].sort((a, b) => a.localeCompare(b, "pt-BR", { sensitivity: "base" }));
}

function ensureCurrentTagExists(tags) {
  if (currentTag !== "all" && !tags.includes(currentTag)) currentTag = "all";
}

function renderTagFilters(tags) {
  tagFiltersEl.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.className = "tag-btn" + (currentTag === "all" ? " active" : "");
  allBtn.dataset.tag = "all";
  allBtn.textContent = "Todas";
  tagFiltersEl.appendChild(allBtn);

  for (const tag of tags) {
    const btn = document.createElement("button");
    btn.className = "tag-btn" + (currentTag === tag ? " active" : "");
    btn.dataset.tag = tag;
    btn.textContent = tag;
    tagFiltersEl.appendChild(btn);
  }
}

function setActiveView(viewName) {
  views.forEach(v => v.classList.remove("active"));
  navBtns.forEach(b => b.classList.remove("active"));

  document.querySelector(`#view-${viewName}`)?.classList.add("active");
  document.querySelector(`.nav-btn[data-view="${viewName}"]`)?.classList.add("active");

  const titles = {
    tasks: "Lista de tarefas",
    calendar: "Calendário",
    kanban: "Kanban",
    tags: "Etiquetas",
    productivity: "Produtividade",
    dashboard: "Dashboard"
  };

  topTitle.textContent = titles[viewName] || "Tarefas";

  localStorage.setItem("activeView", viewName);

  renderAll();
}

navBtns.forEach(btn => {
  btn.addEventListener("click", () => setActiveView(btn.dataset.view));
});

function renderTasksList() {
  list.innerHTML = "";

  const tags = getTagsFromTasks();
  ensureCurrentTagExists(tags);
  renderTagFilters(tags);

  const filtered = tasks
    .filter(task => {
      if (currentFilter === "active" && task.done) return false;
      if (currentFilter === "done" && !task.done) return false;

      if (currentTag !== "all" && task.tag !== currentTag) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return priorityRank(a.priority) - priorityRank(b.priority);
    });

  for (const task of filtered) {
    const li = document.createElement("li");
    li.dataset.id = task.id;
    if (task.done) li.classList.add("done");

    li.innerHTML = `
      <div class="task-left">
        <span class="text"></span>
        <span class="badge badge-${task.priority}">${priorityLabel(task.priority)}</span>
        <span class="badge badge-tag">${escapeHtml(task.tag)}</span>
        <span class="badge badge-status">${statusLabel(task.status)}</span>
        <span class="badge badge-date">${task.date ? formatDateBR(task.date) : "Sem data"}</span>
      </div>

      <div class="actions">
        <span class="icon" data-action="toggle" title="Concluir">✔</span>
        <span class="icon" data-action="edit" title="Editar">✎</span>
        <span class="icon" data-action="delete" title="Excluir">✖</span>
      </div>
    `;

    li.querySelector(".text").textContent = task.text;
    list.appendChild(li);
  }

  const pending = tasks.filter(t => !t.done).length;
  counter.textContent = `${pending} pendentes`;
}

function startEdit(task, li) {
  if (li.dataset.editing === "1") return;
  li.dataset.editing = "1";

  li.dataset.old = JSON.stringify({
    text: task.text,
    priority: task.priority,
    tag: task.tag,
    status: task.status,
    date: task.date,
    done: task.done,
    doneAt: task.doneAt
  });

  const left = li.querySelector(".task-left");
  const actions = li.querySelector(".actions");
  if (!left || !actions) return;

  left.innerHTML = `
    <input class="edit-text" type="text" value="${escapeHtml(task.text)}" />

    <select class="edit-priority" aria-label="Prioridade">
      <option value="low">Baixa</option>
      <option value="medium">Média</option>
      <option value="high">Alta</option>
    </select>

    <input class="edit-tag" type="text" value="${escapeHtml(task.tag)}" placeholder="Etiqueta" />

    <select class="edit-status" aria-label="Status">
      <option value="planned">Planejado</option>
      <option value="doing">Em andamento</option>
      <option value="blocked">Aguardando</option>
      <option value="done">Concluído</option>
    </select>

    <input class="edit-date" type="date" value="${task.date || ""}" />
  `;

  left.querySelector(".edit-priority").value = task.priority || "medium";
  left.querySelector(".edit-status").value = task.status || (task.done ? "done" : "planned");

  actions.innerHTML = `
    <span class="icon" data-action="save" title="Salvar">✔</span>
    <span class="icon" data-action="cancel" title="Cancelar">✖</span>
  `;

  const txt = left.querySelector(".edit-text");
  txt.focus();
  txt.select();

  txt.addEventListener("keydown", (e) => {
    if (e.key === "Enter") actions.querySelector('[data-action="save"]')?.click();
    if (e.key === "Escape") actions.querySelector('[data-action="cancel"]')?.click();
  });
}

list.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const li = btn.closest("li");
  if (!li) return;

  const id = li.dataset.id;
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const action = btn.dataset.action;

  if (action === "toggle") {
    task.done = !task.done;

    if (task.done) {
      task.status = "done";
      task.doneAt = todayISO();
    } else {
      if (task.status === "done") task.status = "planned";
      task.doneAt = "";
    }

    save();
    renderAll();
    return;
  }

  if (action === "delete") {
    tasks = tasks.filter(t => t.id !== id);
    save();
    renderAll();
    return;
  }

  if (action === "edit") {
    startEdit(task, li);
    return;
  }

  if (action === "save") {
    const left = li.querySelector(".task-left");
    if (!left) return;

    const newText = left.querySelector(".edit-text")?.value.trim();
    const newPriority = left.querySelector(".edit-priority")?.value;
    const newTag = left.querySelector(".edit-tag")?.value.trim() || "Geral";
    const newStatus = left.querySelector(".edit-status")?.value;
    const newDate = left.querySelector(".edit-date")?.value || "";

    if (!newText) return;

    task.text = newText;
    task.priority = newPriority || "medium";
    task.tag = newTag;
    task.status = newStatus || "planned";
    task.date = newDate;

    if (task.status === "done") {
      task.done = true;
      task.doneAt = todayISO();
    } else {
      task.done = false;
      task.doneAt = "";
    }

    li.dataset.editing = "0";
    li.dataset.old = "";

    save();
    renderAll();
    return;
  }

  if (action === "cancel") {
    try {
      const old = JSON.parse(li.dataset.old || "{}");

      task.text = old.text ?? task.text;
      task.priority = old.priority ?? task.priority;
      task.tag = old.tag ?? task.tag;
      task.status = old.status ?? task.status;
      task.date = old.date ?? task.date;
      task.done = old.done ?? task.done;
      task.doneAt = old.doneAt ?? task.doneAt;

      li.dataset.editing = "0";
      li.dataset.old = "";

      save();
      renderAll();
    } catch {
      renderAll();
    }
    return;
  }
});

function addTask() {
  const text = input.value.trim();
  if (!text) return;

  const tag = (tagInput.value || "").trim() || "Geral";
  const status = statusInput.value;
  const date = dateInput.value || "";

  const done = status === "done";

  tasks.push({
    id: makeId(),
    text,
    done,
    priority: priorityInput.value,
    tag,
    status,
    date,
    doneAt: done ? todayISO() : ""
  });

  input.value = "";
  priorityInput.value = "medium";
  tagInput.value = "";
  statusInput.value = "planned";
  dateInput.value = "";

  save();
  renderAll();
}

addBtn.onclick = addTask;
input.onkeydown = (e) => { if (e.key === "Enter") addTask(); };

filterBtns.forEach(btn => {
  btn.onclick = () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderAll();
  };
});

tagFiltersEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".tag-btn");
  if (!btn) return;
  currentTag = btn.dataset.tag;
  renderAll();
});

clearDoneBtn.onclick = () => {
  tasks = tasks.filter(t => !t.done);
  save();
  renderAll();
};

function renderDashboard() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const pending = total - done;
  const high = tasks.filter(t => !t.done && t.priority === "high").length;

  dashTotal.textContent = total;
  dashPending.textContent = pending;
  dashDone.textContent = done;
  dashHigh.textContent = high;

  const counts = {
    planned: tasks.filter(t => t.status === "planned").length,
    doing: tasks.filter(t => t.status === "doing").length,
    blocked: tasks.filter(t => t.status === "blocked").length,
    done: tasks.filter(t => t.status === "done").length
  };

  const max = Math.max(1, ...Object.values(counts));

  statusBars.innerHTML = "";
  const rows = [
    ["Planejado", counts.planned],
    ["Em andamento", counts.doing],
    ["Aguardando", counts.blocked],
    ["Concluído", counts.done]
  ];

  rows.forEach(([label, val]) => {
    const div = document.createElement("div");
    div.className = "sbar";
    div.innerHTML = `
      <div class="muted">${label}</div>
      <div class="track"><div class="fill"></div></div>
      <div class="muted" style="text-align:right">${val}</div>
    `;
    div.querySelector(".fill").style.width = `${Math.round((val / max) * 100)}%`;
    statusBars.appendChild(div);
  });
}

function createKanbanCard(task) {
  const card = document.createElement("div");
  card.className = "kcard";
  card.draggable = true;
  card.dataset.id = task.id;

  card.innerHTML = `
    <div class="t">${escapeHtml(task.text)}</div>
    <div class="row" style="margin-top:8px">
      <span class="badge badge-${task.priority}">${priorityLabel(task.priority)}</span>
      <span class="badge badge-tag">${escapeHtml(task.tag)}</span>
    </div>
    <div class="mini" style="margin-top:8px">
      ${task.date ? "📅 " + formatDateBR(task.date) : "Sem data"}
    </div>
  `;

  card.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", task.id);
  });

  return card;
}

function renderKanban() {
  kcolPlanned.innerHTML = "";
  kcolDoing.innerHTML = "";
  kcolBlocked.innerHTML = "";
  kcolDone.innerHTML = "";

  const planned = tasks.filter(t => t.status === "planned");
  const doing = tasks.filter(t => t.status === "doing");
  const blocked = tasks.filter(t => t.status === "blocked");
  const done = tasks.filter(t => t.status === "done");

  kPlanned.textContent = planned.length;
  kDoing.textContent = doing.length;
  kBlocked.textContent = blocked.length;
  kDone.textContent = done.length;

  planned.forEach(t => kcolPlanned.appendChild(createKanbanCard(t)));
  doing.forEach(t => kcolDoing.appendChild(createKanbanCard(t)));
  blocked.forEach(t => kcolBlocked.appendChild(createKanbanCard(t)));
  done.forEach(t => kcolDone.appendChild(createKanbanCard(t)));
}

document.querySelectorAll(".kcol").forEach(col => {
  col.addEventListener("dragover", (e) => e.preventDefault());
  col.addEventListener("drop", (e) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const newStatus = col.dataset.drop;
    task.status = newStatus;

    if (newStatus === "done") {
      task.done = true;
      task.doneAt = todayISO();
    } else {
      task.done = false;
      task.doneAt = "";
    }

    save();
    renderAll();
  });
});

function renderCalendar() {
  const byDate = new Map();

  tasks.forEach(t => {
    const key = t.date || "Sem data";
    if (!byDate.has(key)) byDate.set(key, []);
    byDate.get(key).push(t);
  });

  const keys = [...byDate.keys()].sort((a, b) => {
    if (a === "Sem data") return 1;
    if (b === "Sem data") return -1;
    return a.localeCompare(b);
  });

  calendarList.innerHTML = "";

  if (tasks.length === 0) {
    calendarList.innerHTML = `<p class="muted">Nenhuma tarefa ainda.</p>`;
    return;
  }

  keys.forEach(k => {
    const box = document.createElement("div");
    box.className = "cday";
    box.innerHTML = `<h4>${k === "Sem data" ? "Sem data" : formatDateBR(k)}</h4>`;

    const items = byDate.get(k)
      .slice()
      .sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority));

    items.forEach(t => {
      const row = document.createElement("div");
      row.className = "citem";
      row.innerHTML = `
        <div>
          <strong style="font-size:13px; color:#111827">${escapeHtml(t.text)}</strong>
          <div class="muted" style="margin-top:2px">${escapeHtml(t.tag)} • ${statusLabel(t.status)}</div>
        </div>
        <span class="badge badge-${t.priority}">${priorityLabel(t.priority)}</span>
      `;
      box.appendChild(row);
    });

    calendarList.appendChild(box);
  });
}

function renderTagsView() {
  const tags = getTagsFromTasks();
  const counts = new Map();

  tasks.forEach(t => {
    const tag = String(t.tag || "").trim() || "Geral";
    counts.set(tag, (counts.get(tag) || 0) + 1);
  });

  tagsTable.innerHTML = "";

  if (tags.length === 0) {
    tagsTable.innerHTML = `<p class="muted">Nenhuma etiqueta ainda. Crie uma tarefa com etiqueta.</p>`;
    return;
  }

  tags.forEach(tag => {
    const row = document.createElement("div");
    row.className = "tag-row";
    row.innerHTML = `
      <div class="left">
        <span class="badge badge-tag">${escapeHtml(tag)}</span>
        <span class="count">${counts.get(tag) || 0} tarefas</span>
      </div>
      <button class="go" data-go="${escapeHtml(tag)}">Ver tarefas</button>
    `;
    tagsTable.appendChild(row);
  });

  tagsTable.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-go]");
    if (!btn) return;

    currentTag = btn.dataset.go;
    setActiveView("tasks");
  }, { once: true });
}

function lastNDays(n) {
  const out = [];
  const d = new Date();
  d.setHours(0,0,0,0);
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(d);
    x.setDate(d.getDate() - i);
    const yyyy = x.getFullYear();
    const mm = String(x.getMonth() + 1).padStart(2, "0");
    const dd = String(x.getDate()).padStart(2, "0");
    out.push(`${yyyy}-${mm}-${dd}`);
  }
  return out;
}

function renderProductivity() {
  const today = todayISO();
  const days = lastNDays(7);

  const doneTasks = tasks.filter(t => t.doneAt);
  const todayCount = doneTasks.filter(t => t.doneAt === today).length;

  const counts7 = days.map(d => doneTasks.filter(t => t.doneAt === d).length);
  const total7 = counts7.reduce((a, b) => a + b, 0);

  prodToday.textContent = todayCount;
  prod7.textContent = total7;

  const rate = (total7 / 7).toFixed(1).replace(".", ",");
  prodRate.textContent = `${rate}/dia`;

  const tagCount = new Map();
  tasks.forEach(t => {
    const tag = String(t.tag || "").trim() || "Geral";
    tagCount.set(tag, (tagCount.get(tag) || 0) + 1);
  });
  let bestTag = "—";
  let bestVal = 0;
  for (const [k, v] of tagCount.entries()) {
    if (v > bestVal) { bestVal = v; bestTag = k; }
  }
  prodTopTag.textContent = bestTag;

  prodBars.innerHTML = "";
  const max = Math.max(1, ...counts7);
  days.forEach((d, idx) => {
    const bar = document.createElement("div");
    bar.className = "mbar";
    bar.style.height = `${Math.max(10, Math.round((counts7[idx] / max) * 110))}px`;
    bar.innerHTML = `<span>${d.slice(8)}</span>`;
    prodBars.appendChild(bar);
  });
}

function renderAll() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  nowInfo.textContent = `${todayISO()} • ${hh}:${mm}`;

  renderTasksList();
  renderDashboard();
  renderKanban();
  renderCalendar();
  renderTagsView();
  renderProductivity();
}

const savedView = localStorage.getItem("activeView") || "tasks";
setActiveView(savedView);
renderAll();
