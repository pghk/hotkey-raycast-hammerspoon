/**
 * Tests for hotkeyFormatting - focused on key formatting logic
 */

import { formatKeyCombo, formatTriggerInfo } from "../hotkeyFormatting";
import { Hotkey } from "../types";

describe("hotkeyFormatting", () => {
  describe("formatKeyCombo", () => {
    it("should format keys in uppercase", () => {
      expect(formatKeyCombo("r", ["cmd"])).toBe("⌘ R");
      expect(formatKeyCombo("M", ["ctrl"])).toBe("⌃ M");
    });

    it("should normalize modifier names", () => {
      expect(formatKeyCombo("x", ["command", "option"])).toBe("⌘ ⌥ X");
      expect(formatKeyCombo("y", ["control", "shift"])).toBe("⌃ ⇧ Y");
    });

    it("should use symbols for special keys", () => {
      expect(formatKeyCombo("return", ["cmd"])).toBe("⌘ ⏎");
      expect(formatKeyCombo("space", ["shift"])).toBe("⇧ ␣");
      expect(formatKeyCombo("escape", ["ctrl"])).toBe("⌃ ⎋");
    });

    it("should use ✦ for all four modifiers with key", () => {
      expect(formatKeyCombo("m", ["cmd", "ctrl", "alt", "shift"])).toBe("✦ M");
    });

    it("should use ✧ for shift+ctrl+option combination with key", () => {
      expect(formatKeyCombo("r", ["shift", "ctrl", "alt"])).toBe("✧ R");
    });

    it("should format regular modifier combinations normally", () => {
      expect(formatKeyCombo("x", ["cmd", "alt"])).toBe("⌘ ⌥ X");
      expect(formatKeyCombo("h", ["shift", "cmd"])).toBe("⌘ ⇧ H");
    });

    it("should sort modifiers consistently", () => {
      expect(formatKeyCombo("r", ["shift", "cmd", "alt"])).toBe("⌘ ⌥ ⇧ R");
    });
  });

  describe("formatTriggerInfo", () => {
    it("should format global hotkeys without mode suffix", () => {
      const hotkey: Hotkey = {
        key: "r",
        modifiers: ["cmd", "alt"],
        description: "Reload",
        mode: "global",
        action: "reload",
      };

      expect(formatTriggerInfo(hotkey)).toBe("⌘ ⌥ R: Reload");
    });

    it("should include mode for non-global hotkeys", () => {
      const hotkey: Hotkey = {
        key: "h",
        modifiers: ["shift"],
        description: "Left Half",
        mode: "windowMode",
        action: "leftHalf",
      };

      expect(formatTriggerInfo(hotkey)).toBe("⇧ H: Left Half (windowMode)");
    });

    it("should format special symbol combinations in trigger info", () => {
      const allModifiersHotkey: Hotkey = {
        key: "m",
        modifiers: ["cmd", "ctrl", "alt", "shift"],
        description: "Special Action",
        mode: "global",
        action: "special",
      };

      const shiftCtrlOptHotkey: Hotkey = {
        key: "r",
        modifiers: ["ctrl", "alt", "shift"],
        description: "Reset Action",
        mode: "global",
        action: "reset",
      };

      expect(formatTriggerInfo(allModifiersHotkey)).toBe("✦ M: Special Action");
      expect(formatTriggerInfo(shiftCtrlOptHotkey)).toBe("✧ R: Reset Action");
    });
  });
});
