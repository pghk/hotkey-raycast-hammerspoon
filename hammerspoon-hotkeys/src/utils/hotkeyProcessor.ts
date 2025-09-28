/**
 * Hotkey data processing utilities for grouping, filtering, and formatting
 */

import { Hotkey, HotkeyCollection, HotkeyFilter, FilteredHotkeys } from "../types";

/**
 * Groups hotkeys by their mode and sorts them within each mode
 */
export function groupHotkeysByMode(hotkeys: Hotkey[]): HotkeyCollection {
  if (hotkeys.length === 0) {
    return {
      byMode: {},
      all: [],
      count: 0,
    };
  }

  const byMode: Record<string, Hotkey[]> = {};

  // Group hotkeys by mode
  for (const hotkey of hotkeys) {
    if (!byMode[hotkey.mode]) {
      byMode[hotkey.mode] = [];
    }
    byMode[hotkey.mode].push(hotkey);
  }

  // Sort hotkeys within each mode
  for (const mode in byMode) {
    byMode[mode] = sortHotkeys(byMode[mode]);
  }

  return {
    byMode,
    all: [...hotkeys],
    count: hotkeys.length,
  };
}

/**
 * Sorts hotkeys alphabetically by description (case-insensitive)
 */
export function sortHotkeys(hotkeys: Hotkey[]): Hotkey[] {
  return [...hotkeys].sort((a, b) => {
    const aDesc = a.description.toLowerCase();
    const bDesc = b.description.toLowerCase();

    // Empty descriptions come first
    if (aDesc === "" && bDesc !== "") return -1;
    if (aDesc !== "" && bDesc === "") return 1;

    return aDesc.localeCompare(bDesc);
  });
}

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
 * Formats a key combination with separate key and modifiers for consistent display
 */
export function formatKeyCombo(key: string, modifiers: [string, ...string[]]): string {
  // Check if all four modifiers are present (special ✨ case)
  const normalizedModifiers = modifiers.map(normalizeModifier);
  const modifierSet = new Set(normalizedModifiers.filter((mod) => ["⌘", "⌃", "⌥", "⇧"].includes(mod)));

  if (modifierSet.size === 4) {
    return "✨";
  }

  // Format the main key
  const formattedKey = formatSingleKey(key);

  // Format modifiers - deduplicate and sort
  const uniqueModifiers = Array.from(new Set(normalizedModifiers.filter((mod) => ["⌘", "⌃", "⌥", "⇧"].includes(mod))));
  const formattedModifiers = uniqueModifiers.sort((a, b) => {
    // Sort modifiers in a consistent order: ⌘ ⌃ ⌥ ⇧
    const order = { "⌘": 0, "⌃": 1, "⌥": 2, "⇧": 3 };
    return order[a as keyof typeof order] - order[b as keyof typeof order];
  });

  // Combine modifiers and key with spaces
  return [...formattedModifiers, formattedKey].join(" ");
}

/**
 * Formats a single key for display
 */
function formatSingleKey(key: string): string {
  // Handle special key names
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

  // Return the key as-is for regular characters
  return key;
}

/**
 * Filters hotkeys based on search query, mode, and other criteria
 */
export function filterHotkeys(hotkeys: Hotkey[], filter: HotkeyFilter): FilteredHotkeys {
  let filtered = [...hotkeys];

  // Filter by mode
  if (filter.mode) {
    filtered = filtered.filter((hotkey) => hotkey.mode === filter.mode);
  }

  // Filter for global only
  if (filter.globalOnly) {
    filtered = filtered.filter((hotkey) => hotkey.mode === "global");
  }

  // Filter by search query
  if (filter.searchQuery && filter.searchQuery.trim() !== "") {
    const query = filter.searchQuery.toLowerCase().trim();

    filtered = filtered.filter((hotkey) => {
      const combo = [...hotkey.modifiers, hotkey.key].join(" ").toLowerCase();
      const formattedCombo = formatKeyCombo(hotkey.key, hotkey.modifiers).toLowerCase();
      const description = hotkey.description.toLowerCase();
      const mode = hotkey.mode.toLowerCase();
      const action = hotkey.action.toLowerCase();

      return (
        combo.includes(query) ||
        formattedCombo.includes(query) ||
        description.includes(query) ||
        mode.includes(query) ||
        action.includes(query)
      );
    });

    // Sort by relevance: exact matches first, then partial matches
    filtered = filtered.sort((a, b) => {
      const aDesc = a.description.toLowerCase();
      const bDesc = b.description.toLowerCase();
      const aCombo = [...a.modifiers, a.key].join(" ").toLowerCase();
      const bCombo = [...b.modifiers, b.key].join(" ").toLowerCase();
      const aFormattedCombo = formatKeyCombo(a.key, a.modifiers).toLowerCase();
      const bFormattedCombo = formatKeyCombo(b.key, b.modifiers).toLowerCase();

      // Exact description match gets highest priority
      const aExactDesc = aDesc === query;
      const bExactDesc = bDesc === query;
      if (aExactDesc && !bExactDesc) return -1;
      if (!aExactDesc && bExactDesc) return 1;

      // Exact combo match gets second priority
      const aExactCombo = aCombo === query || aFormattedCombo === query;
      const bExactCombo = bCombo === query || bFormattedCombo === query;
      if (aExactCombo && !bExactCombo) return -1;
      if (!aExactCombo && bExactCombo) return 1;

      // Description starts with query gets third priority
      const aStartsDesc = aDesc.startsWith(query);
      const bStartsDesc = bDesc.startsWith(query);
      if (aStartsDesc && !bStartsDesc) return -1;
      if (!aStartsDesc && bStartsDesc) return 1;

      // Combo starts with query gets fourth priority
      const aStartsCombo = aCombo.startsWith(query) || aFormattedCombo.startsWith(query);
      const bStartsCombo = bCombo.startsWith(query) || bFormattedCombo.startsWith(query);
      if (aStartsCombo && !bStartsCombo) return -1;
      if (!aStartsCombo && bStartsCombo) return 1;

      // Fall back to alphabetical sorting
      return aDesc.localeCompare(bDesc);
    });
  }

  return {
    hotkeys: filtered,
    count: filtered.length,
    appliedFilter: filter,
  };
}
