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
 * Formats a key combination for consistent display
 */
export function formatKeyCombo(key: string, modifiers: [string, ...string[]]): string {
  // Check if all four modifiers are present (special ✦ case)
  const normalizedModifiers = modifiers.map(normalizeModifier);
  const modifierSet = new Set(normalizedModifiers.filter((mod) => ["⌘", "⌃", "⌥", "⇧"].includes(mod)));

  const formattedKey = formatSingleKey(key);

  // Check for shift, control, and option combination (✧ case)
  if (modifierSet.has("⇧") && modifierSet.has("⌃") && modifierSet.has("⌥")) {
    // If all four modifiers are present, use ✦ with key
    if (modifierSet.size === 4) {
      return `✦ ${formattedKey}`;
    }
    // If only shift, control, and option are present, use ✧ with key
    else if (modifierSet.size === 3) {
      return `✧ ${formattedKey}`;
    }
  }

  // If all four modifiers are present but not the shift+ctrl+option combo, use ✦ with key
  if (modifierSet.size === 4) {
    return `✦ ${formattedKey}`;
  }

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
