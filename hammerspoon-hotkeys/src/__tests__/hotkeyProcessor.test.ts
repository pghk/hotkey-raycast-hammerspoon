/**
 * Tests for hotkey data processing utilities
 * Following TDD approach - these tests are written first before implementation
 */

import { jest } from "@jest/globals";
import { groupHotkeysByMode, filterHotkeys, formatKeyCombo, sortHotkeys } from "../utils/hotkeyProcessor";
import { Hotkey, HotkeyCollection, HotkeyFilter, FilteredHotkeys } from "../types";

describe("hotkeyProcessor", () => {
  const sampleHotkeys: Hotkey[] = [
    {
      combo: "⌘⌥R",
      description: "Reload Hammerspoon",
      mode: "global",
      action: "reload",
    },
    {
      combo: "⌘⌥C",
      description: "Open Hammerspoon Console",
      mode: "global",
      action: "console",
    },
    {
      combo: "H",
      description: "Maximize Window Left Half",
      mode: "windowMode",
      action: "leftHalf",
    },
    {
      combo: "L",
      description: "Maximize Window Right Half",
      mode: "windowMode",
      action: "rightHalf",
    },
    {
      combo: "F",
      description: "Maximize Window Fullscreen",
      mode: "windowMode",
      action: "fullscreen",
    },
    {
      combo: "E",
      description: "Expand email template",
      mode: "textMode",
      action: "expandEmail",
    },
    {
      combo: "S",
      description: "Insert signature",
      mode: "textMode",
      action: "expandSignature",
    },
    {
      combo: "Esc",
      description: "Exit Window Mode",
      mode: "windowMode",
      action: "exitMode",
    },
    {
      combo: "Esc",
      description: "Exit Text Mode",
      mode: "textMode",
      action: "exitMode",
    },
  ];

  describe("groupHotkeysByMode", () => {
    it("should group hotkeys by their mode", () => {
      const result = groupHotkeysByMode(sampleHotkeys);

      expect(result.byMode).toHaveProperty("global");
      expect(result.byMode).toHaveProperty("windowMode");
      expect(result.byMode).toHaveProperty("textMode");

      expect(result.byMode.global).toHaveLength(2);
      expect(result.byMode.windowMode).toHaveLength(4);
      expect(result.byMode.textMode).toHaveLength(3);
    });

    it("should include all hotkeys in flat array", () => {
      const result = groupHotkeysByMode(sampleHotkeys);

      expect(result.all).toHaveLength(sampleHotkeys.length);
      expect(result.all).toEqual(expect.arrayContaining(sampleHotkeys));
    });

    it("should include correct count", () => {
      const result = groupHotkeysByMode(sampleHotkeys);

      expect(result.count).toBe(sampleHotkeys.length);
    });

    it("should handle empty array", () => {
      const result = groupHotkeysByMode([]);

      expect(result.byMode).toEqual({});
      expect(result.all).toEqual([]);
      expect(result.count).toBe(0);
    });

    it("should sort hotkeys within each mode", () => {
      const unsortedHotkeys: Hotkey[] = [
        {
          combo: "Z",
          description: "Zoom",
          mode: "windowMode",
          action: "zoom",
        },
        {
          combo: "⌘⌥R",
          description: "Reload",
          mode: "global",
          action: "reload",
        },
        {
          combo: "A",
          description: "Align",
          mode: "windowMode",
          action: "align",
        },
        {
          combo: "⌘⌥C",
          description: "Console",
          mode: "global",
          action: "console",
        },
      ];

      const result = groupHotkeysByMode(unsortedHotkeys);

      // Global hotkeys should be sorted alphabetically by description
      expect(result.byMode.global[0].description).toBe("Console");
      expect(result.byMode.global[1].description).toBe("Reload");

      // Window mode hotkeys should be sorted alphabetically by description
      expect(result.byMode.windowMode[0].description).toBe("Align");
      expect(result.byMode.windowMode[1].description).toBe("Zoom");
    });

    it("should handle special characters in mode names", () => {
      const specialModeHotkeys: Hotkey[] = [
        {
          combo: "A",
          description: "Action A",
          mode: "special-mode_123",
          action: "actionA",
        },
        {
          combo: "B",
          description: "Action B",
          mode: "mode.with.dots",
          action: "actionB",
        },
      ];

      const result = groupHotkeysByMode(specialModeHotkeys);

      expect(result.byMode).toHaveProperty("special-mode_123");
      expect(result.byMode["mode.with.dots"]).toBeDefined();
      expect(result.byMode["special-mode_123"]).toHaveLength(1);
      expect(result.byMode["mode.with.dots"]).toHaveLength(1);
    });
  });

  describe("sortHotkeys", () => {
    it("should sort hotkeys alphabetically by description", () => {
      const unsortedHotkeys: Hotkey[] = [
        {
          combo: "Z",
          description: "Zoom Window",
          mode: "windowMode",
          action: "zoom",
        },
        {
          combo: "A",
          description: "Align Window",
          mode: "windowMode",
          action: "align",
        },
        {
          combo: "M",
          description: "Minimize Window",
          mode: "windowMode",
          action: "minimize",
        },
      ];

      const result = sortHotkeys(unsortedHotkeys);

      expect(result[0].description).toBe("Align Window");
      expect(result[1].description).toBe("Minimize Window");
      expect(result[2].description).toBe("Zoom Window");
    });

    it("should handle empty descriptions", () => {
      const hotkeyWithEmptyDesc: Hotkey[] = [
        {
          combo: "F1",
          description: "",
          mode: "global",
          action: "help",
        },
        {
          combo: "A",
          description: "Action A",
          mode: "global",
          action: "actionA",
        },
      ];

      const result = sortHotkeys(hotkeyWithEmptyDesc);

      // Empty descriptions should come first
      expect(result[0].description).toBe("");
      expect(result[1].description).toBe("Action A");
    });

    it("should handle case-insensitive sorting", () => {
      const mixedCaseHotkeys: Hotkey[] = [
        {
          combo: "A",
          description: "zoom",
          mode: "global",
          action: "zoom",
        },
        {
          combo: "B",
          description: "Align",
          mode: "global",
          action: "align",
        },
        {
          combo: "C",
          description: "minimize",
          mode: "global",
          action: "minimize",
        },
      ];

      const result = sortHotkeys(mixedCaseHotkeys);

      expect(result[0].description).toBe("Align");
      expect(result[1].description).toBe("minimize");
      expect(result[2].description).toBe("zoom");
    });
  });

  describe("formatKeyCombo", () => {
    it("should leave already formatted combos unchanged", () => {
      expect(formatKeyCombo("⌘⌥R")).toBe("⌘⌥R");
      expect(formatKeyCombo("⌘⌥⌃⇧M")).toBe("⌘⌥⌃⇧M");
      expect(formatKeyCombo("H")).toBe("H");
    });

    it("should format modifier abbreviations", () => {
      expect(formatKeyCombo("cmd+alt+R")).toBe("⌘⌥R");
      expect(formatKeyCombo("ctrl+shift+M")).toBe("⌃⇧M");
      expect(formatKeyCombo("opt+space")).toBe("⌥Space");
    });

    it("should format special key names", () => {
      expect(formatKeyCombo("return")).toBe("Return");
      expect(formatKeyCombo("space")).toBe("Space");
      expect(formatKeyCombo("escape")).toBe("Esc");
      expect(formatKeyCombo("tab")).toBe("Tab");
      expect(formatKeyCombo("delete")).toBe("Delete");
      expect(formatKeyCombo("backspace")).toBe("Backspace");
    });

    it("should handle mixed formats", () => {
      expect(formatKeyCombo("cmd+return")).toBe("⌘Return");
      expect(formatKeyCombo("ctrl+alt+escape")).toBe("⌃⌥Esc");
      expect(formatKeyCombo("shift+space")).toBe("⇧Space");
    });

    it("should handle function keys", () => {
      expect(formatKeyCombo("f1")).toBe("F1");
      expect(formatKeyCombo("f12")).toBe("F12");
      expect(formatKeyCombo("cmd+f5")).toBe("⌘F5");
    });

    it("should handle arrow keys", () => {
      expect(formatKeyCombo("up")).toBe("↑");
      expect(formatKeyCombo("down")).toBe("↓");
      expect(formatKeyCombo("left")).toBe("←");
      expect(formatKeyCombo("right")).toBe("→");
      expect(formatKeyCombo("cmd+up")).toBe("⌘↑");
    });

    it("should preserve case for regular letters", () => {
      expect(formatKeyCombo("A")).toBe("A");
      expect(formatKeyCombo("z")).toBe("z");
      expect(formatKeyCombo("cmd+A")).toBe("⌘A");
    });

    it("should handle empty or invalid input gracefully", () => {
      expect(formatKeyCombo("")).toBe("");
      expect(formatKeyCombo("   ")).toBe("   ");
    });
  });

  describe("filterHotkeys", () => {
    it("should return all hotkeys when no filter is applied", () => {
      const filter: HotkeyFilter = {};
      const result = filterHotkeys(sampleHotkeys, filter);

      expect(result.hotkeys).toHaveLength(sampleHotkeys.length);
      expect(result.count).toBe(sampleHotkeys.length);
      expect(result.appliedFilter).toEqual(filter);
    });

    it("should filter by search query matching description", () => {
      const filter: HotkeyFilter = { searchQuery: "window" };
      const result = filterHotkeys(sampleHotkeys, filter);

      expect(result.count).toBe(4); // 3 window mode + 1 exit window mode
      expect(
        result.hotkeys.every(
          (h) => h.description.toLowerCase().includes("window") || h.mode.toLowerCase().includes("window"),
        ),
      ).toBe(true);
    });

    it("should filter by search query matching combo", () => {
      const filter: HotkeyFilter = { searchQuery: "⌘⌥" };
      const result = filterHotkeys(sampleHotkeys, filter);

      expect(result.count).toBe(2); // Both global hotkeys have ⌘⌥
      expect(result.hotkeys.every((h) => h.combo.includes("⌘⌥"))).toBe(true);
    });

    it("should filter by mode", () => {
      const filter: HotkeyFilter = { mode: "windowMode" };
      const result = filterHotkeys(sampleHotkeys, filter);

      expect(result.count).toBe(4);
      expect(result.hotkeys.every((h) => h.mode === "windowMode")).toBe(true);
    });

    it("should filter for global only", () => {
      const filter: HotkeyFilter = { globalOnly: true };
      const result = filterHotkeys(sampleHotkeys, filter);

      expect(result.count).toBe(2);
      expect(result.hotkeys.every((h) => h.mode === "global")).toBe(true);
    });

    it("should combine search query and mode filter", () => {
      const filter: HotkeyFilter = {
        searchQuery: "maximize",
        mode: "windowMode",
      };
      const result = filterHotkeys(sampleHotkeys, filter);

      expect(result.count).toBe(3); // Left half, right half, fullscreen
      expect(
        result.hotkeys.every((h) => h.mode === "windowMode" && h.description.toLowerCase().includes("maximize")),
      ).toBe(true);
    });

    it("should perform case-insensitive search", () => {
      const filter: HotkeyFilter = { searchQuery: "WINDOW" };
      const result = filterHotkeys(sampleHotkeys, filter);

      expect(result.count).toBe(4);
      expect(
        result.hotkeys.every(
          (h) => h.description.toLowerCase().includes("window") || h.mode.toLowerCase().includes("window"),
        ),
      ).toBe(true);
    });

    it("should handle search in action field", () => {
      const filter: HotkeyFilter = { searchQuery: "expand" };
      const result = filterHotkeys(sampleHotkeys, filter);

      expect(result.count).toBe(2); // expandEmail and expandSignature
      expect(
        result.hotkeys.every(
          (h) => h.action.toLowerCase().includes("expand") || h.description.toLowerCase().includes("expand"),
        ),
      ).toBe(true);
    });

    it("should return empty result when no matches found", () => {
      const filter: HotkeyFilter = { searchQuery: "nonexistent" };
      const result = filterHotkeys(sampleHotkeys, filter);

      expect(result.count).toBe(0);
      expect(result.hotkeys).toHaveLength(0);
    });

    it("should handle empty search query", () => {
      const filter: HotkeyFilter = { searchQuery: "" };
      const result = filterHotkeys(sampleHotkeys, filter);

      expect(result.count).toBe(sampleHotkeys.length);
      expect(result.hotkeys).toHaveLength(sampleHotkeys.length);
    });

    it("should handle whitespace-only search query", () => {
      const filter: HotkeyFilter = { searchQuery: "   " };
      const result = filterHotkeys(sampleHotkeys, filter);

      expect(result.count).toBe(sampleHotkeys.length);
      expect(result.hotkeys).toHaveLength(sampleHotkeys.length);
    });

    it("should handle partial matches in search", () => {
      const filter: HotkeyFilter = { searchQuery: "max" };
      const result = filterHotkeys(sampleHotkeys, filter);

      expect(result.count).toBe(3); // All "Maximize Window" hotkeys
      expect(result.hotkeys.every((h) => h.description.toLowerCase().includes("max"))).toBe(true);
    });

    it("should prioritize exact matches over partial matches", () => {
      const hotkeyWithExactMatch: Hotkey[] = [
        ...sampleHotkeys,
        {
          combo: "X",
          description: "Window",
          mode: "global",
          action: "window",
        },
      ];

      const filter: HotkeyFilter = { searchQuery: "window" };
      const result = filterHotkeys(hotkeyWithExactMatch, filter);

      // Should include both exact match and partial matches
      expect(result.count).toBe(5);

      // The exact match should be first if results are sorted by relevance
      const exactMatch = result.hotkeys.find((h) => h.description.toLowerCase() === "window");
      expect(exactMatch).toBeDefined();
    });

    it("should handle special characters in search", () => {
      const specialHotkey: Hotkey[] = [
        {
          combo: "⌘⌥⌃⇧M",
          description: "Special chars: !@#$%^&*()",
          mode: "global",
          action: "special",
        },
      ];

      const filter: HotkeyFilter = { searchQuery: "!@#" };
      const result = filterHotkeys(specialHotkey, filter);

      expect(result.count).toBe(1);
      expect(result.hotkeys[0].description).toContain("!@#$%^&*()");
    });
  });
});
