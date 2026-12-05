
(function (root) {
    "use strict";

    const features = [
        ["Website development", /\b(website|web app|web application|landing page)\b/i],
        ["Mobile application", /\b(mobile app|android app|ios app)\b/i],
        ["Homepage", /\b(homepage|home page)\b/i],
        ["Menu page", /\b(menu page|food menu)\b/i],
        ["Contact form", /\b(contact form|enquiry form|inquiry form)\b/i],
        ["Online ordering", /\b(online ordering|order online|ordering system)\b/i],
        ["Responsive design", /\b(mobile[- ]friendly|responsive)\b/i],
        ["User authentication", /\b(login|sign[- ]?up|authentication|registration)\b/i],
        ["Payment integration", /\b(online payments?|payment gateway|payment integration|checkout)\b/i],
        ["Admin dashboard", /\b(admin panel|admin dashboard)\b/i],
        ["Database", /\b(database|mysql|mongodb|postgresql)\b/i],
        ["Search functionality", /\b(search bar|search functionality|search feature)\b/i],
        ["Product catalogue", /\b(product catalog(?:ue)?|product listings?)\b/i],
        ["Shopping cart", /\b(shopping cart|add to cart)\b/i],
        ["Portfolio", /\b(portfolio|project gallery)\b/i],
        ["Chatbot", /\b(chatbot|live chat)\b/i],
        ["Email notifications", /\b(email notifications?|email alerts?)\b/i],
        ["SEO optimisation", /\b(seo|search engine optimisation|search engine optimization)\b/i],
        ["Logo design", /\b(logo design|design a logo|create a logo)\b/i],
        ["Booking system", /\b(booking system|appointment booking|reservation system)\b/i],
        ["Analytics", /\b(analytics dashboard|analytics reports?|analytics tracking)\b/i],
        ["Dark mode", /\b(dark mode|dark theme)\b/i],
        ["Multilingual support", /\b(multilingual|multiple languages|language switcher)\b/i],
        ["Social media integration", /\b(social media integration|social media links)\b/i],
        ["File upload", /\b(file uploads?|image uploads?|document uploads?)\b/i],
        ["Product reviews", /\b(product reviews?|customer reviews?|rating system)\b/i],
        ["Blog", /\b(blog|blog page)\b/i],
        ["Inventory management", /\b(inventory management|stock management)\b/i],
        ["Video editing", /\b(video editing|edit a video)\b/i],
        ["Graphic design", /\b(graphic design|poster design|banner design)\b/i],
        ["API integration", /\b(api integration|third.party api)\b/i],
        ["Push notifications", /\b(push notifications?)\b/i]
    ];

    const vagueRules = [
        {
            pattern: /\b(modern|premium|beautiful|professional|attractive|creative|stylish)\b/gi,
            reason: "Visual expectations are subjective.",
            question: "Can you share design references, brand colours and preferred visual styles?",
            priority: "important"
        },
        {
            pattern: /\b(asap|urgent|quickly|soon|immediately)\b/gi,
            reason: "The wording does not specify a measurable deadline.",
            question: "What exact delivery date should we agree on?",
            priority: "critical"
        },
        {
            pattern: /\b(affordable|cheap|reasonable|low cost|budget[- ]friendly)\b/gi,
            reason: "The budget expectation is not quantified.",
            question: "What is the approved budget or budget range?",
            priority: "critical"
        },
        {
            pattern: /\b(simple|easy to use|user[- ]friendly|intuitive)\b/gi,
            reason: "Usability requirements are not measurable.",
            question: "What should the primary user journey look like?",
            priority: "important"
        },
        {
            pattern: /\b(fast|efficient|high performance|lightweight)\b/gi,
            reason: "Performance targets need clarification.",
            question: "Are there specific loading-time or performance targets?",
            priority: "important"
        },
        {
            pattern: /\b(secure|high security|safe)\b/gi,
            reason: "Specific security controls have not been defined.",
            question: "What security and data protection requirements apply?",
            priority: "important"
        },
        {
            pattern: /\b(etc|and more|similar to|like other)\b/gi,
            reason: "The complete scope may not be defined.",
            question: "Can you provide a complete list of features and references?",
            priority: "important"
        }
    ];

    const decisions = [
        {
            name: "Target audience",
            pattern: /\b(?:target audience|target users|intended users|designed for)\s*(?:is|are|:)?\s+\w+/i,
            question: "Who are the primary users of this project?",
            priority: "important"
        },
        {
            name: "Content ownership",
            pattern: /\b(?:client|we|i|you|team)\s+(?:will\s+)?(?:provide|supply|send|create)\b[^.!?\n]{0,70}\b(?:content|images|photos|assets|logo|text)\b/i,
            question: "Who will provide the content and branding assets?",
            priority: "important"
        },
        {
            name: "Acceptance criteria",
            pattern: /\b(?:acceptance criteria|success criteria|definition of done)\s*(?::|is|are)\s*\S+/i,
            question: "What measurable conditions determine project completion?",
            priority: "critical"
        },
        {
            name: "Technology preferences",
            pattern: /\b(react|angular|vue|wordpress|html|javascript|python|flutter|node\.?js)\b/i,
            question: "Are there any required technologies or platforms?",
            priority: "optional"
        },
        {
            name: "Deployment responsibility",
            pattern: /\b(?:client|we|i|you|team)\s+(?:will\s+)?(?:handle|manage|provide|pay for)\b[^.!?\n]{0,60}\b(?:hosting|deployment|domain)\b/i,
            question: "Who will handle hosting and deployment?",
            priority: "important"
        },
        {
            name: "Post-launch support",
            pattern: /\b(?:maintenance|support)\s+(?:for|included|excluded|not required)\b/i,
            question: "Is ongoing maintenance or post-launch support required?",
            priority: "optional"
        }
    ];

    function clauses(text) {
        return text
            .split(/(?<=[.!?;])\s+|\n+|,\s*(?=(?:but|however|no|without|maybe)\b)|\s+(?=(?:but|however)\b)/i)
            .map(value => value.trim())
            .filter(Boolean);
    }

    function classify(clause, match) {

        const before = clause.slice(0, match.index);
        const after = clause.slice(match.index + match[0].length);

        const negativeBefore =
            /\b(?:no|without|exclude|excluding|remove|do not need|don't need|do not want|don't want|do not include|don't include|not required|not include)\b[^.!?;]{0,60}$/i;

        const negativeAfter =
            /^\s*(?:is\s+|are\s+)?(?:not required|not needed|not necessary|excluded|out of scope)\b/i;

        if (negativeBefore.test(before) ||
            negativeAfter.test(after)) {
            return "excluded";
        }

        if (/\b(maybe|possibly|might|could|optional|if possible|later|not sure|consider)\b/i.test(clause) ||
            /\?$/.test(clause)) {
            return "unclear";
        }

        const explicitIntent =
            /\b(need|want|require|requires|required|must|should|shall|include|includes|including|have|build|create|develop|design|add|implement|provide|will)\b/i;

        if (explicitIntent.test(clause) ||
            /^(?:features|requirements|deliverables)\s*:/i.test(clause)) {
            return "confirmed";
        }

        return "unclear";
    }

    function moneyMatches(text) {

        const pattern =
            /(?:₹|INR\s*|Rs\.?\s*|\$|USD\s*|€|EUR\s*|£|GBP\s*)\s*\d[\d,]*(?:\.\d+)?(?:\s*(?:k|lakh|lakhs|thousand|million)\b)?(?:\s*(?:-|–|to)\s*(?:(?:₹|\$|€|£|INR|USD|EUR|GBP)\s*)?\d[\d,]*(?:\.\d+)?(?:\s*(?:k|lakh|lakhs|thousand|million)\b)?)?/gi;

        return [...text.matchAll(pattern)].map(m => m[0]);
    }

    function deadlineMatches(text) {

        const pattern =
            /\b(?:within|in|by|deadline(?:\s+is|\s*:)?|deliver(?:y)?\s+in|complete(?:d)?\s+in)\s+\d+\s*(?:business\s+|working\s+)?(?:days?|weeks?|months?)\b|\b(?:by|deadline(?:\s+is|\s*:)?|before)\s+(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2})\b/gi;

        return [...text.matchAll(pattern)].map(m => m[0]);
    }

    function unique(values) {
        return [...new Set(values)];
    }

    function normalise(value) {
        return value.toLowerCase().replace(/\s+/g, " ").trim();
    }

    function analyse(text) {

        text = String(text);

        const confirmed = [];
        const unclear = [];
        const excluded = [];
        const missing = [];
        const conflicts = [];
        const questions = [];

        const segments = clauses(text);

        function addQuestion(question, priority) {
            const existing = questions.find(
                q => q.text === question
            );

            if (!existing) {
                questions.push({ text: question, priority });
            }
        }

        features.forEach(([name, pattern]) => {

            const matches = [];

            segments.forEach(clause => {

                const match = clause.match(pattern);

                if (!match) return;

                matches.push({
                    name,
                    evidence: clause,
                    term: match[0],
                    status: classify(clause, match)
                });
            });

            if (!matches.length) return;

            const positive = matches.filter(
                m => m.status === "confirmed"
            );

            const negative = matches.filter(
                m => m.status === "excluded"
            );

            const uncertain = matches.filter(
                m => m.status === "unclear"
            );

            if (positive.length && negative.length) {

                conflicts.push({
                    name: `Conflicting scope: ${name}`,
                    evidence: [
                        positive[0].evidence,
                        negative[0].evidence
                    ],
                    reason: "The feature appears both requested and excluded."
                });

                unclear.push({
                    ...positive[0],
                    reason: "Conflicting instructions require confirmation."
                });

                addQuestion(
                    `Should ${name.toLowerCase()} be included or excluded?`,
                    "critical"
                );

            } else if (negative.length && uncertain.length) {

                unclear.push({
                    ...uncertain[0],
                    reason: "The feature is both excluded and discussed as uncertain."
                });

                addQuestion(
                    `Please confirm whether ${name.toLowerCase()} is out of scope.`,
                    "important"
                );

            } else if (negative.length) {

                excluded.push({
                    ...negative[0],
                    reason: "The wording indicates an explicit exclusion."
                });

            } else if (uncertain.length) {

                unclear.push({
                    ...uncertain[0],
                    reason: "The feature is optional, tentative or not explicitly requested."
                });

                addQuestion(
                    `Should ${name.toLowerCase()} be included in the first release?`,
                    "important"
                );

            } else if (positive.length) {

                confirmed.push(positive[0]);

            }

        });

        vagueRules.forEach(rule => {

            const seen = new Set();

            for (const match of text.matchAll(rule.pattern)) {

                const key = match[0].toLowerCase();

                if (seen.has(key)) continue;

                seen.add(key);

                unclear.push({
                    name: match[0],
                    evidence: match[0],
                    term: match[0],
                    reason: rule.reason
                });

                addQuestion(rule.question, rule.priority);
            }

        });

        const budgets = unique(moneyMatches(text));
        const deadlines = unique(deadlineMatches(text));

        if (!budgets.length) {

            missing.push({
                name: "Project budget",
                reason: "No recognised monetary amount was detected."
            });

            addQuestion(
                "What is the approved budget or budget range?",
                "critical"
            );

        } else if (
            new Set(budgets.map(normalise)).size > 1
        ) {

            conflicts.push({
                name: "Multiple budget amounts",
                evidence: budgets,
                reason: "These may represent different budgets, alternatives or a conflict. Clarification is required."
            });

            addQuestion(
                "Which budget amount or range applies to the final project scope?",
                "critical"
            );
        }

        if (!deadlines.length) {

            missing.push({
                name: "Delivery deadline",
                reason: "No recognised specific delivery deadline was detected."
            });

            addQuestion(
                "What exact delivery date should we agree on?",
                "critical"
            );

        } else if (
            new Set(deadlines.map(normalise)).size > 1
        ) {

            conflicts.push({
                name: "Multiple delivery deadlines",
                evidence: deadlines,
                reason: "These may be conflicting deadlines or separate milestones."
            });

            addQuestion(
                "Which deadline applies to the final delivery, and are there separate milestones?",
                "critical"
            );
        }

        const isDigitalProject = confirmed
            .concat(unclear)
            .some(item =>
                /website|application|ordering|dashboard|database|api|authentication|booking|payment|cart/i.test(item.name)
            );

        decisions.forEach(rule => {

            if (
                !isDigitalProject &&
                ["Technology preferences", "Deployment responsibility"]
                    .includes(rule.name)
            ) {
                return;
            }

            if (!rule.pattern.test(text)) {

                missing.push({
                    name: rule.name,
                    reason: "No sufficiently specific decision was recognised."
                });

                addQuestion(rule.question, rule.priority);
            }

        });

        if (!confirmed.length) {

            missing.push({
                name: "Confirmed project scope",
                reason: "No definite deliverables were recognised."
            });

            addQuestion(
                "What exact features and deliverables are mandatory?",
                "critical"
            );
        }

        // Independent source integrity check.
        // A valid quote does not guarantee semantic accuracy.

        let rejectedEvidence = 0;

        for (let i = confirmed.length - 1; i >= 0; i--) {

            const item = confirmed[i];

            if (!item.evidence ||
                !text.includes(item.evidence) ||
                !item.evidence.includes(item.term)) {

                confirmed.splice(i, 1);

                unclear.push({
                    name: item.name,
                    reason: "Source evidence could not be verified."
                });

                rejectedEvidence++;
            }
        }

        const priorityOrder = {
            critical: 0,
            important: 1,
            optional: 2
        };

        questions.sort(
            (a, b) =>
                priorityOrder[a.priority] -
                priorityOrder[b.priority]
        );

        let projectType = "General project";

        const names = confirmed
            .concat(unclear)
            .map(item => item.name);

        if (names.includes("Mobile application")) {
            projectType = "Mobile application";
        } else if (
            names.includes("Shopping cart") ||
            names.includes("Online ordering")
        ) {
            projectType = "Commerce / ordering project";
        } else if (names.includes("Website development")) {
            projectType = "Website development";
        } else if (
            names.includes("Logo design") ||
            names.includes("Graphic design")
        ) {
            projectType = "Design project";
        } else if (names.includes("Video editing")) {
            projectType = "Video production";
        }

        return {
            original: text,
            projectType,
            confirmed,
            unclear,
            excluded,
            missing,
            conflicts,
            budgets,
            deadlines,
            questions,
            rejectedEvidence
        };
    }

    function generateBrief(analysis, projectName) {

        const lines = [
            "BRIEFREADY — DRAFT PROJECT BRIEF",
            "================================",
            "",
            `Project: ${projectName || "Untitled project"}`,
            `Detected category: ${analysis.projectType}`,
            "Status: Pending human review",
            "",
            "1. ORIGINAL CLIENT REQUEST",
            analysis.original,
            "",
            "2. CONFIRMED REQUIREMENTS"
        ];

        analysis.confirmed.forEach((item, i) => {
            lines.push(`${i + 1}. ${item.name}`);
            lines.push(`   Evidence: "${item.evidence}"`);
        });

        if (!analysis.confirmed.length) {
            lines.push("No confirmed requirements detected.");
        }

        lines.push("", "3. DETECTED PROJECT DETAILS");

        lines.push(
            "Budget mentions: " +
            (analysis.budgets.join(" / ") || "To be confirmed")
        );

        lines.push(
            "Deadline mentions: " +
            (analysis.deadlines.join(" / ") || "To be confirmed")
        );

        lines.push("", "4. UNCLEAR REQUIREMENTS");

        analysis.unclear.forEach(item => {
            lines.push(`- ${item.name}: ${item.reason}`);
            if (item.evidence) {
                lines.push(`  Evidence: "${item.evidence}"`);
            }
        });

        lines.push("", "5. MISSING DECISIONS");

        analysis.missing.forEach(item => {
            lines.push(`- ${item.name}: To be confirmed`);
        });

        lines.push("", "6. EXPLICIT EXCLUSIONS");

        analysis.excluded.forEach(item => {
            lines.push(`- ${item.name}`);
            lines.push(`  Evidence: "${item.evidence}"`);
        });

        lines.push("", "7. POTENTIAL CONFLICTS");

        analysis.conflicts.forEach(item => {
            lines.push(`- ${item.name}: ${item.reason}`);
            item.evidence.forEach(quote => {
                lines.push(`  Evidence: "${quote}"`);
            });
        });

        lines.push("", "8. DELIVERABLES CHECKLIST");

        analysis.confirmed.forEach(item => {
            lines.push(`[ ] ${item.name}`);
        });

        lines.push("", "9. CLIENT CLARIFICATION QUESTIONS");

        analysis.questions.forEach((item, i) => {
            lines.push(
                `${i + 1}. [${item.priority.toUpperCase()}] ${item.text}`
            );
        });

        lines.push(
            "",
            "Generated by BriefReady V2",
            "Team Prompt Pirates",
            "",
            "This rule-based draft requires human review."
        );

        return lines.join("\n");
    }

    const engine = { analyse, generateBrief };

    if (typeof module !== "undefined" && module.exports) {
        module.exports = engine;
    } else {
        root.BriefEngine = engine;
    }

})(typeof globalThis !== "undefined" ? globalThis : this);
