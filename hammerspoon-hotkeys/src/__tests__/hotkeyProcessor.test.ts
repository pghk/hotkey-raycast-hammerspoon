/**
 * Behavior-driven tests for hotkey data processing
 * Focus on data transformation behaviors that users care about
 */

import { groupHotkeysByMode, filterHotkeys, formatKeyCombo, sortHotkeys } from "../utils/hotkeyProcessor";
import { Hotkey } from "../types";

describe("Hotkey Data Processing", () => {
  const sampleHotkeys: Hotkey[] = [
    { combo: "⌘⌥R", description: "Reload Hammerspoon", mode: "global", action: "reload" },
    { combo: "⌘⌥C", description: "Open Console", mode: "global", action: "console" },
    { combo: "H", description: "Left Half", mode: "windowMode", action: "leftHalf" },
    { combo: "L", description: "Right Half", mode: "windowMode", action: "rightHalf" },
    { combo: "E", description: "Expand Email", mode: "textMode", action: "expandEmail" },
  ];

  describe("When organizing hotkeys by mode", () => {
    it("should group hotkeys by their modes", () => {
      const result = groupHotkeysByMode(sampleHotkeys);

      expect(result.byMode.global).toHaveLength(2);
      expect(result.byMode.windowMode).toHaveLength(2);
      expect(result.byMode.textMode).toHaveLength(1);
      expect(result.count).toBe(5);
    });

    it("should keep all hotkeys accessible in flat array", () => {
      const result = groupHotkeysByMode(sampleHotkeys);
      expect(result.all).toEqual(sampleHotkeys);
    });

    it("should sort hotkeys within each mode alphabetically", () => {
      const unsortedHotkeys: Hotkey[] = [
        { combo: "Z", description: "Zoom Window", mode: "windowMode", action: "zoom" },
        { combo: "A", description: "Align Window", mode: "windowMode", action: "align" },
      ];

      const result = groupHotkeysByMode(unsortedHotkeys);

      expect(result.byMode.windowMode[0].description).toBe("Align Window");
      expect(result.byMode.windowMode[1].description).toBe("Zoom Window");
    });

    it("should handle empty input gracefully", () => {
      const result = groupHotkeysByMode([]);

      expect(result.byMode).toEqual({});
      expect(result.all).toEqual([]);
      expect(result.count).toBe(0);
    });
  });

  describe("When searching and filtering hotkeys", () => {
    it("should find hotkeys by description", () => {
      const result = filterHotkeys(sampleHotkeys, { searchQuery: "console" });

      expect(result.hotkeys).toHaveLength(1);
      expect(result.hotkeys[0].description).toBe("Open Console");
    });

    it("should find hotkeys by key combination", () => {
      const result = filterHotkeys(sampleHotkeys, { searchQuery: "⌘⌥" });

      expect(result.hotkeys).toHaveLength(2);
      expect(result.hotkeys.every((h) => h.combo.includes("⌘⌥"))).toBe(true);
    });

    it("should filter by specific mode", () => {
      const result = filterHotkeys(sampleHotkeys, { mode: "windowMode" });

      expect(result.hotkeys).toHaveLength(2);
      expect(result.hotkeys.every((h) => h.mode === "windowMode")).toBe(true);
    });

    it("should show only global hotkeys when requested", () => {
      const result = filterHotkeys(sampleHotkeys, { globalOnly: true });

      expect(result.hotkeys).toHaveLength(2);
      expect(result.hotkeys.every((h) => h.mode === "global")).toBe(true);
    });

    it("should be case insensitive when searching", () => {
      const result = filterHotkeys(sampleHotkeys, { searchQuery: "RELOAD" });

      expect(result.hotkeys).toHaveLength(1);
      expect(result.hotkeys[0].description).toBe("Reload Hammerspoon");
    });

    it("should return all hotkeys when no filter applied", () => {
      const result = filterHotkeys(sampleHotkeys, {});

      expect(result.hotkeys).toHaveLength(sampleHotkeys.length);
    });
  });

  describe("When formatting key combinations", () => {
    it("should standardize modifier key representations", () => {
      expect(formatKeyCombo("cmd+alt+R")).toBe("⌘⌥R");
      expect(formatKeyCombo("ctrl+shift+M")).toBe("⌃⇧M");
    });

    it("should format special key names properly", () => {
      expect(formatKeyCombo("return")).toBe("Return");
      expect(formatKeyCombo("escape")).toBe("Esc");
      expect(formatKeyCombo("space")).toBe("Space");
    });

    it("should handle function keys correctly", () => {
      expect(formatKeyCombo("f1")).toBe("F1");
      expect(formatKeyCombo("f12")).toBe("F12");
    });

    it("should format arrow keys with symbols", () => {
      expect(formatKeyCombo("up")).toBe("↑");
      expect(formatKeyCombo("down")).toBe("↓");
      expect(formatKeyCombo("left")).toBe("←");
      expect(formatKeyCombo("right")).toBe("→");
    });

    it("should leave already formatted combinations unchanged", () => {
      expect(formatKeyCombo("⌘⌥R")).toBe("⌘⌥R");
      expect(formatKeyCombo("H")).toBe("H");
    });
  });

  describe("When sorting hotkeys", () => {
    it("should sort alphabetically by description", () => {
      const unsorted: Hotkey[] = [
        { combo: "Z", description: "Zoom", mode: "global", action: "zoom" },
        { combo: "A", description: "Align", mode: "global", action: "align" },
        { combo: "M", description: "Minimize", mode: "global", action: "minimize" },
      ];

      const result = sortHotkeys(unsorted);

      expect(result[0].description).toBe("Align");
      expect(result[1].description).toBe("Minimize");
      expect(result[2].description).toBe("Zoom");
    });

    it("should handle empty descriptions by placing them first", () => {
      const withEmpty: Hotkey[] = [
        { combo: "A", description: "Action", mode: "global", action: "action" },
        { combo: "F1", description: "", mode: "global", action: "help" },
      ];

      const result = sortHotkeys(withEmpty);

      expect(result[0].description).toBe("");
      expect(result[1].description).toBe("Action");
    });
  });
});
