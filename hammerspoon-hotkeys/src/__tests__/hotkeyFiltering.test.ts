/**
 * Tests for hotkeyFiltering - focused on core business logic
 */

import { groupHotkeysByMode, filterHotkeys, sortHotkeys } from "../hotkeyFiltering";
import { Hotkey } from "../types";

describe("hotkeyFiltering", () => {
  const testHotkeys: Hotkey[] = [
    {
      key: "R",
      modifiers: ["cmd", "alt"],
      description: "Reload",
      mode: "global",
      action: "reload",
      keywords: ["refresh", "restart"],
    },
    { key: "C", modifiers: ["cmd", "alt"], description: "Console", mode: "global", action: "console" },
    {
      key: "H",
      modifiers: ["shift"],
      description: "Left Half",
      mode: "windowMode",
      action: "leftHalf",
      keywords: ["window", "resize"],
    },
    {
      key: "E",
      modifiers: ["ctrl"],
      description: "Expand Email",
      mode: "textMode",
      action: "expandEmail",
      keywords: ["email", "text"],
    },
  ];

  describe("groupHotkeysByMode", () => {
    it("should group hotkeys by mode", () => {
      const result = groupHotkeysByMode(testHotkeys);

      expect(result.byMode.global).toHaveLength(2);
      expect(result.byMode.windowMode).toHaveLength(1);
      expect(result.byMode.textMode).toHaveLength(1);
      expect(result.count).toBe(4);
    });

    it("should handle empty input", () => {
      const result = groupHotkeysByMode([]);

      expect(result.byMode).toEqual({});
      expect(result.all).toEqual([]);
      expect(result.count).toBe(0);
    });

    it("should sort within modes", () => {
      const unsorted: Hotkey[] = [
        { key: "Z", modifiers: ["ctrl"], description: "Zoom", mode: "test", action: "zoom" },
        { key: "A", modifiers: ["ctrl"], description: "Align", mode: "test", action: "align" },
      ];

      const result = groupHotkeysByMode(unsorted);
      expect(result.byMode.test[0].description).toBe("Align");
      expect(result.byMode.test[1].description).toBe("Zoom");
    });
  });

  describe("filterHotkeys", () => {
    it("should find by description", () => {
      const result = filterHotkeys(testHotkeys, { searchQuery: "reload" });
      expect(result.hotkeys).toHaveLength(1);
      expect(result.hotkeys[0].description).toBe("Reload");
    });

    it("should find by key combination", () => {
      const result = filterHotkeys(testHotkeys, { searchQuery: "cmd alt" });
      expect(result.hotkeys).toHaveLength(2);
    });

    it("should filter by mode", () => {
      const result = filterHotkeys(testHotkeys, { mode: "global" });
      expect(result.hotkeys).toHaveLength(2);
      expect(result.hotkeys.every((h) => h.mode === "global")).toBe(true);
    });

    it("should filter global only", () => {
      const result = filterHotkeys(testHotkeys, { globalOnly: true });
      expect(result.hotkeys).toHaveLength(2);
      expect(result.hotkeys.every((h) => h.mode === "global")).toBe(true);
    });

    it("should be case insensitive", () => {
      const result = filterHotkeys(testHotkeys, { searchQuery: "RELOAD" });
      expect(result.hotkeys).toHaveLength(1);
    });

    it("should return all when no filter", () => {
      const result = filterHotkeys(testHotkeys, {});
      expect(result.hotkeys).toHaveLength(testHotkeys.length);
    });

    it("should find by keywords", () => {
      const result = filterHotkeys(testHotkeys, { searchQuery: "refresh" });
      expect(result.hotkeys).toHaveLength(1);
      expect(result.hotkeys[0].description).toBe("Reload");
    });

    it("should find by multiple keywords", () => {
      const result = filterHotkeys(testHotkeys, { searchQuery: "window" });
      expect(result.hotkeys).toHaveLength(1);
      expect(result.hotkeys[0].description).toBe("Left Half");
    });

    it("should handle missing keywords gracefully", () => {
      const result = filterHotkeys(testHotkeys, { searchQuery: "console" });
      expect(result.hotkeys).toHaveLength(1);
      expect(result.hotkeys[0].description).toBe("Console");
    });
  });

  describe("sortHotkeys", () => {
    it("should sort alphabetically by description", () => {
      const unsorted: Hotkey[] = [
        { key: "Z", modifiers: ["ctrl"], description: "Zoom", mode: "global", action: "zoom" },
        { key: "A", modifiers: ["ctrl"], description: "Align", mode: "global", action: "align" },
      ];

      const result = sortHotkeys(unsorted);
      expect(result[0].description).toBe("Align");
      expect(result[1].description).toBe("Zoom");
    });

    it("should put empty descriptions first", () => {
      const withEmpty: Hotkey[] = [
        { key: "A", modifiers: ["ctrl"], description: "Action", mode: "global", action: "action" },
        { key: "F1", modifiers: ["cmd"], description: "", mode: "global", action: "help" },
      ];

      const result = sortHotkeys(withEmpty);
      expect(result[0].description).toBe("");
      expect(result[1].description).toBe("Action");
    });
  });
});
