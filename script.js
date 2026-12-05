
"use strict";

const $ = id => document.getElementById(id);

const request = $("request");
const projectName = $("projectName");
const briefOutput = $("briefOutput");

const STORAGE_KEY = "briefready_projects_v2";

let currentAnalysis = null;
let currentProjectId = null;
let toastTimer;

const sample = `I need a modern website for my bakery.
The website must include a homepage, menu page, contact form and online ordering.
It should be mobile friendly and easy to use.
My budget is ₹25,000.
Please complete it within 3 weeks.
Maybe add online payments later.
We do not need customer login.
The client will provide content and images.`;

const conflictSample = `We need an e-commerce website with a shopping cart.
The website must include customer login.
We do not need customer login.
The budget is ₹20,000.
The budget is ₹40,000.
Complete the project within 7 days.
The final delivery should be within 4 weeks.
We want a premium and affordable design.`;

function element(tag, className, text) {

    const node = document.createElement(tag);

    if (className) node.className = className;

    if (text !== undefined) node.textContent = text;

    return node;
}

function refreshIcons() {

    if (window.lucide) {
        window.lucide.createIcons();
    }
}

function toast(message) {

    $("toast").textContent = message;

    $("toast").classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        $("toast").classList.remove("show");
    }, 3200);
}

function updateCount() {

    $("charCount").textContent =
        `${request.value.length} / 10000 characters`;
}

function resetAnalysis() {

    currentAnalysis = null;
    currentProjectId = null;

    $("results").hidden = true;

    briefOutput.value = "";

    $("errorMessage").textContent = "";
}

function loadSample(text, name) {

    resetAnalysis();

    request.value = text;
    projectName.value = name;

    updateCount();

    $("workspace").scrollIntoView({
        behavior: "smooth"
    });

    toast("Sample project loaded.");
}

function empty(container, message) {

    container.append(
        element("p", "empty", message)
    );
}

function renderItems(id, items, type) {

    const container = $(id);

    container.replaceChildren();

    if (!items.length) {

        empty(container, "No items detected.");

        return;
    }

    items.forEach(item => {

        const card = element("div", `item ${type}`);

        card.append(
            element("strong", "", item.name)
        );

        if (item.evidence) {

            const quotes = Array.isArray(item.evidence)
                ? item.evidence
                : [item.evidence];

            quotes.forEach(quote => {

                card.append(
                    element("p", "", `Evidence: "${quote}"`)
                );

            });
        }

        if (item.reason) {

            card.append(
                element("p", "", item.reason)
            );
        }

        container.append(card);
    });
}

function renderOriginal(analysis) {

    const container = $("originalText");

    container.replaceChildren();

    const text = analysis.original;

    const ranges = [];

    function collect(items, type, priority) {

        items.forEach(item => {

            if (!item.term || !item.evidence) return;

            const evidenceStart =
                text.indexOf(item.evidence);

            const termStart =
                item.evidence.indexOf(item.term);

            if (evidenceStart < 0 || termStart < 0) return;

            const start = evidenceStart + termStart;

            ranges.push({
                start,
                end: start + item.term.length,
                type,
                priority
            });
        });
    }

    collect(analysis.excluded, "excluded", 0);
    collect(analysis.unclear, "unclear", 1);
    collect(analysis.confirmed, "confirmed", 2);

    ranges.sort((a, b) =>
        a.start - b.start ||
        a.priority - b.priority
    );

    let position = 0;

    ranges.forEach(range => {

        if (range.start < position) return;

        container.append(
            document.createTextNode(
                text.slice(position, range.start)
            )
        );

        container.append(
            element(
                "mark",
                range.type,
                text.slice(range.start, range.end)
            )
        );

        position = range.end;
    });

    container.append(
        document.createTextNode(text.slice(position))
    );
}

function renderDetails(analysis) {

    const container = $("projectDetails");

    container.replaceChildren();

    const rows = [
        ["Detected project category", analysis.projectType],
        ["Budget mentions", analysis.budgets.join(" / ") || "Not detected"],
        ["Deadline mentions", analysis.deadlines.join(" / ") || "Not detected"],
        ["Explicit exclusions", String(analysis.excluded.length)],
        ["Clarification questions", String(analysis.questions.length)]
    ];

    rows.forEach(([label, value]) => {

        const row = element("div", "detail-row");

        row.append(
            element("span", "", label),
            element("strong", "", value)
        );

        container.append(row);
    });
}

function renderChecklist(analysis, checked = []) {

    const container = $("checklist");

    container.replaceChildren();

    if (!analysis.confirmed.length) {

        empty(container, "No definite deliverables detected.");

        return;
    }

    analysis.confirmed.forEach(item => {

        const label = element("label", "check-item");

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.dataset.name = item.name;
        checkbox.checked = checked.includes(item.name);

        checkbox.addEventListener("change", () => {

            const oldLine =
                `${checkbox.checked ? "[ ]" : "[x]"} ${item.name}`;

            const newLine =
                `${checkbox.checked ? "[x]" : "[ ]"} ${item.name}`;

            briefOutput.value = briefOutput.value
                .split("\n")
                .map(line => line === oldLine ? newLine : line)
                .join("\n");
        });

        label.append(
            checkbox,
            element("span", "", item.name)
        );

        container.append(label);
    });
}

function renderQuestions(analysis) {

    const container = $("questionList");

    container.replaceChildren();

    if (!analysis.questions.length) {

        empty(container, "No clarification questions generated.");

        return;
    }

    analysis.questions.forEach((question, index) => {

        const row = element("div", "question");

        row.append(
            element(
                "span",
                `priority ${question.priority}`,
                question.priority
            ),
            element(
                "p",
                "",
                `${index + 1}. ${question.text}`
            )
        );

        container.append(row);
    });
}

function renderAnalysis(analysis, saved = null) {

    $("confirmedCount").textContent =
        analysis.confirmed.length;

    $("unclearCount").textContent =
        analysis.unclear.length;

    $("missingCount").textContent =
        analysis.missing.length;

    $("conflictCount").textContent =
        analysis.conflicts.length;

    $("evidenceStatus").textContent =
        `${analysis.confirmed.length} confirmed items contain exact source evidence. ` +
        `${analysis.rejectedEvidence} items rejected by the source integrity check. ` +
        "Interpretations still require human review.";

    renderOriginal(analysis);

    renderDetails(analysis);

    renderItems(
        "confirmedList",
        analysis.confirmed,
        "confirmed"
    );

    renderItems(
        "unclearList",
        analysis.unclear,
        "unclear"
    );

    renderItems(
        "missingList",
        analysis.missing,
        "missing"
    );

    renderItems(
        "conflictList",
        analysis.conflicts,
        "conflict"
    );

    renderItems(
        "excludedList",
        analysis.excluded,
        "excluded"
    );

    renderQuestions(analysis);

    renderChecklist(
        analysis,
        saved ? saved.checked : []
    );

    briefOutput.value = saved
        ? saved.brief
        : BriefEngine.generateBrief(
            analysis,
            projectName.value.trim()
        );

    $("results").hidden = false;

    refreshIcons();

    $("results").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function analyse() {

    const text = request.value.trim();

    $("errorMessage").textContent = "";

    if (text.length < 15) {

        $("errorMessage").textContent =
            "Enter a project request of at least 15 characters.";

        request.focus();

        return;
    }

    if (text.length > 10000) {

        $("errorMessage").textContent =
            "The request must not exceed 10,000 characters.";

        return;
    }

    try {

        currentAnalysis = BriefEngine.analyse(text);

        renderAnalysis(currentAnalysis);

        toast("Project analysis completed.");

    } catch (error) {

        console.error(error);

        $("errorMessage").textContent =
            "Analysis could not be completed. Please try again.";

        $("results").hidden = true;
    }
}

function getHistory() {

    try {

        const data = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        return Array.isArray(data)
            ? data.filter(item =>
                item &&
                typeof item.id === "string" &&
                typeof item.name === "string" &&
                typeof item.request === "string" &&
                typeof item.brief === "string" &&
                Array.isArray(item.checked)
            )
            : [];

    } catch {

        return [];
    }
}

function writeHistory(history) {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(history)
        );

        return true;

    } catch {

        toast("Local storage is unavailable or full.");

        return false;
    }
}

function saveProject() {

    if (!currentAnalysis) return;

    const history = getHistory();

    const id = currentProjectId ||
        (
            window.crypto &&
            typeof crypto.randomUUID === "function"
                ? crypto.randomUUID()
                : Date.now().toString() +
                  Math.random().toString(36).slice(2)
        );

    const checked = [
        ...$("checklist").querySelectorAll("input:checked")
    ].map(input => input.dataset.name);

    const project = {
        id,
        name: projectName.value.trim() || "Untitled project",
        request: currentAnalysis.original,
        brief: briefOutput.value,
        checked,
        date: new Date().toISOString()
    };

    const updated = [
        project,
        ...history.filter(item => item.id !== id)
    ].slice(0, 20);

    if (writeHistory(updated)) {

        currentProjectId = id;

        renderHistory();

        toast("Project saved on this device.");
    }
}

function openProject(project) {

    request.value = project.request;
    projectName.value = project.name;

    currentProjectId = project.id;

    currentAnalysis = BriefEngine.analyse(
        project.request
    );

    updateCount();

    $("errorMessage").textContent = "";

    renderAnalysis(currentAnalysis, project);

    toast("Saved project reopened.");
}

function renderHistory() {

    const container = $("historyList");

    container.replaceChildren();

    const history = getHistory();

    if (!history.length) {

        empty(
            container,
            "No saved projects yet. Analyse a request and click Save project."
        );

        return;
    }

    history.forEach(project => {

        const row = element("div", "history-item");

        const info = element("div");

        info.append(
            element("strong", "", project.name),
            element(
                "p",
                "",
                new Date(project.date).toLocaleString()
            )
        );

        const actions = element(
            "div",
            "history-actions"
        );

        const open = element(
            "button",
            "button secondary small",
            "Open"
        );

        open.addEventListener(
            "click",
            () => openProject(project)
        );

        const remove = element(
            "button",
            "button ghost small",
            "Delete"
        );

        remove.addEventListener("click", () => {

            if (!confirm("Delete this saved project?")) return;

            const updated = getHistory().filter(
                item => item.id !== project.id
            );

            if (writeHistory(updated)) {

                if (currentProjectId === project.id) {
                    currentProjectId = null;
                }

                renderHistory();

                toast("Saved project deleted.");
            }
        });

        actions.append(open, remove);

        row.append(info, actions);

        container.append(row);
    });
}

async function copyText(text, message) {

    if (!text.trim()) return;

    try {

        await navigator.clipboard.writeText(text);

        toast(message);

    } catch {

        const temp = document.createElement("textarea");

        temp.value = text;
        temp.style.position = "fixed";
        temp.style.opacity = "0";

        document.body.append(temp);

        temp.select();

        let success = false;

        try {

            success = document.execCommand("copy");

        } catch {}

        temp.remove();

        toast(
            success
                ? message
                : "Copy failed. Please copy the text manually."
        );
    }
}

$("analyseBtn").addEventListener("click", analyse);

$("sampleBtn").addEventListener("click", () => {
    loadSample(sample, "Bakery website");
});

$("heroSample").addEventListener("click", () => {
    loadSample(sample, "Bakery website");
});

$("conflictSampleBtn").addEventListener("click", () => {
    loadSample(conflictSample, "E-commerce conflict demo");
});

$("clearBtn").addEventListener("click", () => {

    request.value = "";
    projectName.value = "";

    resetAnalysis();
    updateCount();

    request.focus();

    toast("Workspace cleared.");
});

$("saveBtn").addEventListener("click", saveProject);

$("copyBriefBtn").addEventListener("click", () => {

    copyText(
        briefOutput.value,
        "Project brief copied."
    );
});

$("copyQuestionsBtn").addEventListener("click", () => {

    if (!currentAnalysis) return;

    const text = currentAnalysis.questions
        .map((question, index) =>
            `${index + 1}. [${question.priority}] ${question.text}`
        )
        .join("\n");

    copyText(text, "Client questions copied.");
});

$("clearHistoryBtn").addEventListener("click", () => {

    if (!confirm("Delete all saved projects from this browser?")) {
        return;
    }

    if (writeHistory([])) {

        currentProjectId = null;

        renderHistory();

        toast("Project history cleared.");
    }
});

request.addEventListener("input", () => {

    resetAnalysis();

    updateCount();
});

request.addEventListener("keydown", event => {

    if (
        (event.ctrlKey || event.metaKey) &&
        event.key === "Enter"
    ) {

        event.preventDefault();

        analyse();
    }
});

projectName.addEventListener("input", () => {

    if (!currentAnalysis) return;

    const name = projectName.value.trim() || "Untitled project";

    briefOutput.value = briefOutput.value.replace(
        /^Project:.*$/m,
        () => `Project: ${name}`
    );
});

document.addEventListener("DOMContentLoaded", refreshIcons);

updateCount();
renderHistory();
