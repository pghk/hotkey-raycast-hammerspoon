--- === HotkeyRegistry ===
---
--- Define hotkeys in JSON and trigger actions via URL scheme.
---
--- Provides a parsed list of hotkey definitions with resolved modifiers
--- (e.g., "MEH" → ["shift", "ctrl", "alt"]) and action references.
---
--- @author pghk
--- @license MIT

local obj = {}
obj.__index = obj

obj.name = "HotkeyRegistry"
obj.version = "1.0.0"
obj.author = "pghk"
obj.license = "MIT"

---@type string|nil
obj.registryPath = nil
---@type hs.logger
obj.logger = hs.logger.new("HotkeyRegistry", "info")

---@type fun(registry: table, modifierGroups: table|nil)|nil
obj.onRegistryLoaded = nil
---@type fun(error: string)|nil
obj.onRegistryError = nil

---@type hs.pathwatcher|nil
obj.fileWatcher = nil
---@type table|nil
obj.registry = nil
---@type table|nil
obj.modifierGroups = nil
---@type table<string, table>
obj.actions = {}
---@type function|nil
obj.urlEventHandler = nil

local function splitByDelimiter(str, delimiter)
    local parts = {}
    local pattern = string.format("[^%s]+", delimiter)
    for part in str:gmatch(pattern) do
        table.insert(parts, part)
    end
    return parts
end

local function findModifierGroup(groupNameOrAlias, modifierGroups)
    if not modifierGroups then
        return nil
    end

    if modifierGroups[groupNameOrAlias] then
        return modifierGroups[groupNameOrAlias].keys
    end

    for _, groupDef in pairs(modifierGroups) do
        if groupDef.aliases then
            for _, alias in ipairs(groupDef.aliases) do
                if alias == groupNameOrAlias then
                    return groupDef.keys
                end
            end
        end
    end

    return nil
end

function obj:init()
    self.logger.i("Initializing HotkeyRegistry")
    return self
end

function obj:setRegistryPath(path)
    self.registryPath = path
    self.logger.i(string.format("Registry path set to: %s", path))
    return self
end

function obj:registerActions(namespace, module)
    self.actions[namespace] = module
    self.logger.d(string.format("Registered actions for namespace: %s", namespace))
    return self
end

--- Resolves an action string to a function by traversing registered namespaces
--- Example: "tiling.actions.focusWest" looks up self.actions["tiling"]["actions"]["focusWest"]
---@param actionString string Dot-separated action string (e.g., "namespace.method" or "namespace.sub.method")
---@return function|nil
function obj:resolveAction(actionString)
    local function traverseNamespace(root, pathParts, fullPath)
        local current = root
        for i, key in ipairs(pathParts) do
            if type(current) ~= "table" or not current[key] then
                self.logger.w(string.format("Action not found: %s (failed at part %d: %s)", fullPath, i, key))
                return nil
            end
            current = current[key]
        end
        return current
    end

    local function ensureIsFunction(value, path)
        if type(value) == "function" then
            return value
        end
        if value then
            self.logger.w(string.format("Action path exists but is not a function: %s", path))
        end
        return nil
    end

    local pathParts = splitByDelimiter(actionString, ".")
    local resolved = traverseNamespace(self.actions, pathParts, actionString)
    return ensureIsFunction(resolved, actionString)
end

function obj:triggerAction(actionString)
    local action = self:resolveAction(actionString)

    if not action then
        self.logger.e(string.format("Cannot trigger action: %s", actionString))
        return false
    end

    self.logger.i(string.format("Triggering action: %s", actionString))
    action()
    return true
end

function obj:enableUrlHandler(scheme)
    scheme = scheme or "triggerHotkeyAction"

    if self.urlEventHandler then
        self.logger.w("URL handler already enabled")
        return self
    end

    self.urlEventHandler = hs.urlevent.bind(scheme, function(_, params)
        if not params.action then
            self.logger.e("URL event missing 'action' parameter")
            return
        end

        self.logger.d(string.format("Handling URL event: action=%s", params.action))
        self:triggerAction(params.action)
    end)

    self.logger.i(string.format("Enabled URL handler: hammerspoon://%s", scheme))
    return self
end

function obj:disableUrlHandler()
    if self.urlEventHandler then
        self.urlEventHandler = nil
        self.logger.i("Disabled URL handler")
    end
    return self
end

function obj:loadRegistry()
    local function readFile(path)
        local file = io.open(path, "r")
        if not file then
            return nil, string.format("Failed to open registry file: %s", path)
        end
        local content = file:read("*all")
        file:close()
        return content, nil
    end

    local function parseJson(content)
        local success, registry = pcall(hs.json.decode, content)
        if not success or type(registry) ~= "table" then
            return nil, "Failed to parse registry JSON"
        end
        return registry, nil
    end

    if not self.registryPath then
        local error = "Registry path not set. Call setRegistryPath() first."
        self.logger.e(error)
        if self.onRegistryError then
            self.onRegistryError(error)
        end
        return false
    end

    self.logger.i(string.format("Loading registry from %s", self.registryPath))

    local content, readError = readFile(self.registryPath)
    if not content then
        local errorMsg = readError or "Unknown error reading file"
        self.logger.e(errorMsg)
        if self.onRegistryError then
            self.onRegistryError(errorMsg)
        end
        return false
    end

    local registry, parseError = parseJson(content)
    if not registry then
        local errorMsg = parseError or "Unknown error parsing JSON"
        self.logger.e(errorMsg)
        if self.onRegistryError then
            self.onRegistryError(errorMsg)
        end
        return false
    end

    self.registry = registry
    self.modifierGroups = registry.modifiers

    self.logger.i("Registry loaded successfully")

    if self.onRegistryLoaded then
        self.onRegistryLoaded(self.registry, self.modifierGroups)
    end

    return true
end

function obj:startWatching()
    if not self.registryPath then
        self.logger.e("Cannot start watching: registry path not set")
        return self
    end

    self:stopWatching()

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

function obj:stopWatching()
    if self.fileWatcher then
        self.fileWatcher:stop()
        self.fileWatcher = nil
        self.logger.d("Stopped watching registry file")
    end
    return self
end

function obj:getRegistry()
    return self.registry
end

function obj:getModifierGroups()
    return self.modifierGroups
end

function obj:parseHotkeys(filterReserved)
    if filterReserved == nil then
        filterReserved = true
    end

    if not self.registry then
        self.logger.w("No registry loaded")
        return {}
    end

    local function isArrayFormat(registry)
        return registry[1] ~= nil
    end

    local function parseArrayFormat(registry)
        local hotkeys = {}
        for _, hotkey in ipairs(registry) do
            table.insert(hotkeys, hotkey)
        end
        return hotkeys
    end

    local function shouldSkipMode(modeName)
        return modeName == "modifiers" or modeName == "_meta"
    end

    local function shouldSkipKey(binding, filterReserved)
        return filterReserved and binding.reserved
    end

    local function resolveModifiersForKey(modString)
        return findModifierGroup(modString, self.modifierGroups)
            or splitByDelimiter(modString, "+")
    end

    local function createHotkeyDefinition(key, modifiers, binding, modeName)
        return {
            key = key,
            modifiers = modifiers,
            description = binding.description,
            mode = modeName,
            action = binding.action,
            reserved = binding.reserved,
            app = binding.app
        }
    end

    local function parseGroupedFormat(registry, filterReserved)
        local hotkeys = {}
        local modes = registry.modes or registry

        for modeName, modeBindings in pairs(modes) do
            if shouldSkipMode(modeName) then
                goto continue_mode
            end

            for modString, keys in pairs(modeBindings) do
                local modifiers = resolveModifiersForKey(modString)

                for key, binding in pairs(keys) do
                    if shouldSkipKey(binding, filterReserved) then
                        goto continue_key
                    end

                    table.insert(hotkeys, createHotkeyDefinition(key, modifiers, binding, modeName))

                    ::continue_key::
                end
            end

            ::continue_mode::
        end

        return hotkeys
    end

    if isArrayFormat(self.registry) then
        return parseArrayFormat(self.registry)
    else
        return parseGroupedFormat(self.registry, filterReserved)
    end
end

function obj:resolveModifiers(modString)
    return findModifierGroup(modString, self.modifierGroups)
        or splitByDelimiter(modString, "+")
end

return obj
