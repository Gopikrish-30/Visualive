
# AI-Powered Visual Frontend Editor (Core MVP Documentation)

Our project is a visual-first frontend development tool that allows developers to directly manipulate UI elements on their local websites—such as moving, resizing, and aligning components—while automatically persisting those visual changes back into the actual source code. Instead of relying on trial-and-error CSS edits and temporary browser DevTools changes, the system works by capturing the DOM state before and after a user’s visual interaction, computing the exact deterministic difference, and updating the corresponding CSS or style files in the codebase only when the change has a single unambiguous meaning. The browser DOM is treated as the source of truth, and all updates are validated by re-rendering and verifying layout consistency, ensuring accuracy and developer trust. The initial MVP focuses on deterministic, rule-based updates for simple layout changes, while future versions will introduce AI assistance only to resolve genuine ambiguities in more complex frameworks such as React and Tailwind, positioning the project as a safe, developer-centric, AI-powered frontend productivity platform.

## 1. Vision & Problem Statement
Frontend developers often struggle with visual alignment issues (spacing, centering, sizing) despite writing correct code. The trial-and-error loop of editing CSS, refreshing the browser, and debugging layout issues is inefficient.

**Vision:**  
Enable developers to visually manipulate UI elements directly on localhost (like Figma), while persisting those changes deterministically back into the real codebase.

---

## 2. Product Requirements Document (PRD)

### 2.1 Product Name (Working)
VisualCode Sync (temporary name)

### 2.2 Target Users
- Frontend Developers
- Solo Builders / Indie Hackers
- Startup Engineers
- Designers who code

### 2.3 Core Problem
- Visual layout intent is hard to express in code.
- Browser DevTools edits are temporary.
- AI guessing layout changes is unsafe.

### 2.4 Core MVP Goal
Visually move a DOM element on localhost and persist the change into the real CSS file deterministically.

### 2.5 Non-Goals (MVP)
- No full React logic rewriting
- No universal framework support
- No blind AI auto-edits

---

## 3. Scope Definition (MVP v0.1)

### Included
- Localhost only
- Plain HTML + CSS
- One layout change type: margin-left
- Desktop viewport only
- Deterministic DOM diff-based updates

### Excluded
- React / Vue support (later phase)
- Responsive rules
- Animations
- AI-driven decisions

---

## 4. High-Level Workflow

1. User runs local website
2. Enables Visual Edit Mode
3. Selects an element
4. Drags element visually
5. System captures DOM before & after
6. System computes exact diff
7. System validates unambiguous mapping
8. Codebase is updated via AST
9. Hot reload reflects changes

---

## 5. Technical Methodology

### 5.1 Core Principle
DOM is the source of truth.  
The system computes WHAT changed.  
The system updates code ONLY when mapping is unambiguous.

### 5.2 DOM Diffing
- Capture bounding box before edit
- Capture bounding box after edit
- Compute delta (dx, dy, dw, dh)

### 5.3 Deterministic Rules
Auto-apply changes only if:
- Single element affected
- Existing margin-left exists or is zero
- Parent layout is static or simple flex
- No responsive overrides detected

### 5.4 Code Update Strategy
- Use AST-based editing
- Never regex-rewrite files
- Always re-verify DOM after code write

---

## 6. System Architecture

### Browser Layer
- Injected script or extension
- DOM selection
- Visual overlay
- Drag & resize logic

### Local Agent
- Node.js service
- File system access
- CSS AST (PostCSS)
- Formatting (Prettier)

### Verification Loop
- Apply change
- Reload page
- Compare expected vs actual DOM

---

## 7. Accuracy & Safety Guarantees

- No AI guessing
- No silent edits
- Reject ambiguous mappings
- All changes reversible
- Deterministic output

---

## 8. AI Integration (Future Phase)

AI will be introduced ONLY when:
- Multiple valid CSS representations exist
- Framework abstractions (Tailwind, React) are detected

AI Role:
- Assist in ambiguity resolution
- Suggest best-practice code
- Never auto-apply without validation

---

## 9. Roadmap

### Phase 1 (Current)
- Deterministic DOM → CSS sync

### Phase 2
- React + Vite support
- Component source mapping

### Phase 3
- AI-assisted layout intent
- Tailwind support

### Phase 4
- Collaboration
- Startup-scale features

---

## 10. Success Criteria

- Developer trusts the tool
- Changes persist reliably
- No unexpected code mutations
- Reduces CSS trial-and-error time

---

## 11. Final Statement

This product prioritizes correctness, determinism, and developer trust over hype.  
AI is an enhancement, not the foundation.

