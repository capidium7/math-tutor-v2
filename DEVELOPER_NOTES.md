# Developer Notes & Ideas

This document serves as a scratchpad for future improvements, architectural ideas, and feature requests.

> **See also**: [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for common crash fixes and debugging tips.

## 🚀 Feature Ideas
*   [x] **Wrongly Answered Status**: ✅ **COMPLETED** - Added "Got It Wrong" status for questions that were attempted but answered incorrectly. Uses **Red** color scheme (`text-red-700`, `bg-red-100`, `bg-red-500` for progress bars). Implemented across:
    *   QuestionCard status buttons
    *   Progress bars (Global, ProgressBar component)
    *   Filter dropdowns (CategoryPage, YearPage, TagPage, FavoritesPage)
    *   Bulk status controls
    *   OverviewPage statistics
    *   ConquerorsMap (red regions for areas with wrong answers)
    *   All custom selectors (Year, Difficulty, Tag)
*   [x] **Color Scheme Update**: ✅ **COMPLETED** - Updated status colors:
    *   **Mastered**: Changed from Purple to **Green** (green-600, green-700).
    *   **Resolved**: Changed from Green to **Yellow** (yellow-500, yellow-600, yellow-700).
    *   Updated across all components: App.jsx, OverviewPage.jsx, ConquerorsMap.jsx
*   [x] **Debug Page**: ✅ **COMPLETED** - Created `/debug` page for visual inspection of questions:
    *   View all questions for any year (1985-2024)
    *   View questions with rendering/parsing issues
    *   **CRITICAL**: Uses same data source and rendering code as production UI
    *   See `DEBUG_PAGE.md` for detailed documentation
    *   Access: `http://localhost:5173/#/debug?year=YYYY`
*   [x] **Data Strategy**: ✅ **DEFINED** - Shifted to incremental updates and point fixes.
    *   **Core Principle**: "Touch only what is broken. Add only what is new."
    *   **Production Parity**: Debug Page and Main App now both use `/questions/` directory.
    *   See `DATA_STRATEGY.md` for detailed protocols.
*   [x] **Bug Fixes**:
    *   Fixed LaTeX rendering in `2023_amc8_16` and others using `fix_json_latex.py`.
    *   Fixed race condition in `DebugPage.jsx` loading logic.
    *   Fixed data discrepancy by enforcing single source of truth in `public/questions/`.
    *   Added error boundary/handling in `App.jsx`.
*   [x] **Logo Update**: ✅ **COMPLETED** - Replaced generic icon with custom "Math Atlas" logo (Earth/Compass theme) in `public/logo.png`. Updated `App.jsx` to display it in Sidebar, Mobile Header, and Home Page.
*   [x] **Backend Integration**: ✅ **COMPLETED** - Integrated Firebase Auth & Firestore.
    *   **Per-User Persistence**: Bookmarks and question status now sync to Cloud Firestore (`users/{uid}`).
    *   **Admin Role**: Added `ADMIN_UIDS` in `firebase.js` and `isAdmin()` check.
    *   **Documentation**: Created `BACKEND_STRATEGY.md` with schema and setup guide.
*   [ ] **Taxonomy Update**: Add "Square" as a new tag (Clarify if Geometry shape or Number Theory concept).
*   [ ] ...

## 🛠️ Refactoring & Architecture
*   [x] **Refactoring**: ✅ **COMPLETED** - Extracted components and pages from `App.jsx` into `src/components/`, `src/pages/`, and `src/contexts/`.
*   [ ] ...

## 🐛 Bugs & Edge Cases
*   [ ] ...

## 🧠 Brainstorming
*   ...
