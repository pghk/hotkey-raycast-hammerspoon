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
    return: "Return",
    space: "Space",
    escape: "Esc",
    esc: "Esc",
    tab: "Tab",
    delete: "Delete",
    backspace: "Backspace",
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

  return key;
}

/**
 * Formats a key combination for consistent display
 */
export function formatKeyCombo(key: string, modifiers: [string, ...string[]]): string {
  // Check if all four modifiers are present (special ✨ case)
  const normalizedModifiers = modifiers.map(normalizeModifier);
  const modifierSet = new Set(normalizedModifiers.filter((mod) => ["⌘", "⌃", "⌥", "⇧"].includes(mod)));

  if (modifierSet.size === 4) {
    return "✨";
  }

  const formattedKey = formatSingleKey(key);

  // Format modifiers - deduplicate and sort
  const uniqueModifiers = Array.from(new Set(normalizedModifiers.filter((mod) => ["⌘", "⌃", "⌥", "⇧"].includes(mod))));
  const formattedModifiers = uniqueModifiers.sort((a, b) => {
    const order = { "⌘": 0, "⌃": 1, "⌥": 2, "⇧": 3 };
    return order[a as keyof typeof order] - order[b as keyof typeof order];
  });

  return [...formattedModifiers, formattedKey].join(" ");
}

/**
 * Creates a formatted display string for a hotkey trigger
 */
export function formatTriggerInfo(hotkey: Hotkey): string {
  const mode = hotkey.mode === "global" ? "" : ` (${hotkey.mode})`;
  return `${formatKeyCombo(hotkey.key, hotkey.modifiers)}: ${hotkey.description}${mode}`;
}
