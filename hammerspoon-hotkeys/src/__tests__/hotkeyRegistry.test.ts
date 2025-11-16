/**
 * Tests for hotkeyRegistry - focused on real failure scenarios
 */

import { promises as fs } from "fs";
import * as path from "path";
import * as os from "os";
import { loadHotkeysFromRegistry, resolveRegistryPath } from "../hotkeyRegistry";

describe("hotkeyRegistry", () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "hotkeys-test-"));
  });

  afterEach(async () => {
    try {
      await fs.rm(tempDir, { recursive: true });
    } catch {
      // Ignore cleanup errors
    }
  });

  describe("loadHotkeysFromRegistry", () => {
    it("should load valid hotkey data", async () => {
      const validHotkeys = [
        {
          key: "R",
          modifiers: ["cmd", "alt"],
          description: "Reload",
          mode: "global",
          action: "reload",
        },
      ];

      const testFile = path.join(tempDir, "registry.json");
      await fs.writeFile(testFile, JSON.stringify(validHotkeys));

      const result = await loadHotkeysFromRegistry(testFile);
      expect(result).toEqual(validHotkeys);
    });

    it("should throw when file doesn't exist", async () => {
      const nonExistentFile = path.join(tempDir, "missing.json");

      await expect(loadHotkeysFromRegistry(nonExistentFile)).rejects.toThrow("Hotkey registry not found");
    });

    it("should throw when JSON is malformed", async () => {
      const testFile = path.join(tempDir, "bad.json");
      await fs.writeFile(testFile, "{ invalid json }");

      await expect(loadHotkeysFromRegistry(testFile)).rejects.toThrow("Invalid JSON in hotkey registry");
    });

    it("should load grouped format registry", async () => {
      const groupedRegistry = {
        modifiers: {
          hyper: {
            keys: ["cmd", "ctrl", "alt", "shift"],
            symbols: "✦",
          },
        },
        modes: {
          global: {
            "cmd+alt": {
              R: {
                description: "Reload",
                action: "reload",
              },
            },
          },
        },
      };

      const testFile = path.join(tempDir, "grouped.json");
      await fs.writeFile(testFile, JSON.stringify(groupedRegistry));

      const result = await loadHotkeysFromRegistry(testFile);
      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        key: "R",
        modifiers: ["cmd", "alt"],
        description: "Reload",
        mode: "global",
        action: "reload",
      });
    });

    it("should handle empty arrays", async () => {
      const testFile = path.join(tempDir, "empty.json");
      await fs.writeFile(testFile, "[]");

      const result = await loadHotkeysFromRegistry(testFile);
      expect(result).toEqual([]);
    });
  });

  describe("resolveRegistryPath", () => {
    it("should expand home directory", () => {
      const result = resolveRegistryPath("~/.hammerspoon/registry.json");
      expect(result).toMatch(/^\/.*\.hammerspoon\/registry\.json$/);
      expect(result).not.toContain("~");
    });

    it("should handle absolute paths", () => {
      const absolutePath = "/absolute/path/registry.json";
      expect(resolveRegistryPath(absolutePath)).toBe(absolutePath);
    });

    it("should provide default path", () => {
      const result = resolveRegistryPath();
      expect(result).toMatch(/\.hammerspoon\/hotkeys\/registry\.json$/);
    });
  });
});
