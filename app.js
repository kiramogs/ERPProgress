/* ── Task Data ────────────────────────────────────────── */
const tasks = [
    { id: 1, title: "Expense & Advance sequencing is required for the Vendor Form.", status: "implemented" },
    { id: 2, title: "Based on Nature of Expense: If Expense Category is selected, related fields should become non-editable.", status: "pending" },
    { id: 3, title: "The Submit button should appear after the form is completed.", status: "pending" },
    { id: 4, title: "Submit should refresh the status automatically.", status: "implemented" },
    { id: 5, title: "SSO (Single Sign-On) should be implemented.", status: "pending" },
    { id: 6, title: "Publish icon and Edit Comment option should be removed.", status: "pending" },
    { id: 7, title: "Attachment preview should be displayed on the right-hand side.", status: "pending" },
    { id: 8, title: "Support multiple attachments upload.", status: "pending" },
    { id: 9, title: "All documents should be uploaded and stored in an S3 bucket.", status: "pending" },
    { id: 10, title: "Support multiple GST entries for WCPL.", status: "pending" },
    { id: 11, title: "Reports should be generated as per column names.", status: "pending" },
    { id: 12, title: "Tag and Share icons should be removed.", status: "pending" },
    { id: 13, title: "Filters should be customizable (if possible).", status: "pending" },
    { id: 14, title: "Email should be triggered from Report View.", status: "pending" },
    { id: 15, title: "Dashboard view should be customizable.", status: "pending" },
    { id: 16, title: "Comment & Sanction email notifications should be automatically triggered.", status: "pending" },
    { id: 17, title: "Unique ID format should be based on Month + Day.", status: "pending" },
    { id: 18, title: "Draft expenses should not be visible to the Approver.", status: "pending" },
    { id: 19, title: "Managers should be able to modify the account.", status: "pending" },
    { id: 20, title: "Add requests should require approval.", status: "pending" },
    { id: 21, title: 'Rename "Public" to "Finance".', status: "pending" },
    { id: 22, title: "Check if the redeployment erases existing database.", status: "pending" },
];

/* ── State ────────────────────────────────────────────── */
let currentFilter = "all";

/* ── DOM Refs ─────────────────────────────────────────── */
const taskListEl = document.getElementById("taskList");
const progressPercentEl = document.getElementById("progressPercent");
const statImplementedEl = document.querySelector("#statImplemented .stat-count");
const statPartialEl = document.querySelector("#statPartial .stat-count");
const statPendingEl = document.querySelector("#statPending .stat-count");

/* ── Load persisted statuses ──────────────────────────── */
function loadStatuses() {
    try {
        const saved = JSON.parse(localStorage.getItem("erpnext_task_statuses") || "{}");
        tasks.forEach(t => { if (saved[t.id]) t.status = saved[t.id]; });
    } catch (_) { /* ignore */ }
}

function saveStatuses() {
    const map = {};
    tasks.forEach(t => { map[t.id] = t.status; });
    localStorage.setItem("erpnext_task_statuses", JSON.stringify(map));
}

/* ── Render ───────────────────────────────────────────── */
function render() {
    taskListEl.innerHTML = "";

    /* ── SVG gradient definition for progress ring ─ */
    const svgDef = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svgDef.setAttribute("width", "0");
    svgDef.setAttribute("height", "0");
    svgDef.style.position = "absolute";
    svgDef.innerHTML = `<defs><linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" style="stop-color:#7d8f70"/>
    <stop offset="100%" style="stop-color:#b8a88a"/>
  </linearGradient></defs>`;
    taskListEl.appendChild(svgDef);

    tasks.forEach((task, i) => {
        const card = document.createElement("div");
        card.className = "task-card glass-card";
        card.setAttribute("data-current-status", task.status);
        card.style.animationDelay = `${i * 0.04}s`;

        const show =
            currentFilter === "all" ||
            (currentFilter === "pending" && task.status === "pending") ||
            (currentFilter === "partial" && task.status === "partial") ||
            (currentFilter === "implemented" && task.status === "implemented");

        if (!show) card.classList.add("hidden");

        card.innerHTML = `
      <div class="task-inner">
        <div class="task-number">${String(task.id).padStart(2, "0")}</div>
        <div class="task-body">
          <div class="task-title">${task.title}</div>
          <div class="status-selector">
            <button class="status-option${task.status === 'pending' ? ' selected' : ''}" data-status="pending" data-task-id="${task.id}">Pending</button>
            <button class="status-option${task.status === 'partial' ? ' selected' : ''}" data-status="partial" data-task-id="${task.id}">Partially Implemented</button>
            <button class="status-option${task.status === 'implemented' ? ' selected' : ''}" data-status="implemented" data-task-id="${task.id}">Implemented</button>
          </div>
        </div>
      </div>`;

        taskListEl.appendChild(card);
    });

    updateStats();
}

/* ── Stats & Progress Ring ────────────────────────────── */
function updateStats() {
    const counts = { pending: 0, partial: 0, implemented: 0 };
    tasks.forEach(t => counts[t.status]++);
    const total = tasks.length;

    statImplementedEl.textContent = counts.implemented;
    statPartialEl.textContent = counts.partial;
    statPendingEl.textContent = counts.pending;

    /* weighted progress: implemented = 1, partial = 0.5 */
    const progress = ((counts.implemented + counts.partial * 0.5) / total) * 100;
    progressPercentEl.textContent = `${Math.round(progress)}%`;

    const circumference = 2 * Math.PI * 34;
    const offset = circumference - (progress / 100) * circumference;
    const ring = document.querySelector(".progress-ring-fill");
    if (ring) {
        ring.style.strokeDasharray = circumference;
        ring.style.strokeDashoffset = offset;
        ring.style.stroke = `url(#grad)`;
        /* fallback for browsers without SVG gradient in CSS */
    }
}

/* ── Event Delegation ─────────────────────────────────── */
taskListEl.addEventListener("click", e => {
    const btn = e.target.closest(".status-option");
    if (!btn) return;

    const taskId = Number(btn.dataset.taskId);
    const status = btn.dataset.status;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    task.status = status;
    saveStatuses();

    /* Animate the card's accent bar */
    const card = btn.closest(".task-card");
    card.setAttribute("data-current-status", status);

    /* Update buttons */
    card.querySelectorAll(".status-option").forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");

    /* If filter is active, animate out cards that no longer match */
    if (currentFilter !== "all" && status !== currentFilter) {
        card.style.transition = "opacity .3s, transform .3s";
        card.style.opacity = "0";
        card.style.transform = "translateY(-10px)";
        setTimeout(() => { card.classList.add("hidden"); card.style.opacity = ""; card.style.transform = ""; }, 300);
    }

    updateStats();
});

/* ── Filter Buttons ───────────────────────────────────── */
document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        render();
    });
});

/* ── Init ─────────────────────────────────────────────── */
loadStatuses();
render();
