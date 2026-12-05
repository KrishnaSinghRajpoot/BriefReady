
const assert = require("node:assert/strict");
const engine = require("./engine.js");

let passed = 0;
let failed = 0;

function test(name, callback) {

    try {

        callback();

        console.log("PASS:", name);

        passed++;

    } catch (error) {

        console.log("FAIL:", name);
        console.log(error.message);

        failed++;
    }
}

function contains(items, name) {
    return items.some(item => item.name === name);
}

test("Detect explicit website requirement", () => {

    const result = engine.analyse(
        "I need a website with a homepage."
    );

    assert(contains(result.confirmed, "Website development"));
    assert(contains(result.confirmed, "Homepage"));
});

test("Detect optional payments", () => {

    const result = engine.analyse(
        "Maybe add online payments later."
    );

    assert(contains(result.unclear, "Payment integration"));
    assert(!contains(result.confirmed, "Payment integration"));
});

test("Detect excluded login", () => {

    const result = engine.analyse(
        "We do not need customer login."
    );

    assert(contains(result.excluded, "User authentication"));
    assert(!contains(result.confirmed, "User authentication"));
});

test("Detect conflicting feature requests", () => {

    const result = engine.analyse(
        "We need customer login. We do not need customer login."
    );

    assert(result.conflicts.length > 0);
    assert(!contains(result.confirmed, "User authentication"));
});

test("Detect multiple budget mentions", () => {

    const result = engine.analyse(
        "Budget is ₹20,000. Budget is ₹40,000."
    );

    assert.equal(result.budgets.length, 2);
    assert(contains(result.conflicts, "Multiple budget amounts"));
});

test("Detect multiple delivery deadlines", () => {

    const result = engine.analyse(
        "Complete within 7 days. Deliver within 4 weeks."
    );

    assert.equal(result.deadlines.length, 2);
    assert(contains(result.conflicts, "Multiple delivery deadlines"));
});

test("Detect budget range", () => {

    const result = engine.analyse(
        "The project budget is ₹20,000 to ₹30,000."
    );

    assert.equal(result.budgets.length, 1);
});

test("Detect missing budget", () => {

    const result = engine.analyse(
        "We need a website."
    );

    assert(contains(result.missing, "Project budget"));
});

test("Detect missing deadline", () => {

    const result = engine.analyse(
        "We need a website."
    );

    assert(contains(result.missing, "Delivery deadline"));
});

test("Detect vague visual expectations", () => {

    const result = engine.analyse(
        "We need a modern and premium website."
    );

    assert(contains(result.unclear, "modern"));
    assert(contains(result.unclear, "premium"));
});

test("Verify every confirmed source quote", () => {

    const text =
        "I need a website. Include a contact form and homepage.";

    const result = engine.analyse(text);

    result.confirmed.forEach(item => {

        assert(text.includes(item.evidence));

        assert(item.evidence.includes(item.term));
    });
});

test("Do not confirm a question as a requirement", () => {

    const result = engine.analyse(
        "Should we add customer login?"
    );

    assert(!contains(result.confirmed, "User authentication"));
});

test("Prioritise critical questions", () => {

    const result = engine.analyse(
        "We need a modern website ASAP."
    );

    assert.equal(
        result.questions[0].priority,
        "critical"
    );
});

test("Avoid duplicate questions", () => {

    const result = engine.analyse(
        "We need a modern, premium and attractive website."
    );

    const questions = result.questions.map(
        item => item.text
    );

    assert.equal(
        questions.length,
        new Set(questions).size
    );
});

test("Detect design project category", () => {

    const result = engine.analyse(
        "We need logo design for our business."
    );

    assert.equal(
        result.projectType,
        "Design project"
    );
});

test("Detect content ownership", () => {

    const result = engine.analyse(
        "The client will provide content and images."
    );

    assert(!contains(result.missing, "Content ownership"));
});

test("Handle empty input without crashing", () => {

    const result = engine.analyse("");

    assert.equal(result.confirmed.length, 0);
});

test("Generate editable project brief", () => {

    const result = engine.analyse(
        "I need a website with a homepage."
    );

    const brief = engine.generateBrief(
        result,
        "Demo project"
    );

    assert(brief.includes("Demo project"));
    assert(brief.includes("[ ] Homepage"));
    assert(brief.includes("Pending human review"));
});

console.log("\n==========================");
console.log("BRIEFREADY ENGINE TESTS");
console.log("==========================");
console.log("Passed:", passed);
console.log("Failed:", failed);
console.log("Total:", passed + failed);

if (failed > 0) {
    process.exitCode = 1;
}
