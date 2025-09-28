/**
 * Tests for core type definitions
 */

import { describe, it, expect } from "@jest/globals";
import {
  Hotkey,
  HotkeyMode,
  ModeState,
  HotkeyCollection,
  HotkeyFilter,
  FilteredHotkeys,
  HotkeyRegistryConfig,
  HotkeyError,
  HotkeyErrorInfo,
  TriggerOptions,
  TriggerResult,
} from "../types";

describe("Type Definitions", () => {
  describe("Hotkey interface", () => {
    it("should accept a valid hotkey object", () => {
      const validHotkey: Hotkey = {
        combo: "⌘⌥R",
        description: "Reload Hammerspoon",
        mode: "global",
        action: "reload",
      };

      expect(validHotkey).toBeValidHotkey();
      expect(validHotkey.combo).toBe("⌘⌥R");
      expect(validHotkey.description).toBe("Reload Hammerspoon");
      expect(validHotkey.mode).toBe("global");
      expect(validHotkey.action).toBe("reload");
    });

    it("should accept modal hotkey", () => {
      const modalHotkey: Hotkey = {
        combo: "H",
        description: "Say Hello",
        mode: "myMode",
        action: "sayHello",
      };

      expect(modalHotkey).toBeValidHotkey();
      expect(modalHotkey.mode).toBe("myMode");
    });
  });

  describe("HotkeyMode type", () => {
    it("should accept global mode", () => {
      const mode: HotkeyMode = "global";
      expect(typeof mode).toBe("string");
      expect(mode).toBe("global");
    });

    it("should accept custom mode names", () => {
      const modes: HotkeyMode[] = ["windowManager", "textExpansion", "mediaControl"];
      modes.forEach((mode) => {
        expect(typeof mode).toBe("string");
        expect(mode.length).toBeGreaterThan(0);
      });
    });
  });

  describe("ModeState interface", () => {
    it("should represent current mode state", () => {
      const modeState: ModeState = {
        activeMode: "global",
        isLoading: false,
      };

      expect(modeState.activeMode).toBe("global");
      expect(modeState.isLoading).toBe(false);
      expect(modeState.error).toBeUndefined();
    });

    it("should handle error state", () => {
      const errorState: ModeState = {
        activeMode: "global",
        isLoading: false,
        error: "Failed to detect mode",
      };

      expect(errorState.error).toBe("Failed to detect mode");
    });
  });

  describe("HotkeyCollection interface", () => {
    it("should organize hotkeys by mode", () => {
      const hotkeys: Hotkey[] = [
        {
          combo: "⌘⌥R",
          description: "Reload",
          mode: "global",
          action: "reload",
        },
        {
          combo: "H",
          description: "Hello",
          mode: "testMode",
          action: "hello",
        },
      ];

      const collection: HotkeyCollection = {
        byMode: {
          global: [hotkeys[0]],
          testMode: [hotkeys[1]],
        },
        all: hotkeys,
        count: 2,
      };

      expect(collection.count).toBe(2);
      expect(collection.all).toHaveLength(2);
      expect(collection.byMode.global).toHaveLength(1);
      expect(collection.byMode.testMode).toHaveLength(1);
    });
  });

  describe("HotkeyFilter interface", () => {
    it("should define search parameters", () => {
      const filter: HotkeyFilter = {
        searchQuery: "reload",
        mode: "global",
        globalOnly: true,
      };

      expect(filter.searchQuery).toBe("reload");
      expect(filter.mode).toBe("global");
      expect(filter.globalOnly).toBe(true);
    });

    it("should allow optional parameters", () => {
      const minimalFilter: HotkeyFilter = {};

      expect(minimalFilter.searchQuery).toBeUndefined();
      expect(minimalFilter.mode).toBeUndefined();
      expect(minimalFilter.globalOnly).toBeUndefined();
    });
  });

  describe("FilteredHotkeys interface", () => {
    it("should represent filter results", () => {
      const hotkeys: Hotkey[] = [
        {
          combo: "⌘⌥R",
          description: "Reload",
          mode: "global",
          action: "reload",
        },
      ];

      const filtered: FilteredHotkeys = {
        hotkeys,
        count: 1,
        appliedFilter: { searchQuery: "reload" },
      };

      expect(filtered.hotkeys).toHaveLength(1);
      expect(filtered.count).toBe(1);
      expect(filtered.appliedFilter.searchQuery).toBe("reload");
    });
  });

  describe("HotkeyRegistryConfig interface", () => {
    it("should define registry configuration", () => {
      const config: HotkeyRegistryConfig = {
        filePath: "~/.hammerspoon/hotkeys/registry.json",
        watchForChanges: true,
        timeout: 5000,
      };

      expect(config.filePath).toBe("~/.hammerspoon/hotkeys/registry.json");
      expect(config.watchForChanges).toBe(true);
      expect(config.timeout).toBe(5000);
    });

    it("should allow minimal configuration", () => {
      const minimalConfig: HotkeyRegistryConfig = {
        filePath: "~/.hammerspoon/hotkeys/registry.json",
      };

      expect(minimalConfig.filePath).toBeDefined();
      expect(minimalConfig.watchForChanges).toBeUndefined();
      expect(minimalConfig.timeout).toBeUndefined();
    });
  });

  describe("HotkeyError enum", () => {
    it("should define error types", () => {
      expect(HotkeyError.FILE_NOT_FOUND).toBe("FILE_NOT_FOUND");
      expect(HotkeyError.INVALID_JSON).toBe("INVALID_JSON");
      expect(HotkeyError.INVALID_SCHEMA).toBe("INVALID_SCHEMA");
      expect(HotkeyError.MODE_DETECTION_FAILED).toBe("MODE_DETECTION_FAILED");
      expect(HotkeyError.ACTION_TRIGGER_FAILED).toBe("ACTION_TRIGGER_FAILED");
    });
  });

  describe("HotkeyErrorInfo interface", () => {
    it("should structure error information", () => {
      const errorInfo: HotkeyErrorInfo = {
        type: HotkeyError.FILE_NOT_FOUND,
        message: "Registry file not found",
        details: "Check if ~/.hammerspoon/hotkeys/registry.json exists",
        originalError: new Error("ENOENT"),
      };

      expect(errorInfo.type).toBe(HotkeyError.FILE_NOT_FOUND);
      expect(errorInfo.message).toBe("Registry file not found");
      expect(errorInfo.details).toBeDefined();
      expect(errorInfo.originalError).toBeInstanceOf(Error);
    });
  });

  describe("TriggerOptions interface", () => {
    it("should define trigger parameters", () => {
      const options: TriggerOptions = {
        mode: "textMode",
        action: "expandText",
        closeAfterTrigger: true,
      };

      expect(options.mode).toBe("textMode");
      expect(options.action).toBe("expandText");
      expect(options.closeAfterTrigger).toBe(true);
    });

    it("should allow optional closeAfterTrigger", () => {
      const options: TriggerOptions = {
        mode: "global",
        action: "reload",
      };

      expect(options.closeAfterTrigger).toBeUndefined();
    });
  });

  describe("TriggerResult interface", () => {
    it("should represent successful trigger", () => {
      const result: TriggerResult = {
        success: true,
        url: "hammerspoon://setModeAndTrigger?mode=global&action=reload",
      };

      expect(result.success).toBe(true);
      expect(result.url).toBeDefined();
      expect(result.error).toBeUndefined();
    });

    it("should represent failed trigger", () => {
      const result: TriggerResult = {
        success: false,
        error: {
          type: HotkeyError.ACTION_TRIGGER_FAILED,
          message: "Failed to trigger action",
        },
      };

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.url).toBeUndefined();
    });
  });

  describe("Sample data conformance", () => {
    it("should validate sample hotkeys match schema", () => {
      const sampleHotkeys: Hotkey[] = [
        {
          combo: "⌘⌥R",
          description: "Reload Hammerspoon",
          mode: "global",
          action: "reload",
        },
        {
          combo: "H",
          description: "Say Hello",
          mode: "myMode",
          action: "sayHello",
        },
        {
          combo: "⌃⌥⌘W",
          description: "Window Manager",
          mode: "windowMode",
          action: "toggleWindow",
        },
        {
          combo: "Esc",
          description: "Exit Mode",
          mode: "myMode",
          action: "exitMode",
        },
      ];

      expect(sampleHotkeys).toMatchHotkeySchema();
      sampleHotkeys.forEach((hotkey) => {
        expect(hotkey).toBeValidHotkey();
      });
    });

    it("should handle edge cases", () => {
      const edgeCases: Hotkey[] = [
        {
          combo: "F1",
          description: "",
          mode: "global",
          action: "help",
        },
        {
          combo: "⌥Space",
          description: "Special chars: !@#$%^&*()",
          mode: "special-mode_123",
          action: "action.with.dots",
        },
      ];

      // Even with edge cases, they should still be valid hotkeys
      edgeCases.forEach((hotkey) => {
        expect(typeof hotkey.combo).toBe("string");
        expect(typeof hotkey.description).toBe("string");
        expect(typeof hotkey.mode).toBe("string");
        expect(typeof hotkey.action).toBe("string");
      });
    });
  });
});
