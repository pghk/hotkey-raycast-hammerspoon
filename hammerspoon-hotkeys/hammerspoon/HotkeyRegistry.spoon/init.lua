--- === HotkeyRegistry ===
---
--- Hammerspoon Spoon for declaring modal hotkeys with JSON.
---
--- This Spoon provides:
--- - Automatic hotkey registration from JSON registry
--- - Modal hotkey support with mode switching
--- - URL scheme handler for triggering hotkeys (hammerspoon://trigger?action=<action>)
--- - File watcher for automatic registry reloading
--- - Action callbacks via user-defined function table
---
--- Download: https://github.com/pghk/HotkeyRegistry.spoon
--- @author pghk
--- @license MIT

local obj = {}
obj.__index = obj

-- Metadata
obj.name = "HotkeyRegistry"
obj.version = "1.0.0"
obj.author = "pghk"
obj.homepage = "https://github.com/pghk/HotkeyRegistry.spoon"
obj.license = "MIT"

-- Configuration
obj.registryPath = os.getenv("HOME") .. "/.hammerspoon/hotkeys/registry.json"
obj.logger = hs.logger.new("HotkeyRegistry", "info")

-- User-provided action callbacks
-- This table maps action identifiers to functions
-- Example: obj.actions = { reload = function() hs.reload() end }
obj.actions = {}

-- Internal state
obj.hotkeys = {}
obj.modes = {}
obj.currentMode = "global"
obj.urlEventHandler = nil
obj.fileWatcher = nil

--- HotkeyRegistry:init()
--- Method
--- Initializes the Spoon
---
--- Returns:
---  * The HotkeyRegistry object
function obj:init()
    self.logger.i("Initializing HotkeyRegistry")
    return self
end

--- HotkeyRegistry:start()
--- Method
--- Starts the Spoon, loads the registry, and registers the URL event handler
---
--- Returns:
---  * The HotkeyRegistry object
function obj:start()
    self.logger.i("Starting HotkeyRegistry")

    -- Load hotkeys from registry
    self:loadRegistry()

    -- Register URL event handler for hammerspoon://trigger URLs
    self.urlEventHandler = hs.urlevent.bind("trigger", function(eventName, params)
        self:handleUrlEvent(params)
    end)

    -- Watch registry file for changes
    self:watchRegistry()

    return self
end

--- HotkeyRegistry:stop()
--- Method
--- Stops the Spoon and removes the URL event handler
---
--- Returns:
---  * The HotkeyRegistry object
function obj:stop()
    self.logger.i("Stopping HotkeyRegistry")

    if self.urlEventHandler then
        hs.urlevent.unbind("trigger")
        self.urlEventHandler = nil
    end

    if self.fileWatcher then
        self.fileWatcher:stop()
        self.fileWatcher = nil
    end

    -- Unbind all hotkeys
    self:unbindAll()

    return self
end

--- HotkeyRegistry:loadRegistry()
--- Method
--- Loads and registers hotkeys from the JSON registry file
---
--- Returns:
---  * true if successful, false otherwise
function obj:loadRegistry()
    self.logger.i(string.format("Loading registry from %s", self.registryPath))

    -- Read file
    local file = io.open(self.registryPath, "r")
    if not file then
        self.logger.e(string.format("Failed to open registry file: %s", self.registryPath))
        return false
    end

    local content = file:read("*all")
    file:close()

    -- Parse JSON
    local success, registry = pcall(hs.json.decode, content)
    if not success or type(registry) ~= "table" then
        self.logger.e("Failed to parse registry JSON")
        return false
    end

    -- Unbind existing hotkeys first
    self:unbindAll()

    -- Register hotkeys from registry
    local count = 0
    for _, hotkey in ipairs(registry) do
        if self:registerHotkey(hotkey) then
            count = count + 1
        end
    end

    self.logger.i(string.format("Loaded %d hotkeys from registry", count))
    return true
end

--- HotkeyRegistry:registerHotkey(hotkeyDef)
--- Method
--- Registers a single hotkey from a registry entry
---
--- Parameters:
---  * hotkeyDef - Table containing: key, modifiers, description, mode, action
---
--- Returns:
---  * true if successful, false otherwise
function obj:registerHotkey(hotkeyDef)
    -- Validate required fields
    if not hotkeyDef.key or not hotkeyDef.modifiers or not hotkeyDef.action or not hotkeyDef.mode then
        self.logger.w("Skipping hotkey with missing required fields")
        return false
    end

    local key = hotkeyDef.key
    local modifiers = hotkeyDef.modifiers
    local action = hotkeyDef.action
    local mode = hotkeyDef.mode
    local description = hotkeyDef.description or ""

    -- Get the action callback
    local callback = self.actions[action]
    if not callback then
        self.logger.w(string.format("No callback defined for action: %s", action))
        -- Still register the hotkey metadata for triggering via URL
    end

    if mode == "global" then
        -- Register global hotkey
        local hotkey = nil
        if callback then
            hotkey = hs.hotkey.bind(modifiers, key, callback)
        end

        table.insert(self.hotkeys, {
            key = key,
            modifiers = modifiers,
            description = description,
            mode = mode,
            action = action,
            hotkey = hotkey,
            callback = callback
        })

        self.logger.d(string.format("Registered global hotkey: %s (%s)", action, key))
    else
        -- Register modal hotkey
        -- Create mode if it doesn't exist
        if not self.modes[mode] then
            self.modes[mode] = {
                name = mode,
                modal = hs.hotkey.modal.new(),
                hotkeys = {}
            }
            self.logger.d(string.format("Created mode: %s", mode))
        end

        local modal = self.modes[mode].modal
        local binding = nil
        if callback then
            binding = modal:bind(modifiers, key, callback)
        end

        table.insert(self.hotkeys, {
            key = key,
            modifiers = modifiers,
            description = description,
            mode = mode,
            action = action,
            binding = binding,
            callback = callback
        })

        self.logger.d(string.format("Registered modal hotkey in '%s': %s (%s)", mode, action, key))
    end

    return true
end

--- HotkeyRegistry:unbindAll()
--- Method
--- Unbinds all registered hotkeys and clears modes
function obj:unbindAll()
    -- Unbind all hotkeys
    for _, hk in ipairs(self.hotkeys) do
        if hk.hotkey then
            hk.hotkey:delete()
        end
        if hk.binding then
            hk.binding:delete()
        end
    end

    -- Clear modes
    for _, mode in pairs(self.modes) do
        if mode.modal then
            mode.modal:exit()
        end
    end

    self.hotkeys = {}
    self.modes = {}
    self.currentMode = "global"

    self.logger.d("Unbound all hotkeys")
end

--- HotkeyRegistry:setMode(modeName)
--- Method
--- Switches to a different hotkey mode
---
--- Parameters:
---  * modeName - The name of the mode to switch to (or "global" for global mode)
---
--- Returns:
---  * true if successful, false otherwise
function obj:setMode(modeName)
    -- Exit current mode
    if self.currentMode ~= "global" and self.modes[self.currentMode] then
        self.modes[self.currentMode].modal:exit()
        self.logger.d(string.format("Exited mode: %s", self.currentMode))
    end

    -- Enter new mode
    if modeName == "global" then
        self.currentMode = "global"
        self.logger.i("Switched to global mode")
        return true
    elseif self.modes[modeName] then
        self.modes[modeName].modal:enter()
        self.currentMode = modeName
        self.logger.i(string.format("Switched to mode: %s", modeName))
        return true
    else
        self.logger.e(string.format("Mode not found: %s", modeName))
        return false
    end
end

--- HotkeyRegistry:getCurrentMode()
--- Method
--- Gets the currently active mode
---
--- Returns:
---  * String containing the current mode name
function obj:getCurrentMode()
    return self.currentMode
end

--- HotkeyRegistry:triggerAction(action, mode)
--- Method
--- Triggers a hotkey action by its identifier
---
--- Parameters:
---  * action - The action identifier to trigger
---  * mode - Optional mode name (if nil, searches current mode and global)
---
--- Returns:
---  * true if action was found and triggered, false otherwise
function obj:triggerAction(action, mode)
    -- Search for the action in registered hotkeys
    for _, hk in ipairs(self.hotkeys) do
        if hk.action == action then
            -- If mode specified, must match
            if mode and hk.mode ~= mode then
                goto continue
            end

            -- If no mode specified, prefer current mode, then global
            if not mode and hk.mode ~= self.currentMode and hk.mode ~= "global" then
                goto continue
            end

            -- Switch mode if needed
            if hk.mode ~= "global" and hk.mode ~= self.currentMode then
                self:setMode(hk.mode)
            end

            -- Execute the action
            if hk.callback then
                self.logger.i(string.format("Triggering action: %s (mode: %s)", action, hk.mode))
                hk.callback()
                return true
            else
                self.logger.w(string.format("Action has no callback: %s", action))
                return false
            end
        end

        ::continue::
    end

    self.logger.e(string.format("Action not found: %s (mode: %s)", action, mode or "any"))
    return false
end

--- HotkeyRegistry:handleUrlEvent(params)
--- Method
--- Handles hammerspoon://trigger URL events
---
--- Parameters:
---  * params - Table containing URL parameters (action and optionally mode)
function obj:handleUrlEvent(params)
    local action = params.action
    local mode = params.mode

    if not action then
        self.logger.e("URL event missing 'action' parameter")
        return
    end

    self.logger.d(string.format("Handling URL event: action=%s, mode=%s", action, mode or "nil"))

    -- If mode is specified, switch to it first
    if mode and mode ~= "global" then
        if not self:setMode(mode) then
            self.logger.e(string.format("Failed to switch to mode: %s", mode))
            return
        end
    end

    -- Trigger the action
    self:triggerAction(action, mode)
end

--- HotkeyRegistry:watchRegistry()
--- Method
--- Sets up file watcher to reload registry when it changes
---
--- Returns:
---  * The HotkeyRegistry object
function obj:watchRegistry()
    local registryDir = self.registryPath:match("(.*/)")

    self.fileWatcher = hs.pathwatcher.new(registryDir, function(files)
        for _, file in ipairs(files) do
            if file == self.registryPath then
                self.logger.i("Registry file changed, reloading...")
                self:loadRegistry()
                break
            end
        end
    end):start()

    self.logger.d("Started watching registry file")
    return self
end

--- HotkeyRegistry:reload()
--- Method
--- Reloads the registry without restarting Hammerspoon
---
--- Returns:
---  * The HotkeyRegistry object
function obj:reload()
    self.logger.i("Reloading registry")
    self:loadRegistry()
    return self
end

return obj
