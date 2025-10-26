# Raycast + Hammerspoon Hotkey Cheat Sheet
A Raycast extension that displays a cheat sheet of all Hammerspoon hotkeys (global + modal), shows the active mode, and lets you trigger actions directly from Raycast.

## Goals
Provide a Raycast extension that:
- Displays all hotkeys defined by Hammerspoon in a searchable **cheat sheet**.
- Distinguishes between different hotkey **modes**.
- Highlights the **currently active mode**.
- Allows **triggering actions directly** (via urlevent).

## Quick Start

### 1. Create the Registry File

The registry JSON file is the single source of truth for your hotkeys. Both Hammerspoon and Raycast read from it.

Create `~/.hammerspoon/hotkeys/registry.json`:

```bash
mkdir -p ~/.hammerspoon/hotkeys
```

Add your hotkeys in JSON format (see [example-registry.json](hammerspoon/example-registry.json)):

```json
[
  {
    "key": "R",
    "modifiers": ["cmd", "alt", "ctrl"],
    "description": "Reload Hammerspoon",
    "mode": "global",
    "action": "reload"
  }
]
```

### 2. Install the Hammerspoon Spoon

```bash
cp -r hammerspoon/RaycastHotkeys.spoon ~/.hammerspoon/Spoons/
```

Configure your `~/.hammerspoon/init.lua`:

```lua
-- Load the Spoon
local raycast = hs.loadSpoon("RaycastHotkeys")

-- Define action callbacks that map to your registry actions
raycast.actions = {
    reload = function() hs.reload() end,
    -- Add more actions here...
}

-- Start the Spoon (reads registry and registers hotkeys)
raycast:start()
```

See [`hammerspoon/RaycastHotkeys.spoon/README.md`](hammerspoon/RaycastHotkeys.spoon/README.md) for full API documentation and [`hammerspoon/example-init.lua`](hammerspoon/example-init.lua) for a complete example.

### 3. Install the Raycast Extension

Install this extension from the Raycast Store or build it locally.

---

## Architecture

The registry JSON file is the **single source of truth** for hotkey definitions:

```
                    ┌─────────────────────┐
                    │  registry.json      │
                    │  (source of truth)  │
                    └─────────────────────┘
                             │
                ┌────────────┴────────────┐
                │                         │
                ▼                         ▼
    ┌──────────────────┐      ┌──────────────────┐
    │   Hammerspoon    │      │     Raycast      │
    │      Spoon       │      │    Extension     │
    │  - Reads JSON    │      │  - Reads JSON    │
    │  - Binds hotkeys │      │  - Displays UI   │
    │  - Handles URLs  │      │  - Triggers URLs │
    └──────────────────┘      └──────────────────┘
              ▲                         │
              └─────────────────────────┘
                  hammerspoon:// URL
```

### Registry File Schema

Location: `~/.hammerspoon/hotkeys/registry.json`

```json
[
  {
    "key": "R",
    "modifiers": ["cmd", "alt", "ctrl"],
    "description": "Reload Hammerspoon",
    "mode": "global",
    "action": "reload"
  },
  {
    "key": "H",
    "modifiers": ["shift"],
    "description": "Move window left",
    "mode": "windowMode",
    "action": "moveWindowLeft"
  }
]
```

**Required fields:**
- `key` - The key to bind (e.g., "H", "R", "escape")
- `modifiers` - Array of modifiers: "cmd", "alt", "ctrl", "shift"
- `description` - Human-readable description
- `mode` - Mode name (use "global" for global hotkeys)
- `action` - Action identifier (maps to callback in Hammerspoon)

**Optional fields:**
Add any extra fields for Raycast-specific metadata. The Spoon ignores unknown fields.

---

## Extension Behavior

1. **Startup**
   - Load `registry.json` synchronously → render cheat sheet immediately.

2. **Async Mode Check**
   - Runs `hs -c 'getMode()'` in the background.
   - Updates UI with a green indicator on the currently active mode.

3. **Trigger**
   - On selection, Raycast opens:
     ```
     hammerspoon://setModeAndTrigger?mode=<mode>&action=<action>
     ```
   - Hammerspoon switches (if required) and immediately invokes the action.
   - Raycast closes the extension afterward (default).
