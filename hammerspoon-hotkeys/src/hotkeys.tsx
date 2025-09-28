/**
 * Main command entry point for Hammerspoon Hotkeys Raycast extension
 */

import React from "react";
import { showToast, Toast, open } from "@raycast/api";
import { HotkeyList } from "./components/HotkeyList";
import { useHotkeys } from "./hooks/useHotkeys";
import { triggerHotkey } from "./hotkeyTrigger";
import { formatKeyCombo } from "./hotkeyFormatting";
import { Hotkey } from "./types";

export default function Command() {
  const { filteredHotkeys, isLoading, error, setSearchQuery, refresh } = useHotkeys();

  const handleTriggerHotkey = async (hotkey: Hotkey) => {
    try {
      const result = await triggerHotkey(hotkey);

      if (result.success && result.url) {
        // Open the Hammerspoon URL to trigger the hotkey
        await open(result.url);

        // Show success toast
        await showToast({
          style: Toast.Style.Success,
          title: "Hotkey Triggered",
          message: `${formatKeyCombo(hotkey.key, hotkey.modifiers)}: ${hotkey.description}`,
        });
      } else {
        throw result.error || new Error("Unknown trigger error");
      }
    } catch (err) {
      const error = err as Error;
      const message = error.message;

      await showToast({
        style: Toast.Style.Failure,
        title: "Failed to Trigger Hotkey",
        message: message,
      });
    }
  };

  const handleRefresh = async () => {
    refresh();
    await showToast({
      style: Toast.Style.Success,
      title: "Refreshed",
      message: "Hotkey registry reloaded",
    });
  };

  // Format error message for display
  const getErrorMessage = (error: Error | null): string | null => {
    return error?.message || null;
  };

  return (
    <HotkeyList
      hotkeys={filteredHotkeys.hotkeys}
      isLoading={isLoading}
      error={getErrorMessage(error)}
      onTriggerHotkey={handleTriggerHotkey}
      onRefresh={handleRefresh}
      onSearchChange={setSearchQuery}
    />
  );
}
