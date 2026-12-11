
(function (root) {
    "use strict";

    const Engine = typeof module !== "undefined" && module.exports
        ? require("./engine.js")
        : root.BriefEngine;

    const dimensions = [
        {
            name: "Project scope",
            weight: 25,
            missing: ["Confirmed project scope"]
        },
        {
            name: "Budget",
            weight: 15,
            missing: ["Project budget"]
        },
        {
            name: "Delivery timeline",
            weight: 15,
            missing: ["Delivery deadline"]
        },
        {
            name: "Project decisions",
            weight: 20
        },
        {
            name: "Requirement clarity",
            weight: 15
        },
        {
            name: "Conflict resolution",
            weight: 10
        }
    ];

    function readiness(analysis) {
        if (!analysis || !Array.isArray(analysis.confirmed)) {
            throw new Error("A valid analysis is required.");
        }

        const missing = analysis.missing.map(item => item.name);

        const remainingDecisions = missing.filter(name =>
            ![
                "Confirmed project scope",
                "Project budget",
                "Delivery deadline"
            ].includes(name)
        );

        const totalRequirements =
            analysis.confirmed.length +
            analysis.unclear.length +
            analysis.excluded.length;

        const budgetConflict = analysis.conflicts.some(item =>
            /budget/i.test(item.name)
        );

        const deadlineConflict = analysis.conflicts.some(item =>
            /deadline/i.test(item.name)
        );

        const fractions = [
            analysis.confirmed.length > 0 ? 1 : 0,

            missing.includes("Project budget")
                ? 0
                : budgetConflict ? 0.5 : 1,

            missing.includes("Delivery deadline")
                ? 0
                : deadlineConflict ? 0.5 : 1,

            Math.max(0, 1 - remainingDecisions.length / 6),

            totalRequirements
                ? 1 - analysis.unclear.length / totalRequirements
                : 0,

            analysis.conflicts.length === 0
                ? 1
                : 0
        ];

        const recommendations = [
            "Confirm mandatory project deliverables.",
            "Agree on one approved project budget.",
            "Confirm the final delivery deadline.",
            "Resolve outstanding project decisions.",
            "Clarify optional and subjective requirements.",
            "Resolve conflicting client instructions."
        ];

        const breakdown = dimensions.map((dimension, index) => {
            const earned = Math.round(
                dimension.weight * fractions[index]
            );

            return {
                name: dimension.name,
                weight: dimension.weight,
                earned,
                complete: earned === dimension.weight,
                recommendation: earned < dimension.weight
                    ? recommendations[index]
                    : "No outstanding issue detected."
            };
        });

        let score = breakdown.reduce(
            (sum, item) => sum + item.earned,
            0
        );

        if (!analysis.confirmed.length) {
            score = Math.min(score, 39);
        }

        if (analysis.conflicts.length) {
            score = Math.min(score, 69);
        }

        if (
            missing.includes("Project budget") ||
            missing.includes("Delivery deadline")
        ) {
            score = Math.min(score, 79);
        }

        const rawScore = breakdown.reduce(
            (sum, item) => sum + item.earned,
            0
        );

        const status =
            score >= 90 ? "Ready for final review" :
            score >= 75 ? "Nearly ready" :
            score >= 50 ? "Needs clarification" :
            "Not ready";

        return {
            score,
            rawScore,
            capApplied: score < rawScore,
            status,
            breakdown,
            recommendations: breakdown
                .filter(item => !item.complete)
                .map(item => item.recommendation),
            disclaimer:
                "Decision-completeness indicator, not a guarantee of project success."
        };
    }

    function validateText(value, label, maxLength = 10000) {
        if (typeof value !== "string") {
            throw new Error(label + " must be text.");
        }

        const text = value.trim();

        if (text.length < 3) {
            throw new Error(label + " is too short.");
        }

        if (text.length > maxLength) {
            throw new Error(
                label + " exceeds " + maxLength + " characters."
            );
        }

        return text;
    }

    function analyseReply(original, reply) {
        const base = validateText(original, "Original request");
        const response = validateText(reply, "Client reply", 5000);

        const before = Engine.analyse(base);

        const combined =
            base + "\n\nCLIENT CLARIFICATION:\n" + response;

        const after = Engine.analyse(combined);

        const beforeScore = readiness(before);
        const afterScore = readiness(after);

        const previousMissing = new Set(
            before.missing.map(item => item.name)
        );

        const currentMissing = new Set(
            after.missing.map(item => item.name)
        );

        const resolved = [...previousMissing].filter(
            name => !currentMissing.has(name)
        );

        const previousConfirmed = new Set(
            before.confirmed.map(item => item.name)
        );

        const added = after.confirmed.filter(
            item => !previousConfirmed.has(item.name)
        );

        return {
            original: base,
            reply: response,
            combined,
            before,
            after,
            beforeScore,
            afterScore,
            scoreChange: afterScore.score - beforeScore.score,
            resolved,
            added,
            unresolved: after.missing,
            conflicts: after.conflicts
        };
    }

    function clientMessage(analysis, projectName) {
        const name = String(
            projectName || "your project"
        ).trim();

        const lines = [
            "Hi,",
            "",
            "Thank you for sharing the requirements for " + name + ".",
            ""
        ];

        if (analysis.confirmed.length) {
            lines.push("Our current understanding of the scope:");

            analysis.confirmed.forEach(item => {
                lines.push("- " + item.name);
            });

            lines.push("");
        }

        if (analysis.questions.length) {
            lines.push(
                "Before we finalise the specification, could you please clarify the following?"
            );

            lines.push("");

            analysis.questions.forEach((question, index) => {
                lines.push(
                    (index + 1) + ". " + question.text
                );
            });
        } else {
            lines.push(
                "Please review the proposed scope and confirm whether it reflects your expectations."
            );
        }

        lines.push(
            "",
            "Once these details are confirmed, we can agree on the final scope and next steps.",
            "",
            "Thank you."
        );

        return lines.join("\n");
    }

    function markdown(analysis, projectName) {
        const score = readiness(analysis);

        const clean = value =>
            String(value || "").replace(/[\r\n]+/g, " ");

        const lines = [
            "# " + clean(projectName || "Untitled Project"),
            "",
            "Project specification — BriefReady 3.0",
            "",
            "**Status:** Pending human review",
            "",
            "**Project readiness:** " + score.score + "%",
            "",
            "**Category:** " + clean(analysis.projectType),
            "",
            "## Original client request",
            "",
            analysis.original.split("\n")
                .map(line => "> " + line)
                .join("\n"),
            "",
            "## Budget and timeline",
            "",
            "- Budget: " +
                (analysis.budgets.join(" / ") || "Not confirmed"),
            "- Deadline: " +
                (analysis.deadlines.join(" / ") || "Not confirmed"),
            ""
        ];

        const sections = [
            ["Confirmed requirements", analysis.confirmed],
            ["Unclear requirements", analysis.unclear],
            ["Missing decisions", analysis.missing],
            ["Excluded requirements", analysis.excluded],
            ["Potential conflicts", analysis.conflicts]
        ];

        sections.forEach(([title, items]) => {
            lines.push("## " + title, "");

            if (!items.length) {
                lines.push("None detected.", "");
                return;
            }

            items.forEach(item => {
                lines.push("- **" + clean(item.name) + "**");

                if (item.reason) {
                    lines.push("  - " + clean(item.reason));
                }

                if (item.evidence) {
                    const evidence = Array.isArray(item.evidence)
                        ? item.evidence
                        : [item.evidence];

                    evidence.forEach(quote => {
                        lines.push(
                            "  - Source: " + clean(quote)
                        );
                    });
                }
            });

            lines.push("");
        });

        lines.push("## Readiness breakdown", "");

        score.breakdown.forEach(item => {
            lines.push(
                "- " + item.name + ": " +
                item.earned + "/" + item.weight
            );
        });

        if (score.capApplied) {
            lines.push(
                "",
                "A readiness cap applies because critical decisions remain unresolved."
            );
        }

        lines.push("", "## Deliverables checklist", "");

        analysis.confirmed.forEach(item => {
            lines.push("- [ ] " + clean(item.name));
        });

        lines.push("", "## Clarification questions", "");

        analysis.questions.forEach(item => {
            lines.push(
                "- [" + item.priority.toUpperCase() + "] " +
                clean(item.text)
            );
        });

        lines.push(
            "",
            "---",
            "",
            "Generated by BriefReady 3.0 — Team Prompt Pirates.",
            "",
            score.disclaimer
        );

        return lines.join("\n");
    }

    const api = {
        readiness,
        analyseReply,
        clientMessage,
        markdown,
        validateText
    };

    if (typeof module !== "undefined" && module.exports) {
        module.exports = api;
    } else {
        root.BriefRound3 = api;
    }

})(typeof globalThis !== "undefined" ? globalThis : this);
