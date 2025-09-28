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
}

/**
 * Represents the possible states of a hotkey mode
 */
export type HotkeyMode = "global" | string;

/**
 * Represents the current active mode state
 */
export interface ModeState {
  /** The currently active mode */
  activeMode: HotkeyMode;
  /** Whether the mode detection is still loading */
  isLoading: boolean;
  /** Any error that occurred during mode detection */
  error?: string;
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
 * Configuration for the hotkey registry file
 */
export interface HotkeyRegistryConfig {
  /** Path to the registry file */
  filePath: string;
  /** Whether to watch for file changes */
  watchForChanges?: boolean;
  /** Timeout for file operations in milliseconds */
  timeout?: number;
}

/**
 * Error types that can occur during hotkey operations
 */
export enum HotkeyError {
  FILE_NOT_FOUND = "FILE_NOT_FOUND",
  INVALID_JSON = "INVALID_JSON",
  INVALID_SCHEMA = "INVALID_SCHEMA",
  MODE_DETECTION_FAILED = "MODE_DETECTION_FAILED",
  ACTION_TRIGGER_FAILED = "ACTION_TRIGGER_FAILED",
}

/**
 * Structured error information
 */
export interface HotkeyErrorInfo {
  /** The type of error */
  type: HotkeyError;
  /** Human-readable error message */
  message: string;
  /** Additional context or details */
  details?: string;
  /** The original error if applicable */
  originalError?: Error;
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
  error?: HotkeyErrorInfo;
  /** The URL that was opened */
  url?: string;
}
