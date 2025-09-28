/**
 * Tests for hotkeyFormatting - focused on key formatting logic
 */

import { formatKeyCombo, formatTriggerInfo } from "../hotkeyFormatting";
import { Hotkey } from "../types";

describe("hotkeyFormatting", () => {
  describe("formatKeyCombo", () => {
    it("should format basic modifier combinations", () => {
      expect(formatKeyCombo("R", ["cmd", "alt"])).toBe("⌘ ⌥ R");
      expect(formatKeyCombo("M", ["ctrl", "shift"])).toBe("⌃ ⇧ M");
    });

    it("should normalize modifier names", () => {
      expect(formatKeyCombo("R", ["command", "option"])).toBe("⌘ ⌥ R");
      expect(formatKeyCombo("X", ["control"])).toBe("⌃ X");
    });

    it("should handle special key names", () => {
      expect(formatKeyCombo("return", ["cmd"])).toBe("⌘ Return");
      expect(formatKeyCombo("escape", ["ctrl"])).toBe("⌃ Esc");
      expect(formatKeyCombo("space", ["shift"])).toBe("⇧ Space");
      expect(formatKeyCombo("up", ["alt"])).toBe("⌥ ↑");
    });

    it("should format function keys", () => {
      expect(formatKeyCombo("f1", ["ctrl"])).toBe("⌃ F1");
      expect(formatKeyCombo("F12", ["cmd"])).toBe("⌘ F12");
    });

    it("should use ✨ for all four modifiers", () => {
      expect(formatKeyCombo("M", ["cmd", "ctrl", "alt", "shift"])).toBe("✨");
      expect(formatKeyCombo("X", ["command", "control", "option", "shift"])).toBe("✨");
    });

    it("should not use ✨ for incomplete modifier sets", () => {
      expect(formatKeyCombo("R", ["cmd", "alt", "shift"])).toBe("⌘ ⌥ ⇧ R");
    });

    it("should sort modifiers consistently", () => {
      expect(formatKeyCombo("R", ["shift", "cmd", "alt"])).toBe("⌘ ⌥ ⇧ R");
      expect(formatKeyCombo("M", ["alt", "shift", "cmd"])).toBe("⌘ ⌥ ⇧ M");
    });

    it("should handle duplicate modifiers", () => {
      expect(formatKeyCombo("R", ["cmd", "cmd", "alt"])).toBe("⌘ ⌥ R");
    });
  });

  describe("formatTriggerInfo", () => {
    it("should format global hotkeys without mode", () => {
      const hotkey: Hotkey = {
        key: "R",
        modifiers: ["cmd", "alt"],
        description: "Reload",
        mode: "global",
        action: "reload"
      };

      expect(formatTriggerInfo(hotkey)).toBe("⌘ ⌥ R: Reload");
    });

    it("should include mode for non-global hotkeys", () => {
      const hotkey: Hotkey = {
        key: "H",
        modifiers: ["shift"],
        description: "Left Half",
        mode: "windowMode",
        action: "leftHalf"
      };

      expect(formatTriggerInfo(hotkey)).toBe("⇧ H: Left Half (windowMode)");
    });
  });
});
