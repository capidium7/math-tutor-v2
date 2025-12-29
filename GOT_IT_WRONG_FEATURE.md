# "Got It Wrong" Status Feature - Implementation Documentation

## Overview
This document describes the implementation of the "Got It Wrong" status feature, which allows users to mark questions they attempted but answered incorrectly. This status is visually distinct with a **red color scheme** to indicate areas needing review.

## Feature Scope

### Status Values
The application now supports **4 status values** for each question:
1. **Untested** (Default) - Gray - Question not yet attempted
2. **Got It Wrong** - Red - Question attempted but answered incorrectly
3. **Resolved** - Green - Question solved correctly
4. **Mastered** - Purple - Question fully understood and mastered

### Color Scheme
- **Text**: `text-red-700`
- **Background**: `bg-red-100` (buttons), `bg-red-50` (hover states)
- **Border**: `border-red-200`
- **Progress Bars**: `bg-red-500`
- **Map Regions**: `#dc2626` (red-600)

## Implementation Details

### 1. Core Components Modified

#### App.jsx
**QuestionCard Component** (Lines ~1091-1106)
- Added "Got It Wrong" to status button array
- Implemented red color styling for selected state
- Order: Untested → Got It Wrong → Resolved → Mastered

**GlobalProgressBar Component** (Lines ~226-290)
- Added `wrong` count tracking
- Added red segment to progress bar
- Updated percentage calculations
- Added "Wrong: X%" label

**ProgressBar Component** (Lines ~1252-1303)
- Added `wrongCount` calculation
- Added red segment to progress bar
- Added "Wrong: X" label with red dot indicator

**BulkStatusControl Component** (Lines ~1194-1250)
- Added "Got It Wrong" to bulk action buttons
- Implemented red styling for the button

**FilterSortSidebar Component** (Lines ~1302-1387)
- Added "Got It Wrong" option to filter dropdown
- Added "Got It Wrong" to bulk action buttons

**CustomYearSelect Component** (Lines ~397-483)
- Added `wrong` tracking in `getYearProgress()`
- Added red segment to year progress bars
- Updated count display to include wrong answers

**CustomDifficultySelect Component** (Lines ~485-565)
- Added `wrong` tracking in `getDifficultyProgress()`
- Added red segment to difficulty progress bars
- Updated count display to include wrong answers

**CustomTagSelect Component** (Lines ~567-651)
- Added `wrong` tracking in `getTagProgress()`
- Added red segment to tag progress bars
- Updated count display to include wrong answers

**Page Components**
- **YearPage**: Added "Got It Wrong" to filter dropdown
- **TagPage**: Added "Got It Wrong" to filter dropdown
- **FavoritesPage**: Added "Got It Wrong" to filter dropdown

### 2. OverviewPage.jsx

**Statistics Calculation** (Lines ~11-93)
- Added `wrong` counter to overall stats
- Added `wrong` tracking for:
  - By Year statistics
  - By Category statistics
  - By Difficulty statistics
  - By Topic Tag statistics

**Hero Stats Card** (Lines ~107-141)
- Added "Wrong: X" label with red dot indicator
- Displays count of questions marked as "Got It Wrong"

### 3. ConquerorsMap.jsx

**Region Color Logic** (Lines ~79-118)
- Added `wrong` counter tracking
- **Priority-based coloring**:
  1. **Red** (`#dc2626`) - If ANY questions are marked "Got It Wrong"
  2. **Purple** (`#7e22ce`) - If ALL questions are Mastered
  3. **Green** (`#15803d`) - If ALL questions are Resolved or Mastered
  4. **Gray** (`#cbd5e1`) - If ANY questions are Untested

**Legend** (Lines ~234-238)
- Added "Got It Wrong" entry with red color swatch

## User Experience

### Workflow
1. User attempts a question and gets it wrong
2. User clicks "Got It Wrong" status button
3. Question is marked with red status indicator
4. Progress bars show red segment for wrong answers
5. Map regions turn red if they contain any wrong answers
6. User can filter to see only "Got It Wrong" questions for review

### Visual Hierarchy
The color priority ensures users immediately see problem areas:
- **Red** (Got It Wrong) = Needs immediate attention
- **Gray** (Untested) = Not yet attempted
- **Green** (Resolved) = Correctly solved
- **Purple** (Mastered) = Fully understood

### Filtering & Sorting
Users can filter questions by "Got It Wrong" status in:
- Category pages
- Year pages
- Tag pages
- Favorites page

This allows focused review of problematic questions.

## Data Persistence

### Storage
- Status data is stored in `localStorage` per user email
- Key format: `amc8_data_{user.email}`
- Data structure:
  ```javascript
  {
    bookmarks: [],
    status: {
      "2023_amc8_01": "Got It Wrong",
      "2023_amc8_02": "Mastered",
      // ...
    }
  }
  ```

### Migration
- Existing user data is compatible (no migration needed)
- Default status remains "Untested"
- New status value is simply added to the existing enum

## Testing Recommendations

### Manual Testing Checklist
- [ ] Mark a question as "Got It Wrong" and verify red styling
- [ ] Check progress bars show red segment
- [ ] Verify filter dropdown includes "Got It Wrong" option
- [ ] Test bulk actions with "Got It Wrong" status
- [ ] Verify ConquerorsMap shows red regions correctly
- [ ] Check OverviewPage statistics include wrong count
- [ ] Test year/difficulty/tag selectors show red progress
- [ ] Verify data persists across page refreshes
- [ ] Test with multiple users (different localStorage keys)

### Edge Cases
- [ ] All questions marked "Got It Wrong" (100% red)
- [ ] Mix of all 4 statuses
- [ ] Switching between statuses rapidly
- [ ] Bulk marking all questions as "Got It Wrong"

## Future Enhancements

### Potential Improvements
1. **Analytics**: Track which questions are most commonly marked wrong
2. **Smart Review**: Suggest review sessions based on wrong answers
3. **Time Tracking**: Record when questions were marked wrong
4. **Retry Tracking**: Count how many times a question was attempted
5. **Difficulty Adjustment**: Suggest easier/harder problems based on wrong answers

## Related Files
- `/Users/sydai/Documents/mathTutorV2/amc8_web/src/App.jsx`
- `/Users/sydai/Documents/mathTutorV2/amc8_web/src/components/OverviewPage.jsx`
- `/Users/sydai/Documents/mathTutorV2/amc8_web/src/components/ConquerorsMap.jsx`
- `/Users/sydai/Documents/mathTutorV2/DEVELOPER_NOTES.md`

## Changelog
- **2025-11-29**: Initial implementation of "Got It Wrong" status feature
  - Added status to all UI components
  - Implemented red color scheme
  - Updated progress tracking
  - Modified ConquerorsMap coloring logic
  - Updated documentation
