/**
 * Hammerspoon hotkey registry loading with minimal validation
 */

import { promises as fs } from "fs";
import * as path from "path";
import * as os from "os";
import { Hotkey } from "./types";

/**
 * Resolves a file path, expanding ~ to the home directory
 */
export function resolveRegistryPath(filePath?: string): string {
  const defaultPath = "~/.hammerspoon/hotkeys/registry.json";
  const targetPath = filePath || defaultPath;

  if (targetPath.startsWith("~")) {
    return path.join(os.homedir(), targetPath.slice(1));
  }

  if (path.isAbsolute(targetPath)) {
    return targetPath;
  }

  return path.resolve(targetPath);
}

/**
 * Loads hotkeys from the registry JSON file
 * Trusts TypeScript for type safety and only validates what can realistically fail
 */
export async function loadHotkeysFromRegistry(filePath?: string): Promise<Hotkey[]> {
  const resolvedPath = resolveRegistryPath(filePath);

  try {
    const fileContent = await fs.readFile(resolvedPath, "utf8");
    const parsedData = JSON.parse(fileContent);

    // Only validate that we have an array - trust TypeScript for the rest
    if (!Array.isArray(parsedData)) {
      throw new Error("Registry file must contain an array of hotkeys");
    }

    return parsedData as Hotkey[];
  } catch (error: unknown) {
    const err = error as NodeJS.ErrnoException;
    if (err.code === "ENOENT") {
      throw new Error(`Hotkey registry not found at ${resolvedPath}`);
    }
    if (error instanceof SyntaxError) {
      throw new Error(`Invalid JSON in hotkey registry: ${error.message}`);
    }
    throw error;
  }
}
