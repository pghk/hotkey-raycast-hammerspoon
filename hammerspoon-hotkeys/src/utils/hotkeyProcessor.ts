/**
 * Hotkey data processing utilities for grouping, filtering, and formatting
 */

import { Hotkey, HotkeyCollection, HotkeyFilter, FilteredHotkeys } from '../types';

/**
 * Groups hotkeys by their mode and sorts them within each mode
 */
export function groupHotkeysByMode(hotkeys: Hotkey[]): HotkeyCollection {
  if (hotkeys.length === 0) {
    return {
      byMode: {},
      all: [],
      count: 0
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
    count: hotkeys.length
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
    if (aDesc === '' && bDesc !== '') return -1;
    if (aDesc !== '' && bDesc === '') return 1;

    return aDesc.localeCompare(bDesc);
  });
}

/**
 * Formats a key combination for consistent display
 */
export function formatKeyCombo(combo: string): string {
  if (!combo || combo.trim() === '') {
    return combo;
  }

  let formatted = combo;

  // Replace modifier abbreviations with symbols
  const modifierMap: Record<string, string> = {
    'cmd': '⌘',
    'alt': '⌥',
    'opt': '⌥',
    'ctrl': '⌃',
    'shift': '⇧'
  };

  // Replace modifiers (case-insensitive)
  for (const [abbrev, symbol] of Object.entries(modifierMap)) {
    const regex = new RegExp(`\\b${abbrev}\\+`, 'gi');
    formatted = formatted.replace(regex, symbol);
  }

  // Replace special key names
  const specialKeys: Record<string, string> = {
    'return': 'Return',
    'space': 'Space',
    'escape': 'Esc',
    'tab': 'Tab',
    'delete': 'Delete',
    'backspace': 'Backspace',
    'up': '↑',
    'down': '↓',
    'left': '←',
    'right': '→'
  };

  for (const [key, display] of Object.entries(specialKeys)) {
    const regex = new RegExp(`\\b${key}\\b`, 'gi');
    formatted = formatted.replace(regex, display);
  }

  // Format function keys (f1 -> F1, f12 -> F12)
  formatted = formatted.replace(/\bf(\d+)\b/gi, 'F$1');

  return formatted;
}

/**
 * Filters hotkeys based on search query, mode, and other criteria
 */
export function filterHotkeys(hotkeys: Hotkey[], filter: HotkeyFilter): FilteredHotkeys {
  let filtered = [...hotkeys];

  // Filter by mode
  if (filter.mode) {
    filtered = filtered.filter(hotkey => hotkey.mode === filter.mode);
  }

  // Filter for global only
  if (filter.globalOnly) {
    filtered = filtered.filter(hotkey => hotkey.mode === 'global');
  }

  // Filter by search query
  if (filter.searchQuery && filter.searchQuery.trim() !== '') {
    const query = filter.searchQuery.toLowerCase().trim();

    filtered = filtered.filter(hotkey => {
      const combo = hotkey.combo.toLowerCase();
      const description = hotkey.description.toLowerCase();
      const mode = hotkey.mode.toLowerCase();
      const action = hotkey.action.toLowerCase();

      return combo.includes(query) ||
             description.includes(query) ||
             mode.includes(query) ||
             action.includes(query);
    });

    // Sort by relevance: exact matches first, then partial matches
    filtered = filtered.sort((a, b) => {
      const aDesc = a.description.toLowerCase();
      const bDesc = b.description.toLowerCase();
      const aCombo = a.combo.toLowerCase();
      const bCombo = b.combo.toLowerCase();

      // Exact description match gets highest priority
      const aExactDesc = aDesc === query;
      const bExactDesc = bDesc === query;
      if (aExactDesc && !bExactDesc) return -1;
      if (!aExactDesc && bExactDesc) return 1;

      // Exact combo match gets second priority
      const aExactCombo = aCombo === query;
      const bExactCombo = bCombo === query;
      if (aExactCombo && !bExactCombo) return -1;
      if (!aExactCombo && bExactCombo) return 1;

      // Description starts with query gets third priority
      const aStartsDesc = aDesc.startsWith(query);
      const bStartsDesc = bDesc.startsWith(query);
      if (aStartsDesc && !bStartsDesc) return -1;
      if (!aStartsDesc && bStartsDesc) return 1;

      // Combo starts with query gets fourth priority
      const aStartsCombo = aCombo.startsWith(query);
      const bStartsCombo = bCombo.startsWith(query);
      if (aStartsCombo && !bStartsCombo) return -1;
      if (!aStartsCombo && bStartsCombo) return 1;

      // Fall back to alphabetical sorting
      return aDesc.localeCompare(bDesc);
    });
  }

  return {
    hotkeys: filtered,
    count: filtered.length,
    appliedFilter: filter
  };
}
