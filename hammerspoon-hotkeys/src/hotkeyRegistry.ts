/**
 * Hammerspoon hotkey registry loading with minimal validation
 */

import { promises as fs } from "fs";
import * as path from "path";
import * as os from "os";
import { Hotkey } from "./types";

/**
 * Type for modifier group metadata
 */
interface ModifierGroup {
  keys: string[];
  symbols: string;
  aliases?: string[];
}

/**
 * Type for a hotkey binding
 */
interface HotkeyBinding {
  description: string;
  action?: string;
  reserved?: boolean;
  app?: string;
  keywords?: string[];
}

/**
 * Type for a reserved hotkey (for display purposes)
 */
export interface ReservedHotkey {
  key: string;
  modifiers: [string, ...string[]];
  description: string;
  mode: string;
  app?: string;
}

/**
 * Type for the grouped registry format
 */
interface GroupedRegistry {
  modifiers?: {
    [groupName: string]: ModifierGroup;
  };
  modes: {
    [mode: string]: {
      [modifiers: string]: {
        [key: string]: HotkeyBinding;
      };
    };
  };
}

/**
 * Resolves a file path, expanding ~ to the home directory
 */
export function resolveRegistryPath(filePath?: string): string {
  const defaultPath = "~/.hammerspoon/hotkeys/registry.json";
  const targetPath = filePath || defaultPath;

  if (targetPath.startsWith("~")) {
    return path.join(os.homedir(), targetPath.slice(1));
  }

  if (path.isAbsolute(targetPath)) {
    return targetPath;
  }

  return path.resolve(targetPath);
}

/**
 * Resolves a modifier group name to actual modifier keys array
 */
function resolveModifierGroup(
  modString: string,
  modifierGroups?: { [groupName: string]: ModifierGroup },
): string[] | null {
  if (!modifierGroups) {
    return null;
  }

  // Check if this is a defined modifier group
  if (modifierGroups[modString]) {
    return modifierGroups[modString].keys;
  }

  // Check aliases
  for (const groupName in modifierGroups) {
    const group = modifierGroups[groupName];
    if (group.aliases && group.aliases.includes(modString)) {
      return group.keys;
    }
  }

  // Not a group
  return null;
}

/**
 * Parses grouped registry format into flat Hotkey array
 */
function parseGroupedRegistry(registry: GroupedRegistry): Hotkey[] {
  const hotkeys: Hotkey[] = [];
  const modifierGroups = registry.modifiers;

  for (const mode in registry.modes) {
    const modeBindings = registry.modes[mode];

    for (const modString in modeBindings) {
      // Resolve modifier group name to actual modifiers array
      let modifiers = resolveModifierGroup(modString, modifierGroups);

      // If not a group, parse the string
      if (!modifiers) {
        modifiers = modString.split("+");
      }

      const keys = modeBindings[modString];

      for (const key in keys) {
        const binding = keys[key];

        // Skip reserved keys
        if (binding.reserved) {
          continue;
        }

        // Skip if no action
        if (!binding.action) {
          continue;
        }

        hotkeys.push({
          key,
          modifiers: modifiers as [string, ...string[]],
          description: binding.description,
          mode,
          action: binding.action,
          keywords: binding.keywords,
        });
      }
    }
  }

  return hotkeys;
}

/**
 * Parses grouped registry format to extract reserved hotkeys
 */
function parseReservedHotkeys(registry: GroupedRegistry): ReservedHotkey[] {
  const reserved: ReservedHotkey[] = [];
  const modifierGroups = registry.modifiers;

  for (const mode in registry.modes) {
    const modeBindings = registry.modes[mode];

    for (const modString in modeBindings) {
      // Resolve modifier group name to actual modifiers array
      let modifiers = resolveModifierGroup(modString, modifierGroups);

      // If not a group, parse the string
      if (!modifiers) {
        modifiers = modString.split("+");
      }

      const keys = modeBindings[modString];

      for (const key in keys) {
        const binding = keys[key];

        // Only include reserved keys
        if (binding.reserved) {
          reserved.push({
            key,
            modifiers: modifiers as [string, ...string[]],
            description: binding.description,
            mode,
            app: binding.app,
          });
        }
      }
    }
  }

  return reserved;
}

/**
 * Loads hotkeys from the registry JSON file
 * Supports both old array format and new grouped format
 */
export async function loadHotkeysFromRegistry(filePath?: string): Promise<Hotkey[]> {
  const resolvedPath = resolveRegistryPath(filePath);

  try {
    const fileContent = await fs.readFile(resolvedPath, "utf8");
    const parsedData = JSON.parse(fileContent);

    // Check if it's the new grouped format (object) or old array format
    if (Array.isArray(parsedData)) {
      // Old format - return as is
      return parsedData as Hotkey[];
    } else if (typeof parsedData === "object" && parsedData !== null) {
      // New grouped format - parse it
      return parseGroupedRegistry(parsedData as GroupedRegistry);
    } else {
      throw new Error("Registry file must contain either an array or grouped object of hotkeys");
    }
  } catch (error: unknown) {
    const err = error as NodeJS.ErrnoException;
    if (err.code === "ENOENT") {
      throw new Error(`Hotkey registry not found at ${resolvedPath}`);
    }
    if (error instanceof SyntaxError) {
      throw new Error(`Invalid JSON in hotkey registry: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Loads reserved hotkeys from the registry JSON file
 */
export async function loadReservedHotkeys(filePath?: string): Promise<ReservedHotkey[]> {
  const resolvedPath = resolveRegistryPath(filePath);

  try {
    const fileContent = await fs.readFile(resolvedPath, "utf8");
    const parsedData = JSON.parse(fileContent);

    // Only new grouped format supports reserved hotkeys
    if (typeof parsedData === "object" && parsedData !== null && !Array.isArray(parsedData)) {
      return parseReservedHotkeys(parsedData as GroupedRegistry);
    }

    return [];
  } catch (error: unknown) {
    return [];
  }
}

/**
 * Loads modifier group metadata from the registry
 */
export async function loadModifierGroups(
  filePath?: string,
): Promise<{ [groupName: string]: ModifierGroup } | undefined> {
  const resolvedPath = resolveRegistryPath(filePath);

  try {
    const fileContent = await fs.readFile(resolvedPath, "utf8");
    const parsedData = JSON.parse(fileContent);

    if (typeof parsedData === "object" && parsedData !== null && parsedData.modifiers) {
      return parsedData.modifiers;
    }

    return undefined;
  } catch (error: unknown) {
    return undefined;
  }
}
