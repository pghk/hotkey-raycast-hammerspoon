# HotkeyRegistry.spoon

A Hammerspoon Spoon for declaring modal hotkeys with JSON.

## Features

- **JSON-based configuration** - Define all hotkeys in `~/.hammerspoon/hotkeys/registry.json`
- **Automatic reloading** - File watcher automatically reloads when registry changes
- **Modal hotkey support** - Automatically creates and manages modal hotkey modes
- **URL scheme handling** - Trigger hotkeys via `hammerspoon://trigger?action=<action>` URLs
- **Mode switching** - Seamlessly switch between hotkey modes
- **Flexible callbacks** - Map actions to functions in your Hammerspoon config

## Installation

### Manual Installation

1. Copy the Spoon to your Hammerspoon directory:
   ```bash
   mkdir -p ~/.hammerspoon/Spoons
   cp -r HotkeyRegistry.spoon ~/.hammerspoon/Spoons/
   ```

2. Create the registry file (see [Registry File Format](#registry-file-format) below)

3. Configure your `~/.hammerspoon/init.lua` (see [Usage](#usage) below)

## Usage

### Basic Setup

In your `~/.hammerspoon/init.lua`:

```lua
-- Load the Spoon
local registry = hs.loadSpoon("HotkeyRegistry")

-- Define action callbacks
registry.actions = {
    reload = function()
        hs.reload()
    end,
    
    showConsole = function()
        hs.console.hswindow():focus()
    end,
    
    lockScreen = function()
        hs.caffeinate.lockScreen()
    end,
}

-- Start the Spoon
registry:start()
```

### Modal Hotkeys

Modal hotkeys are automatically created when the Spoon loads the registry. Just define callbacks for your modal actions:

```lua
registry.actions = {
    -- Global hotkey to enter window mode
    enterWindowMode = function()
        registry:setMode("windowMode")
        hs.alert.show("Window Mode")
    end,
    
    -- Window mode hotkeys
    moveWindowLeft = function()
        local win = hs.window.focusedWindow()
        local frame = win:frame()
        frame.x = frame.x - 50
        win:setFrame(frame)
    end,
    
    moveWindowRight = function()
        local win = hs.window.focusedWindow()
        local frame = win:frame()
        frame.x = frame.x + 50
        win:setFrame(frame)
    end,
    
    exitWindowMode = function()
        registry:setMode("global")
    end,
}
```

### Complete Example

```lua
local registry = hs.loadSpoon("HotkeyRegistry")

-- Define all action callbacks
registry.actions = {
    -- Global actions
    reload = function() hs.reload() end,
    showConsole = function() hs.console.hswindow():focus() end,
    
    -- Enter modes
    enterWindowMode = function()
        registry:setMode("windowMode")
        hs.alert.show("Window Mode")
    end,
    
    -- Window mode actions
    moveWindowLeft = function()
        local win = hs.window.focusedWindow()
        local frame = win:frame()
        frame.x = frame.x - 50
        win:setFrame(frame)
    end,
    
    maximize = function()
        hs.window.focusedWindow():maximize()
    end,
    
    exitWindowMode = function()
        registry:setMode("global")
    end,
}

-- Start the Spoon
registry:start()
```

## Registry File Format

The registry file is located at `~/.hammerspoon/hotkeys/registry.json` by default.

### Schema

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

### Required Fields

- `key` - The key to bind (e.g., "H", "R", "escape")
- `modifiers` - Array of modifiers: "cmd", "alt", "ctrl", "shift"
- `description` - Human-readable description
- `mode` - Mode name (use "global" for global hotkeys)
- `action` - Action identifier (maps to callback in `obj.actions`)

### The Action Field

The `action` field is a function identifier that you must implement in your `init.lua`. Given this JSON:

```json
{
  "modifiers": ["cmd", "alt"],
  "key": "H",
  "description": "Say Hello",
  "mode": "myMode",
  "action": "sayHello"
}
```

When Hammerspoon detects a ⌘⌥H keypress (or receives `hammerspoon://trigger?action=sayHello`), it will call the `sayHello` function if available:

```lua
registry.actions = {
    sayHello = function()
        hs.alert.show("Hello!")
    end
}
```

### Optional Fields

You can add any additional fields for your own use. The Spoon will ignore fields it doesn't recognize:

```json
{
  "key": "R",
  "modifiers": ["cmd", "alt"],
  "description": "Reload",
  "mode": "global",
  "action": "reload",
  "customMetadata": {
    "icon": "🔄",
    "category": "System"
  }
}
```

## API Reference

### Configuration Properties

#### `obj.registryPath`
Path to the registry JSON file. Default: `~/.hammerspoon/hotkeys/registry.json`

```lua
registry.registryPath = os.getenv("HOME") .. "/.config/hammerspoon/hotkeys.json"
```

#### `obj.actions`
Table mapping action identifiers to callback functions.

```lua
registry.actions = {
    reload = function() hs.reload() end,
    showConsole = function() hs.console.hswindow():focus() end,
}
```

### Methods

#### `HotkeyRegistry:start()`
Starts the Spoon, loads the registry, and registers the URL event handler.

**Returns:** The HotkeyRegistry object

#### `HotkeyRegistry:stop()`
Stops the Spoon, unbinds all hotkeys, and removes the URL event handler.

**Returns:** The HotkeyRegistry object

#### `HotkeyRegistry:loadRegistry()`
Loads (or reloads) the registry file and registers all hotkeys.

**Returns:** `true` if successful, `false` otherwise

#### `HotkeyRegistry:setMode(modeName)`
Switches to a different hotkey mode.

**Parameters:**
- `modeName` - Name of the mode (or `"global"`)

**Returns:** `true` if successful, `false` otherwise

#### `HotkeyRegistry:getCurrentMode()`
Gets the currently active mode.

**Returns:** String containing the current mode name

#### `HotkeyRegistry:triggerAction(action, mode)`
Triggers a hotkey action by its identifier.

**Parameters:**
- `action` - Action identifier to trigger
- `mode` - (Optional) Mode name

**Returns:** `true` if triggered successfully, `false` otherwise

#### `HotkeyRegistry:reload()`
Reloads the registry without restarting Hammerspoon.

**Returns:** The HotkeyRegistry object

## URL Scheme

You can trigger actions via URLs:

- Basic: `hammerspoon://trigger?action=reload`
- With mode: `hammerspoon://trigger?action=moveWindowLeft&mode=windowMode`

The Spoon will:
1. Switch to the specified mode (if provided)
2. Execute the action's callback function

This enables external applications to trigger your Hammerspoon hotkeys programmatically.

## How It Works

1. **Registry Loading**: When started, the Spoon reads the registry JSON file
2. **Hotkey Registration**: For each entry, it creates a Hammerspoon hotkey binding
3. **Callback Mapping**: Actions are mapped to functions in `obj.actions`
4. **File Watching**: Changes to the registry trigger automatic reloading
5. **URL Handling**: `hammerspoon://trigger` URLs trigger actions by looking them up in the registry
6. **Mode Management**: Modal hotkeys are automatically organized into `hs.hotkey.modal` objects

## Troubleshooting

### Registry file not found

Create the file manually:
```bash
mkdir -p ~/.hammerspoon/hotkeys
echo '[]' > ~/.hammerspoon/hotkeys/registry.json
```

Then add your hotkey definitions.

### Hotkeys not working

1. Check the Hammerspoon console for errors
2. Verify your registry JSON is valid: `cat ~/.hammerspoon/hotkeys/registry.json | python -m json.tool`
3. Ensure action callbacks are defined in `obj.actions`
4. Check that the Spoon is started: `registry:start()`

### Actions have no callback

If you see warnings like "No callback defined for action: X", you need to add that action to your `obj.actions` table:

```lua
registry.actions = {
    myAction = function()
        -- Your code here
    end
}
```

### Registry not reloading

The file watcher monitors the directory containing the registry file. If automatic reloading isn't working, you can manually reload:

```lua
registry:reload()
```

## License

MIT

## Credits

Created by pghk
