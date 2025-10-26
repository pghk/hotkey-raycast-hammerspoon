# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a Raycast extension that displays a cheat sheet of Hammerspoon hotkeys and allows users to trigger them directly from Raycast. The extension reads hotkey definitions from `~/.hammerspoon/hotkeys/registry.json` and presents them in a searchable list grouped by mode (global, windowMode, textMode, etc.).

## Key Commands

### Development
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build the extension for production

### Testing
- `npm test` - Run all tests once
- `npm test:watch` - Run tests in watch mode (use this during development)
- `npm test:coverage` - Generate test coverage report

### Code Quality
- `npm run lint` - Check for linting errors
- `npm run fix-lint` - Auto-fix linting errors

### Publishing
- `npm run publish` - Publish extension to Raycast Store (not npm)

## Architecture

### Data Flow
1. Extension loads `~/.hammerspoon/hotkeys/registry.json` on startup
2. JSON data is parsed into `Hotkey[]` array with minimal validation
3. Hotkeys are grouped by mode and filtered based on search query
4. When user selects a hotkey, extension opens `hammerspoon://` URL to trigger the action
5. Hammerspoon receives URL and executes the corresponding action

### Core Type: Hotkey
Located in `src/types.ts`:
```typescript
interface Hotkey {
  key: string;                    // The main key (e.g., "R", "H")
  modifiers: [string, ...string[]]; // At least one modifier required
  description: string;             // What the hotkey does
  mode: string;                    // "global" or modal name
  action: string;                  // Action identifier for triggering
}
```

### Module Organization
- `src/hotkeys.tsx` - Main command entry point, orchestrates the UI and data flow
- `src/hooks/useHotkeys.ts` - React hook managing hotkey data loading, filtering, and refresh
- `src/components/HotkeyList.tsx` - List UI component with search, sections by mode, and actions
- `src/hotkeyRegistry.ts` - Loads and parses `registry.json` with path resolution (~/ support)
- `src/hotkeyFiltering.ts` - Groups hotkeys by mode, filters by search, sorts by relevance
- `src/hotkeyFormatting.ts` - Formats key combinations with symbols (⌘⌃⌥⇧, special ✦/✧ cases)
- `src/hotkeyTrigger.ts` - Creates `hammerspoon://` URLs and triggers hotkey actions
- `src/types.ts` - TypeScript type definitions for the entire extension

### Key Formatting Logic
The extension has special formatting for modifier combinations:
- All 4 modifiers (⌘⌃⌥⇧) → `✦ KEY`
- Shift+Control+Option (⌃⌥⇧) → `✧ KEY`
- Otherwise → modifiers sorted as `⌘ ⌃ ⌥ ⇧ KEY`

### URL Scheme for Triggering
Format: `hammerspoon://?action=<action>&mode=<mode>`
- `action` parameter is always required
- `mode` parameter is omitted for global hotkeys
- Hammerspoon switches to the specified mode (if needed) and executes the action

## Testing

### Test Structure
- All tests are in `src/__tests__/` directory
- Mocks for Raycast API are in `src/__tests__/__mocks__/@raycast/`
- Test fixtures (sample data) are in `src/__tests__/fixtures/`
- Jest configuration uses `jsdom` environment for React component testing

### Running Specific Tests
```bash
# Run tests for a specific file
npm test -- hotkeyFiltering.test.ts

# Run tests matching a pattern
npm test -- --testNamePattern="filters hotkeys"

# Run tests in watch mode for a specific file
npm test:watch -- hotkeyFormatting.test.ts
```

### Test Coverage
Coverage reports are generated in `coverage/` directory. The configuration excludes:
- Type definition files (`*.d.ts`)
- Test files and mocks
- Setup files

## Registry File Format

The extension expects `~/.hammerspoon/hotkeys/registry.json` to contain an array of hotkey objects:

```json
[
  {
    "key": "R",
    "modifiers": ["cmd", "alt"],
    "description": "Reload Hammerspoon",
    "mode": "global",
    "action": "reload"
  },
  {
    "key": "H",
    "modifiers": ["shift"],
    "description": "Say Hello",
    "mode": "myMode",
    "action": "sayHello"
  }
]
```

The extension performs minimal validation (only checks for array type) and trusts TypeScript for type safety.
