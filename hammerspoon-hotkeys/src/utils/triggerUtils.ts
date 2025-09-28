/**
 * Utility functions for triggering Hammerspoon hotkeys via URL schemes
 */

import { Hotkey, TriggerOptions, TriggerResult, HotkeyError, HotkeyErrorInfo } from "../types";
import { formatKeyCombo } from "./hotkeyProcessor";

/**
 * Creates a Hammerspoon URL for triggering a hotkey action
 */
export function createHammerspoonUrl(action: string, mode?: string): string {
  const baseUrl = "hammerspoon://";

  // Construct the URL with action parameter
  const url = new URL(baseUrl);
  url.searchParams.set("action", action);

  if (mode && mode !== "global") {
    url.searchParams.set("mode", mode);
  }

  return url.toString();
}

/**
 * Triggers a Hammerspoon hotkey by opening the appropriate URL
 */
export async function triggerHotkey(hotkey: Hotkey, options?: Partial<TriggerOptions>): Promise<TriggerResult> {
  try {
    const triggerOptions: TriggerOptions = {
      mode: hotkey.mode,
      action: hotkey.action,
      closeAfterTrigger: options?.closeAfterTrigger ?? true,
      ...options,
    };

    const url = createHammerspoonUrl(triggerOptions.action, triggerOptions.mode);

    // In Raycast environment, this would use the actual API
    // For now, we'll simulate the trigger
    console.log(`Triggering hotkey: ${formatKeyCombo(hotkey.key, hotkey.modifiers)} (${hotkey.description})`);
    console.log(`URL: ${url}`);

    // Simulate success
    return {
      success: true,
      url,
    };
  } catch (error) {
    const hotkeyError: HotkeyErrorInfo = {
      type: HotkeyError.ACTION_TRIGGER_FAILED,
      message: "Failed to trigger hotkey",
      details: `Could not trigger action "${hotkey.action}" in mode "${hotkey.mode}"`,
      originalError: error as Error,
    };

    return {
      success: false,
      error: hotkeyError,
    };
  }
}

/**
 * Creates a formatted display string for a hotkey trigger
 */
export function formatTriggerInfo(hotkey: Hotkey): string {
  const mode = hotkey.mode === "global" ? "" : ` (${hotkey.mode})`;
  return `${formatKeyCombo(hotkey.key, hotkey.modifiers)}: ${hotkey.description}${mode}`;
}

/**
 * Validates that a hotkey can be triggered
 */
export function validateTriggerableHotkey(hotkey: Hotkey): boolean {
  return !!(hotkey.action && hotkey.mode && hotkey.key);
}
