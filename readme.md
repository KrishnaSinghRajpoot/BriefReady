
# BriefReady V2

### Clarity Before Creation

An evidence-linked project brief analysis platform that
transforms vague client requests into structured,
reviewable and actionable project specifications.

Built for Code Astra — Round 2: The Build.

## Team Prompt Pirates

- Krishna Singh
- Divyanshu Gupta

## Problem Statement

Freelancers, developers and agencies often receive vague
client requests with incomplete requirements, undefined
budgets, unclear deadlines and conflicting expectations.

BriefReady helps identify these problems before
development begins.

## Implemented Features

- Contextual rule-based requirement extraction
- Confirmed, unclear and missing requirement classification
- Optional feature detection
- Explicit exclusion detection
- Potential scope conflict detection
- Budget and deadline extraction
- Multiple budget and deadline warnings
- Exact source evidence integrity checking
- Original request highlighting
- Project category detection
- Prioritised clarification questions
- Interactive deliverables checklist
- Editable project brief generation
- Clipboard export
- Local project history
- Saved draft reopening and deletion
- Responsive user interface
- Independent automated engine tests

## Technology Stack

- HTML5
- CSS3
- Vanilla JavaScript
- SVG
- Browser Local Storage
- Lucide Icons
- Google Fonts
- Node.js for automated testing only

## Architecture

    Client Request
          |
          v
    Input Validation
          |
          v
    Independent Analysis Engine
          |
          +-- Contextual Requirement Rules
          +-- Optional and Negative Scope Rules
          +-- Ambiguity Detection
          +-- Missing Decision Rules
          +-- Potential Conflict Detection
          |
          v
    Source Evidence Integrity Check
          |
          v
    Structured Analysis Object
          |
          +-- Interactive User Interface
          +-- Prioritised Questions
          +-- Deliverables Checklist
          +-- Editable Project Brief
          +-- Local Project History

## Project Structure

    BriefReady/
    |-- index.html
    |-- style.css
    |-- engine.js
    |-- script.js
    |-- tests.js
    |-- hero.svg
    |-- README.md
    |-- .gitignore

## Run Locally

1. Clone or download the repository.
2. Open the project folder in VS Code.
3. Open index.html using Live Server.

No backend, database or API key is required.

## Run Automated Tests

Install Node.js and execute:

    node tests.js

The test suite contains 18 automated test cases covering
requirement extraction, optional features, exclusions,
conflicts, budget and deadline detection, evidence
integrity and brief generation.

Browser interaction testing must be performed separately.

## Privacy

Project analysis takes place directly in the browser.

Projects are stored locally only when the user chooses
to save them. Users can delete individual saved projects
or clear the entire project history.

External services provide fonts and icons.

Avoid saving sensitive information on shared devices.

## Changes from Round 1

The original proposal considered Next.js, React,
Tailwind CSS, Claude API and Zod.

The Round 2 implementation uses a modular browser-based
JavaScript architecture to reduce external dependencies,
simplify deployment and make analysis deterministic.

This approach sacrifices some natural-language
understanding in favour of a focused working prototype.

## Current Limitations

- The engine is rule-based, not an external AI model.
- Complex language and unusual phrasing may be misclassified.
- Source evidence matching does not prove semantic accuracy.
- Multiple monetary amounts or deadlines may represent
  separate milestones rather than actual contradictions.
- The application requires human review.
- Saved projects are local to the current browser.
- No cross-device synchronisation is implemented.

## Round 3 Commitments

### 1. Client Reply Re-analysis

Incorporate client clarification responses into the
existing analysis and resolve outstanding decisions.

### 2. Explainable Project Readiness Score

Provide a transparent 0-100% decision-completeness
indicator with actionable improvement recommendations.

### 3. Professional Document Exports

Generate downloadable PDF and Markdown specifications
and share-ready client communication.

## Project Status

Round 2 functional prototype.

## Credits

Developed by Team Prompt Pirates.

Krishna Singh and Divyanshu Gupta.
