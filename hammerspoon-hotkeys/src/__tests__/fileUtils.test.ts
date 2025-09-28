/**
 * Integration tests for file utilities
 * Focus on real behavior with actual file operations
 */

import { promises as fs } from "fs";
import * as path from "path";
import * as os from "os";
import { loadHotkeysFromRegistry, resolveRegistryPath } from "../utils/fileUtils";
import { HotkeyError } from "../types";

describe("File Operations Integration", () => {
  let tempDir: string;

  beforeEach(async () => {
    // Create a real temporary directory for each test
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "hotkeys-test-"));
  });

  afterEach(async () => {
    // Clean up
    try {
      await fs.rm(tempDir, { recursive: true });
    } catch (error) {
      // Ignore cleanup errors
    }
  });

  describe("When loading hotkey data", () => {
    it("should load valid hotkey configurations", async () => {
      const validHotkeys = [
        {
          key: "R",
          modifiers: ["cmd", "alt"],
          description: "Reload Hammerspoon",
          mode: "global",
          action: "reload",
        },
        {
          key: "H",
          modifiers: ["shift"],
          description: "Left Half",
          mode: "windowMode",
          action: "leftHalf",
        },
      ];

      const testFile = path.join(tempDir, "hotkeys.json");
      await fs.writeFile(testFile, JSON.stringify(validHotkeys, null, 2));

      const result = await loadHotkeysFromRegistry(testFile);

      expect(result).toEqual(validHotkeys);
    });

    it("should handle missing files gracefully", async () => {
      const nonExistentFile = path.join(tempDir, "does-not-exist.json");

      await expect(loadHotkeysFromRegistry(nonExistentFile)).rejects.toMatchObject({
        type: HotkeyError.FILE_NOT_FOUND,
        message: expect.stringContaining("registry.json file not found"),
      });
    });

    it("should validate hotkey data structure", async () => {
      const invalidData = [
        {
          key: "R",
          // Missing required fields: modifiers, description, mode, action
        },
      ];

      const testFile = path.join(tempDir, "invalid.json");
      await fs.writeFile(testFile, JSON.stringify(invalidData));

      await expect(loadHotkeysFromRegistry(testFile)).rejects.toMatchObject({
        type: HotkeyError.INVALID_SCHEMA,
        message: expect.stringContaining("Invalid hotkey schema"),
      });
    });

    it("should handle malformed JSON", async () => {
      const testFile = path.join(tempDir, "malformed.json");
      await fs.writeFile(testFile, "{ this is not valid json }");

      await expect(loadHotkeysFromRegistry(testFile)).rejects.toMatchObject({
        type: HotkeyError.INVALID_JSON,
        message: expect.stringContaining("Invalid JSON"),
      });
    });

    it("should handle empty hotkey arrays", async () => {
      const testFile = path.join(tempDir, "empty.json");
      await fs.writeFile(testFile, "[]");

      const result = await loadHotkeysFromRegistry(testFile);

      expect(result).toEqual([]);
    });
  });

  describe("When resolving file paths", () => {
    it("should expand home directory correctly", () => {
      const result = resolveRegistryPath("~/.hammerspoon/hotkeys/registry.json");

      expect(result).toMatch(/^\/.*\.hammerspoon\/hotkeys\/registry\.json$/);
      expect(result).not.toContain("~");
    });

    it("should handle absolute paths", () => {
      const absolutePath = "/absolute/path/to/registry.json";
      const result = resolveRegistryPath(absolutePath);

      expect(result).toBe(absolutePath);
    });

    it("should provide default path when none specified", () => {
      const result = resolveRegistryPath();

      expect(result).toMatch(/\.hammerspoon\/hotkeys\/registry\.json$/);
    });
  });

  describe("Edge cases and error conditions", () => {
    it("should handle complex hotkey configurations", async () => {
      const complexHotkeys = [
        {
          key: "M",
          modifiers: ["ctrl", "alt", "cmd", "shift"],
          description: "Complex modifier combo with special chars: !@#$%",
          mode: "special-mode_123",
          action: "action.with.dots",
        },
        {
          key: "F1",
          modifiers: ["cmd"],
          description: "", // Empty description should be allowed
          mode: "global",
          action: "help",
        },
      ];

      const testFile = path.join(tempDir, "complex.json");
      await fs.writeFile(testFile, JSON.stringify(complexHotkeys));

      const result = await loadHotkeysFromRegistry(testFile);

      expect(result).toEqual(complexHotkeys);
    });

    it("should reject non-array JSON", async () => {
      const testFile = path.join(tempDir, "object.json");
      await fs.writeFile(testFile, JSON.stringify({ not: "an array" }));

      await expect(loadHotkeysFromRegistry(testFile)).rejects.toMatchObject({
        type: HotkeyError.INVALID_SCHEMA,
        message: expect.stringContaining("JSON root must be an array"),
      });
    });

    it("should reject hotkeys with empty modifiers array", async () => {
      const invalidHotkeys = [
        {
          key: "H",
          modifiers: [], // Empty array should be rejected
          description: "Test action",
          mode: "global",
          action: "test",
        },
      ];

      const testFile = path.join(tempDir, "empty-modifiers.json");
      await fs.writeFile(testFile, JSON.stringify(invalidHotkeys));

      await expect(loadHotkeysFromRegistry(testFile)).rejects.toMatchObject({
        type: HotkeyError.INVALID_SCHEMA,
        details: expect.stringContaining("modifiers array must contain at least one modifier"),
      });
    });

    it("should reject hotkeys with non-string modifiers", async () => {
      const invalidHotkeys = [
        {
          key: "H",
          modifiers: ["cmd", 123], // Number instead of string
          description: "Test action",
          mode: "global",
          action: "test",
        },
      ];

      const testFile = path.join(tempDir, "invalid-modifier-types.json");
      await fs.writeFile(testFile, JSON.stringify(invalidHotkeys));

      await expect(loadHotkeysFromRegistry(testFile)).rejects.toMatchObject({
        type: HotkeyError.INVALID_SCHEMA,
        details: expect.stringContaining("all modifiers must be strings"),
      });
    });

    it("should reject hotkeys with non-array modifiers field", async () => {
      const invalidHotkeys = [
        {
          key: "H",
          modifiers: "cmd", // String instead of array
          description: "Test action",
          mode: "global",
          action: "test",
        },
      ];

      const testFile = path.join(tempDir, "modifiers-not-array.json");
      await fs.writeFile(testFile, JSON.stringify(invalidHotkeys));

      await expect(loadHotkeysFromRegistry(testFile)).rejects.toMatchObject({
        type: HotkeyError.INVALID_SCHEMA,
        details: expect.stringContaining("modifiers field must be an array"),
      });
    });
  });
});
