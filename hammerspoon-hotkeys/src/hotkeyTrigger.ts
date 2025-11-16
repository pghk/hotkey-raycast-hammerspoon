/**
 * Hammerspoon hotkey triggering functions
 */

import { Hotkey, TriggerOptions, TriggerResult } from "./types";

/**
 * Creates a Hammerspoon URL for triggering a hotkey action
 */
export function createHammerspoonUrl(action: string, mode?: string): string {
  const baseUrl = "hammerspoon://triggerHotkeyAction";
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

    return {
      success: true,
      url,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        type: "ACTION_TRIGGER_FAILED",
        message: "Failed to trigger hotkey",
        details: `Could not trigger action "${hotkey.action}" in mode "${hotkey.mode}"`,
        originalError: error as Error,
      },
    };
  }
}

/**
 * Validates that a hotkey can be triggered
 */
export function validateTriggerableHotkey(hotkey: Hotkey): boolean {
  return !!(hotkey.action && hotkey.mode && hotkey.key);
}
