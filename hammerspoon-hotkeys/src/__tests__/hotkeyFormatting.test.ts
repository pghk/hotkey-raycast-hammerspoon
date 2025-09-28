/**
 * Tests for hotkeyFormatting - focused on key formatting logic
 */

import { formatKeyCombo, formatTriggerInfo } from "../hotkeyFormatting";
import { Hotkey } from "../types";

describe("hotkeyFormatting", () => {
  describe("formatKeyCombo", () => {
    it("should format basic modifier combinations with uppercase keys", () => {
      expect(formatKeyCombo("r", ["cmd", "alt"])).toBe("⌘ ⌥ R");
      expect(formatKeyCombo("m", ["ctrl", "shift"])).toBe("⌃ ⇧ M");
    });

    it("should normalize modifier names", () => {
      expect(formatKeyCombo("r", ["command", "option"])).toBe("⌘ ⌥ R");
      expect(formatKeyCombo("x", ["control"])).toBe("⌃ X");
    });

    it("should handle special key names with symbol representations", () => {
      expect(formatKeyCombo("return", ["cmd"])).toBe("⌘ ⏎");
      expect(formatKeyCombo("escape", ["ctrl"])).toBe("⌃ ⎋");
      expect(formatKeyCombo("space", ["shift"])).toBe("⇧ ␣");
      expect(formatKeyCombo("up", ["alt"])).toBe("⌥ ↑");
      expect(formatKeyCombo("tab", ["cmd"])).toBe("⌘ ⇥");
      expect(formatKeyCombo("delete", ["ctrl"])).toBe("⌃ ⌦");
      expect(formatKeyCombo("backspace", ["shift"])).toBe("⇧ ⌫");
    });

    it("should format function keys", () => {
      expect(formatKeyCombo("f1", ["ctrl"])).toBe("⌃ F1");
      expect(formatKeyCombo("F12", ["cmd"])).toBe("⌘ F12");
    });

    it("should use ✦ for all four modifiers with key", () => {
      expect(formatKeyCombo("m", ["cmd", "ctrl", "alt", "shift"])).toBe("✦ M");
      expect(formatKeyCombo("x", ["command", "control", "option", "shift"])).toBe("✦ X");
    });

    it("should use ✧ for shift, control, and option combination with key", () => {
      expect(formatKeyCombo("r", ["ctrl", "alt", "shift"])).toBe("✧ R");
      expect(formatKeyCombo("m", ["control", "option", "shift"])).toBe("✧ M");
    });

    it("should not use special symbols for incomplete modifier sets", () => {
      expect(formatKeyCombo("r", ["cmd", "alt"])).toBe("⌘ ⌥ R");
      expect(formatKeyCombo("x", ["cmd", "shift"])).toBe("⌘ ⇧ X");
    });

    it("should sort modifiers consistently", () => {
      expect(formatKeyCombo("r", ["shift", "cmd", "alt"])).toBe("⌘ ⌥ ⇧ R");
      expect(formatKeyCombo("m", ["alt", "shift", "cmd"])).toBe("⌘ ⌥ ⇧ M");
    });

    it("should handle duplicate modifiers", () => {
      expect(formatKeyCombo("r", ["cmd", "cmd", "alt"])).toBe("⌘ ⌥ R");
    });

    it("should handle keys that are already uppercase", () => {
      expect(formatKeyCombo("R", ["cmd", "alt"])).toBe("⌘ ⌥ R");
      expect(formatKeyCombo("M", ["ctrl", "shift"])).toBe("⌃ ⇧ M");
    });
  });

  describe("formatTriggerInfo", () => {
    it("should format global hotkeys without mode", () => {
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

    it("should format special key combinations in trigger info", () => {
      const hotkey: Hotkey = {
        key: "m",
        modifiers: ["cmd", "ctrl", "alt", "shift"],
        description: "Special Action",
        mode: "global",
        action: "special",
      };

      expect(formatTriggerInfo(hotkey)).toBe("✦ M: Special Action");
    });

    it("should format shift+ctrl+option combination in trigger info", () => {
      const hotkey: Hotkey = {
        key: "r",
        modifiers: ["ctrl", "alt", "shift"],
        description: "Reset Action",
        mode: "global",
        action: "reset",
      };

      expect(formatTriggerInfo(hotkey)).toBe("✧ R: Reset Action");
    });
  });
});
