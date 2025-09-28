/**
 * Main command entry point for Hammerspoon Hotkeys Raycast extension
 */

import React from "react";
import { showToast, Toast, open } from "@raycast/api";
import { HotkeyList } from "./components/HotkeyList";
import { useHotkeys } from "./hooks/useHotkeys";
import { triggerHotkey } from "./utils/triggerUtils";
import { formatKeyCombo } from "./utils/hotkeyProcessor";
import { Hotkey, HotkeyErrorInfo } from "./types";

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
      const error = err as HotkeyErrorInfo | Error;
      const message = "message" in error ? error.message : (error as Error).message;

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
  const getErrorMessage = (error: HotkeyErrorInfo | Error | null): string | null => {
    if (!error) return null;

    if ("type" in error) {
      // HotkeyErrorInfo
      return error.details ? `${error.message}\n${error.details}` : error.message;
    } else {
      // Regular Error
      return error.message;
    }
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
