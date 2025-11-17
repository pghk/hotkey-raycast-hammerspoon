/**
 * Hotkey display formatting functions
 */

import { Hotkey } from "./types";

/**
 * Normalizes a modifier key to its symbol representation
 */
function normalizeModifier(key: string): string {
  const normalized = key.toLowerCase();

  switch (normalized) {
    case "cmd":
    case "command":
    case "⌘":
      return "⌘";
    case "ctrl":
    case "control":
    case "⌃":
      return "⌃";
    case "alt":
    case "option":
    case "⌥":
      return "⌥";
    case "shift":
    case "⇧":
      return "⇧";
    default:
      return key;
  }
}

/**
 * Formats a single key for display
 */
function formatSingleKey(key: string): string {
  const specialKeys: Record<string, string> = {
    return: "⏎",
    space: "␣",
    escape: "⎋",
    esc: "⎋",
    tab: "⇥",
    delete: "⌦",
    backspace: "⌫",
    up: "↑",
    down: "↓",
    left: "←",
    right: "→",
  };

  const lowerKey = key.toLowerCase();
  if (specialKeys[lowerKey]) {
    return specialKeys[lowerKey];
  }

  // Format function keys (f1 -> F1, f12 -> F12)
  if (/^f\d+$/i.test(key)) {
    return key.toUpperCase();
  }

  // Return key letters in uppercase
  return key.toUpperCase();
}

/**
 * Formats a key combination for consistent display (without modifiers, just the key)
 */
export function formatKeyCombo(key: string, modifiers: [string, ...string[]]): string {
  return formatSingleKey(key);
}

/**
 * Formats just the modifiers for display
 */
export function formatModifiers(modifiers: [string, ...string[]]): string {
  const normalizedModifiers = modifiers.map(normalizeModifier);
  const modifierSet = new Set(normalizedModifiers.filter((mod) => ["⌘", "⌃", "⌥", "⇧"].includes(mod)));

  // Format modifiers - deduplicate and sort
  const uniqueModifiers = Array.from(modifierSet);
  const formattedModifiers = uniqueModifiers.sort((a, b) => {
    const order = { "⌘": 0, "⌃": 1, "⌥": 2, "⇧": 3 };
    return order[a as keyof typeof order] - order[b as keyof typeof order];
  });

  return formattedModifiers.join("");
}

/**
 * Creates a formatted display string for a hotkey trigger
 */
export function formatTriggerInfo(hotkey: Hotkey): string {
  const mode = hotkey.mode === "global" ? "" : ` (${hotkey.mode})`;
  return `${formatKeyCombo(hotkey.key, hotkey.modifiers)}: ${hotkey.description}${mode}`;
}
