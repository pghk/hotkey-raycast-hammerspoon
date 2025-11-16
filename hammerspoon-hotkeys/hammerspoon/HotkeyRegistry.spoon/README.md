# HotkeyRegistry.spoon

Define hotkeys in JSON and trigger actions via URL scheme.

Provides a parsed list of hotkey definitions with resolved modifiers (e.g., "MEH" → ["shift", "ctrl", "alt"]) and action references.

## Installation

Copy `HotkeyRegistry.spoon` to `~/.hammerspoon/Spoons/`

## Quick Start

```lua
local registry = hs.loadSpoon("HotkeyRegistry")

registry:registerActions("window", require("services.window"))
registry:registerActions("tiling", require("services.tiling"))

registry:setRegistryPath(hs.configdir .. "/hotkeys/registry.json")
registry:enableUrlHandler()

registry.onRegistryLoaded = function()
    local hotkeys = registry:parseHotkeys(true)
    -- Bind your hotkeys here
end

registry:loadRegistry()
registry:startWatching()
```

## API

### Setup

#### `registry:setRegistryPath(path)`
Sets the path to the registry JSON file.

**Returns:** self (chainable)

#### `registry:registerActions(namespace, module)`
Registers action handlers for a namespace.

**Example:**
```lua
registry:registerActions("window", windowModule)
-- Now "window.center" resolves to windowModule.center()
```

**Returns:** self (chainable)

### Loading

#### `registry:loadRegistry()`
Loads the registry from the JSON file.

**Returns:** `true` if successful, `false` otherwise

#### `registry:parseHotkeys(filterReserved)`
Parses registry into a flat list of hotkey definitions.

**Parameters:**
- `filterReserved` (boolean, default: `true`) - Exclude reserved keys

**Returns:** Array of hotkey definitions:
```lua
{
    key = "h",
    modifiers = {"shift", "ctrl", "alt"},
    description = "Focus west",
    mode = "global",
    action = "tiling.actions.focusWest"
}
```

#### `registry:getRegistry()`
Returns the raw loaded registry table, or `nil`.

#### `registry:getModifierGroups()`
Returns the modifier groups table, or `nil`.

### Actions

#### `registry:resolveAction(actionString)`
Resolves an action string to a function by traversing registered namespaces.

**Parameters:**
- `actionString` - Dot-separated path (e.g., `"window.center"`)

**Returns:** Function or `nil`

#### `registry:triggerAction(actionString)`
Triggers an action by its identifier.

**Returns:** `true` if executed, `false` otherwise

### URL Handler

#### `registry:enableUrlHandler(scheme)`
Enables URL scheme handler for triggering actions.

**Parameters:**
- `scheme` (optional, default: `"trigger"`)

**Example:**
```
hammerspoon://trigger?action=window.center
```

**Returns:** self (chainable)

#### `registry:disableUrlHandler()`
Disables URL scheme handler.

**Returns:** self (chainable)

### File Watching

#### `registry:startWatching()`
Starts watching registry file for changes and auto-reloads.

**Returns:** self (chainable)

#### `registry:stopWatching()`
Stops watching registry file.

**Returns:** self (chainable)

### Callbacks

#### `registry.onRegistryLoaded`
Called when registry is loaded or reloaded.

**Signature:** `function(registry, modifierGroups)`

#### `registry.onRegistryError`
Called when loading fails.

**Signature:** `function(errorMessage)`

### Utilities

#### `registry:resolveModifiers(modString)`
Resolves a modifier group name or string to an array.

**Parameters:**
- `modString` - Group name (e.g., `"MEH"`) or string (e.g., `"shift+ctrl+alt"`)

**Returns:** Array of modifier keys

## Registry Format

```json
{
  "modifiers": {
    "MEH": {
      "keys": ["shift", "ctrl", "alt"],
      "symbols": "⇧⌃⌥",
      "aliases": ["✧", "meh"]
    },
    "HYPER": {
      "keys": ["shift", "ctrl", "alt", "cmd"],
      "symbols": "⇧⌃⌥⌘",
      "aliases": ["✦", "hyper"]
    }
  },
  "modes": {
    "global": {
      "MEH": {
        "r": {
          "reserved": true,
          "description": "Raycast",
          "app": "Raycast"
        },
        "h": {
          "description": "Focus west",
          "action": "tiling.actions.focusWest"
        }
      }
    }
  }
}
```

## Complete Example

```lua
local modal = require("hotkeys.modal")
local tiling = require("services.window.tiling")
local window = require("services.window.grid")

local registry = hs.loadSpoon("HotkeyRegistry")

registry:registerActions("modal", modal)
registry:registerActions("window", window)
registry:registerActions("tiling", tiling)

registry:setRegistryPath(hs.configdir .. "/hotkeys/registry.json")
registry:enableUrlHandler()

local function bindFromRegistry()
    local hotkeys = registry:parseHotkeys(true)
    
    for _, hk in ipairs(hotkeys) do
        if not hk.action then
            goto continue
        end
        
        local action = registry:resolveAction(hk.action)
        if not action then
            goto continue
        end
        
        if hk.mode == "global" then
            hs.hotkey.bind(hk.modifiers, hk.key, action)
        else
            local mode = modal.modes[hk.mode]
            if mode then
                mode:bind(hk.modifiers, hk.key, action)
            end
        end
        
        ::continue::
    end
end

registry.onRegistryLoaded = bindFromRegistry

registry:loadRegistry()
registry:startWatching()
```

## Use Cases

### URL Triggering
Trigger actions from external tools:
- Raycast extensions
- Alfred workflows
- AppleScripts
- Web automation
- Shell scripts

```bash
open "hammerspoon://trigger?action=window.center"
```

### Shared Configuration
Use the same JSON registry across multiple tools (Hammerspoon + Raycast extension).

### Reserved Keys
Document unavailable hotkeys to avoid conflicts:

```json
{
  "MEH": {
    "r": {
      "reserved": true,
      "description": "Raycast",
      "app": "Raycast"
    }
  }
}
```
