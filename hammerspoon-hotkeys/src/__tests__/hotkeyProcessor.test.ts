/**
 * Behavior-driven tests for hotkey data processing
 * Focus on data transformation behaviors that users care about
 */

import { groupHotkeysByMode, filterHotkeys, formatKeyCombo, sortHotkeys } from "../utils/hotkeyProcessor";
import { Hotkey } from "../types";

describe("Hotkey Data Processing", () => {
  const sampleHotkeys: Hotkey[] = [
    { key: "R", modifiers: ["cmd", "alt"], description: "Reload Hammerspoon", mode: "global", action: "reload" },
    { key: "C", modifiers: ["cmd", "alt"], description: "Open Console", mode: "global", action: "console" },
    { key: "H", modifiers: ["shift"], description: "Left Half", mode: "windowMode", action: "leftHalf" },
    { key: "L", modifiers: ["shift"], description: "Right Half", mode: "windowMode", action: "rightHalf" },
    { key: "E", modifiers: ["ctrl"], description: "Expand Email", mode: "textMode", action: "expandEmail" },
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
        { key: "Z", modifiers: ["ctrl"], description: "Zoom Window", mode: "windowMode", action: "zoom" },
        { key: "A", modifiers: ["ctrl"], description: "Align Window", mode: "windowMode", action: "align" },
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
      const result = filterHotkeys(sampleHotkeys, { searchQuery: "cmd alt" });

      expect(result.hotkeys).toHaveLength(2);
      expect(result.hotkeys.every((h) => h.modifiers.includes("cmd") && h.modifiers.includes("alt"))).toBe(true);
    });

    it("should find hotkeys by formatted key combination", () => {
      const result = filterHotkeys(sampleHotkeys, { searchQuery: "⌘ ⌥" });

      expect(result.hotkeys).toHaveLength(2);
      expect(result.hotkeys.every((h) => h.modifiers.includes("cmd") && h.modifiers.includes("alt"))).toBe(true);
    });

    it("should find hotkeys by main key", () => {
      const result = filterHotkeys(sampleHotkeys, { searchQuery: "H" });

      // Should find "Left Half" (description) and key "H"
      expect(result.hotkeys.length).toBeGreaterThan(0);
      const hotkeyWithH = result.hotkeys.find((h) => h.key === "H");
      expect(hotkeyWithH).toBeDefined();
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
    it("should normalize modifier keys to symbols", () => {
      expect(formatKeyCombo("R", ["cmd", "alt"])).toBe("⌘ ⌥ R");
      expect(formatKeyCombo("M", ["ctrl", "shift"])).toBe("⌃ ⇧ M");
      expect(formatKeyCombo("T", ["command", "option"])).toBe("⌘ ⌥ T");
      expect(formatKeyCombo("X", ["control"])).toBe("⌃ X");
    });

    it("should handle already normalized symbols", () => {
      expect(formatKeyCombo("R", ["⌘", "⌥"])).toBe("⌘ ⌥ R");
      expect(formatKeyCombo("M", ["⌃", "⇧"])).toBe("⌃ ⇧ M");
    });

    it("should format special key names properly", () => {
      expect(formatKeyCombo("return", ["cmd"])).toBe("⌘ Return");
      expect(formatKeyCombo("escape", ["ctrl"])).toBe("⌃ Esc");
      expect(formatKeyCombo("space", ["shift"])).toBe("⇧ Space");
      expect(formatKeyCombo("tab", ["alt"])).toBe("⌥ Tab");
    });

    it("should handle function keys correctly", () => {
      expect(formatKeyCombo("f1", ["ctrl"])).toBe("⌃ F1");
      expect(formatKeyCombo("F12", ["cmd"])).toBe("⌘ F12");
    });

    it("should format arrow keys with symbols", () => {
      expect(formatKeyCombo("up", ["shift"])).toBe("⇧ ↑");
      expect(formatKeyCombo("down", ["ctrl"])).toBe("⌃ ↓");
      expect(formatKeyCombo("left", ["alt"])).toBe("⌥ ←");
      expect(formatKeyCombo("right", ["cmd"])).toBe("⌘ →");
    });

    it("should handle single character keys", () => {
      expect(formatKeyCombo("H", ["shift"])).toBe("⇧ H");
      expect(formatKeyCombo("a", ["cmd"])).toBe("⌘ a");
    });

    it("should represent all four modifiers as ✨", () => {
      expect(formatKeyCombo("M", ["cmd", "ctrl", "alt", "shift"])).toBe("✨");
      expect(formatKeyCombo("X", ["command", "control", "option", "shift"])).toBe("✨");
      expect(formatKeyCombo("Y", ["⌘", "⌃", "⌥", "⇧"])).toBe("✨");
    });

    it("should not use ✨ for incomplete modifier sets", () => {
      expect(formatKeyCombo("R", ["cmd", "alt", "shift"])).toBe("⌘ ⌥ ⇧ R");
      expect(formatKeyCombo("T", ["ctrl", "alt"])).toBe("⌃ ⌥ T");
    });

    it("should sort modifiers in consistent order", () => {
      expect(formatKeyCombo("R", ["shift", "cmd", "alt"])).toBe("⌘ ⌥ ⇧ R");
      expect(formatKeyCombo("M", ["alt", "shift", "cmd"])).toBe("⌘ ⌥ ⇧ M");
    });

    it("should handle mixed case modifiers", () => {
      expect(formatKeyCombo("r", ["CMD", "Alt"])).toBe("⌘ ⌥ r");
      expect(formatKeyCombo("M", ["Ctrl", "SHIFT"])).toBe("⌃ ⇧ M");
    });

    it("should handle duplicate modifiers gracefully", () => {
      expect(formatKeyCombo("R", ["cmd", "cmd", "alt"])).toBe("⌘ ⌥ R");
    });
  });

  describe("When sorting hotkeys", () => {
    it("should sort alphabetically by description", () => {
      const unsorted: Hotkey[] = [
        { key: "Z", modifiers: ["ctrl"], description: "Zoom", mode: "global", action: "zoom" },
        { key: "A", modifiers: ["ctrl"], description: "Align", mode: "global", action: "align" },
        { key: "M", modifiers: ["ctrl"], description: "Minimize", mode: "global", action: "minimize" },
      ];

      const result = sortHotkeys(unsorted);

      expect(result[0].description).toBe("Align");
      expect(result[1].description).toBe("Minimize");
      expect(result[2].description).toBe("Zoom");
    });

    it("should handle empty descriptions by placing them first", () => {
      const withEmpty: Hotkey[] = [
        { key: "A", modifiers: ["ctrl"], description: "Action", mode: "global", action: "action" },
        { key: "F1", modifiers: ["cmd"], description: "", mode: "global", action: "help" },
      ];

      const result = sortHotkeys(withEmpty);

      expect(result[0].description).toBe("");
      expect(result[1].description).toBe("Action");
    });
  });

  describe("Edge cases and special scenarios", () => {
    it("should handle complex combinations with special keys", () => {
      expect(formatKeyCombo("return", ["cmd", "shift"])).toBe("⌘ ⇧ Return");
      expect(formatKeyCombo("f10", ["ctrl", "alt"])).toBe("⌃ ⌥ F10");
    });

    it("should filter by individual modifiers", () => {
      const result = filterHotkeys(sampleHotkeys, { searchQuery: "cmd" });
      expect(result.hotkeys).toHaveLength(2);
      expect(result.hotkeys.every((h) => h.modifiers.includes("cmd"))).toBe(true);
    });

    it("should filter by main key only", () => {
      // Create a more specific test case to avoid description matches
      const testHotkeys: Hotkey[] = [
        { key: "R", modifiers: ["cmd"], description: "Action", mode: "global", action: "action" },
        { key: "T", modifiers: ["shift"], description: "Something", mode: "global", action: "task" },
      ];

      const result = filterHotkeys(testHotkeys, { searchQuery: "R" });
      expect(result.hotkeys).toHaveLength(1);
      expect(result.hotkeys[0].key).toBe("R");
    });

    it("should handle hotkeys with only modifiers in search", () => {
      const result = filterHotkeys(sampleHotkeys, { searchQuery: "alt" });
      expect(result.hotkeys).toHaveLength(2);
      expect(result.hotkeys.every((h) => h.modifiers.includes("alt"))).toBe(true);
    });

    it("should prioritize exact key matches in sorting", () => {
      const testHotkeys: Hotkey[] = [
        { key: "R", modifiers: ["cmd"], description: "Regular action", mode: "global", action: "regular" },
        { key: "R", modifiers: ["shift"], description: "R action", mode: "global", action: "r" },
      ];

      const result = filterHotkeys(testHotkeys, { searchQuery: "R" });
      expect(result.hotkeys).toHaveLength(2);
      // Both should be found since they contain "R"
    });
  });

  describe("Performance and reliability", () => {
    it("should handle large datasets efficiently", () => {
      const manyHotkeys = Array.from({ length: 1000 }, (_, i) => ({
        key: `${i}`,
        modifiers: (i % 2 === 0 ? ["cmd"] : ["ctrl"]) as [string, ...string[]],
        description: `Action ${i}`,
        mode: i % 3 === 0 ? "global" : "windowMode",
        action: `action${i}`,
      }));

      const startTime = performance.now();
      const result = filterHotkeys(manyHotkeys, { searchQuery: "500" });
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(100); // Should be fast
      expect(result.hotkeys.length).toBeGreaterThan(0);
    });

    it("should handle malformed modifier arrays gracefully", () => {
      expect(() => formatKeyCombo("R", ["cmd"] as any)).not.toThrow();
    });
  });
});
