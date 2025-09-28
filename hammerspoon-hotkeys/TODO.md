# TODO: Hammerspoon Hotkeys Raycast Extension

A comprehensive TDD-based development plan for building the Hammerspoon Hotkeys extension.

## High-Level Project Tasks

### Phase 1: Foundation & Core Data Layer
- [x] Task 1: Set up testing infrastructure and data models ✅
- [ ] Task 2: Implement JSON file loading and parsing
- [ ] Task 3: Create hotkey display components with search

### Phase 2: Mode Detection & UI Enhancement
- [ ] Task 4: Implement async mode detection
- [ ] Task 5: Add mode indicators and filtering
- [ ] Task 6: Enhance UI with accessibility and keyboard shortcuts

### Phase 3: Action Triggering & Integration
- [ ] Task 7: Implement URL-based action triggering
- [ ] Task 8: Add error handling and user feedback
- [ ] Task 9: Polish and documentation

---

## Detailed Tasks (First 3)

### Task 1: Set up testing infrastructure and data models

#### 1.1 Project Setup ✅
- [x] Install and configure testing dependencies
  - [x] Add `@jest/globals`, `jest`, `ts-jest` to devDependencies
  - [x] Create `jest.config.js` with TypeScript support
  - [x] Add test scripts to `package.json`

#### 1.2 Type Definitions ✅
- [x] Create `src/types.ts` with core interfaces:
  - [x] `Hotkey` interface matching JSON schema
  - [x] `HotkeyMode` type for mode states
  - [x] `HotkeyCollection` interface for grouped hotkeys

#### 1.3 Test Setup ✅
- [x] Create `src/__tests__` directory
- [x] Write `src/__tests__/types.test.ts`:
  - [x] Test type definitions are properly exported
  - [x] Test sample data conforms to interfaces

#### 1.4 Sample Data ✅
- [x] Create `src/__tests__/fixtures/sample-hotkeys.json`
  - [x] Include global hotkeys
  - [x] Include modal hotkeys for multiple modes
  - [x] Include edge cases (empty description, special characters)

### Task 2: Implement JSON file loading and parsing

#### 2.1 File System Utilities (TDD)
- [ ] Write tests first in `src/__tests__/fileUtils.test.ts`:
  - [ ] Test reading valid JSON file
  - [ ] Test handling missing file
  - [ ] Test handling malformed JSON
  - [ ] Test path resolution (`~/.hammerspoon/hotkeys/registry.json`)

#### 2.2 Implement File Utils
- [ ] Create `src/utils/fileUtils.ts`:
  - [ ] `loadHotkeysFromRegistry()` function
  - [ ] Path resolution with home directory expansion
  - [ ] JSON validation against schema
  - [ ] Error handling with descriptive messages

#### 2.3 Data Processing (TDD)
- [ ] Write tests in `src/__tests__/hotkeyProcessor.test.ts`:
  - [ ] Test grouping hotkeys by mode
  - [ ] Test sorting within modes (global first, then alphabetical)
  - [ ] Test filtering by search query
  - [ ] Test combo key formatting

#### 2.4 Implement Data Processor
- [ ] Create `src/utils/hotkeyProcessor.ts`:
  - [ ] `groupHotkeysByMode()` function
  - [ ] `filterHotkeys()` function with fuzzy search
  - [ ] `formatKeyCombo()` for consistent display
  - [ ] `sortHotkeys()` with proper ordering

### Task 3: Create hotkey display components with search

#### 3.1 Component Structure Tests (TDD)
- [ ] Write tests in `src/__tests__/components/HotkeyList.test.tsx`:
  - [ ] Test component renders with empty data
  - [ ] Test component renders hotkeys correctly
  - [ ] Test search functionality updates results
  - [ ] Test keyboard navigation works
  - [ ] Test accessibility attributes

#### 3.2 Base Component Implementation
- [ ] Replace `src/hotkeys.tsx` with proper implementation:
  - [ ] Import necessary Raycast components
  - [ ] Use custom hooks for data loading
  - [ ] Implement search state management
  - [ ] Add loading and error states

#### 3.3 Custom Hooks (TDD)
- [ ] Write tests in `src/__tests__/hooks/useHotkeys.test.ts`:
  - [ ] Test hook loads data on mount
  - [ ] Test hook handles file not found gracefully
  - [ ] Test hook returns proper loading states
  - [ ] Test hook filters data based on search

#### 3.4 Implement Custom Hooks
- [ ] Create `src/hooks/useHotkeys.ts`:
  - [ ] `useHotkeys()` hook for data loading
  - [ ] Integration with file utils and processor
  - [ ] Memoization for performance
  - [ ] Error boundary integration

#### 3.5 List Item Component (TDD)
- [ ] Write tests in `src/__tests__/components/HotkeyListItem.test.tsx`:
  - [ ] Test renders hotkey information correctly
  - [ ] Test handles missing optional fields
  - [ ] Test action panel is present
  - [ ] Test proper styling for different modes

#### 3.6 Implement List Item Component
- [ ] Create `src/components/HotkeyListItem.tsx`:
  - [ ] Display combo, description, and mode
  - [ ] Add appropriate accessories and icons
  - [ ] Implement action panel with trigger action
  - [ ] Add proper styling and spacing

#### 3.7 Integration Testing
- [ ] Create `src/__tests__/integration/fullFlow.test.tsx`:
  - [ ] Test complete flow from file loading to display
  - [ ] Test search filtering works end-to-end
  - [ ] Test component interactions
  - [ ] Test error scenarios are handled properly

---

## Testing Strategy

### Unit Tests
- All utility functions tested in isolation
- Components tested with mock data
- Hooks tested with mock file system

### Integration Tests
- Complete data flow testing
- Component interaction testing
- Error handling validation

### Test Data
- Comprehensive fixture files
- Edge case scenarios
- Real-world data patterns

## Development Workflow

1. **Red**: Write failing tests first
2. **Green**: Write minimal code to pass tests
3. **Refactor**: Improve code while keeping tests passing
4. **Repeat**: Continue for each sub-task

## Success Criteria

- [ ] All tests pass
- [ ] TypeScript compilation with no errors
- [ ] Extension loads and displays hotkeys
- [ ] Search functionality works
- [ ] Code coverage > 80%
- [ ] No accessibility violations