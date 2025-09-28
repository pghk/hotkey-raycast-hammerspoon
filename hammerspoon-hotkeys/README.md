# Raycast + Hammerspoon Hotkey Cheat Sheet
A Raycast extension that displays a cheat sheet of all Hammerspoon hotkeys (global + modal), shows the active mode, and lets you trigger actions directly from Raycast.

## Goals
Provide a Raycast extension that:
- Displays all hotkeys defined by Hammerspoon in a searchable **cheat sheet**.
- Distinguishes between different hotkey **modes**.
- Highlights the **currently active mode**.
- Allows **triggering actions directly** (via urlevent).

---

## Data Specification

### JSON File
Location: `~/.hammerspoon/hotkeys/registry.json`

Schema:
```json
[
  {
    "combo": "⌘⌥R",
    "description": "Reload Hammerspoon",
    "mode": "global",
    "action": "reload"
  },
  {
    "combo": "H",
    "description": "Say Hello",
    "mode": "myMode",
    "action": "sayHello"
  }
]
```

- **combo**: Human-readable shortcut (symbols preferred).
- **description**: What the hotkey does.
- **mode**: Either `"global"` or a modal name.
- **action**: Action identifier (used for triggering).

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
