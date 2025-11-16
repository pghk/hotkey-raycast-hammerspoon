/**
 * Core type definitions for Hammerspoon Hotkeys extension
 */

/**
 * Represents a single hotkey as defined in the registry.json file
 */
export interface Hotkey {
  /** The main key being pressed (e.g., "R", "H", "F1") */
  key: string;
  /** Array of modifier keys - at least one modifier is required (e.g., ["cmd", "alt"], ["shift"]) */
  modifiers: [string, ...string[]];
  /** Description of what the hotkey does */
  description: string;
  /** Mode identifier - either "global" or a modal name */
  mode: string;
  /** Action identifier used for triggering the hotkey */
  action: string;
  /** Optional array of keywords for improved search filtering */
  keywords?: string[];
}

/**
 * Collection of hotkeys grouped by mode
 */
export interface HotkeyCollection {
  /** Hotkeys grouped by their mode */
  byMode: Record<string, Hotkey[]>;
  /** All hotkeys in a flat array */
  all: Hotkey[];
  /** Total count of hotkeys */
  count: number;
}

/**
 * Filter options for hotkey searching and display
 */
export interface HotkeyFilter {
  /** Search query to filter by combo or description */
  searchQuery?: string;
  /** Specific mode to filter by */
  mode?: string;
  /** Whether to show only global hotkeys */
  globalOnly?: boolean;
}

/**
 * Result of filtering hotkeys
 */
export interface FilteredHotkeys {
  /** The filtered hotkeys */
  hotkeys: Hotkey[];
  /** Total count after filtering */
  count: number;
  /** The filter that was applied */
  appliedFilter: HotkeyFilter;
}

/**
 * Options for triggering a hotkey action
 */
export interface TriggerOptions {
  /** The mode to switch to (if different from current) */
  mode: string;
  /** The action to trigger */
  action: string;
  /** Whether to close Raycast after triggering */
  closeAfterTrigger?: boolean;
}

/**
 * Result of a trigger operation
 */
export interface TriggerResult {
  /** Whether the trigger was successful */
  success: boolean;
  /** Error information if the trigger failed */
  error?: {
    type: string;
    message: string;
    details?: string;
    originalError?: Error;
  };
  /** The URL that was opened */
  url?: string;
}
