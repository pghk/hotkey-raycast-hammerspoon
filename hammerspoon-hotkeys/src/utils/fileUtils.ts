/**
 * File system utilities for loading and parsing Hammerspoon hotkey registry
 */

import { promises as fs } from "fs";
import * as path from "path";
import * as os from "os";
import { Hotkey, HotkeyError, HotkeyErrorInfo } from "../types";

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
 * Validates that an object or array conforms to the Hotkey schema
 */
export function validateHotkeySchema(data: any): void {
  if (Array.isArray(data)) {
    data.forEach((item, index) => {
      try {
        validateSingleHotkey(item);
      } catch (error) {
        throw new Error(`Invalid hotkey at index ${index}: ${(error as Error).message}`);
      }
    });
  } else {
    validateSingleHotkey(data);
  }
}

/**
 * Validates a single hotkey object
 */
function validateSingleHotkey(hotkey: any): void {
  if (typeof hotkey !== "object" || hotkey === null) {
    throw new Error("Hotkey must be an object");
  }

  const requiredFields = ["key", "modifiers", "description", "mode", "action"];
  const missingFields: string[] = [];

  for (const field of requiredFields) {
    if (!(field in hotkey)) {
      missingFields.push(field);
    }
  }

  if (missingFields.length > 0) {
    throw new Error(`Missing required fields: ${missingFields.join(", ")}`);
  }

  // Validate field types
  if (typeof hotkey.key !== "string") {
    throw new Error("key field must be a string");
  }

  if (!Array.isArray(hotkey.modifiers)) {
    throw new Error("modifiers field must be an array");
  }

  if (hotkey.modifiers.length === 0) {
    throw new Error("modifiers array must contain at least one modifier");
  }

  if (!hotkey.modifiers.every((mod: any) => typeof mod === "string")) {
    throw new Error("all modifiers must be strings");
  }

  if (typeof hotkey.description !== "string") {
    throw new Error("description field must be a string");
  }

  if (typeof hotkey.mode !== "string") {
    throw new Error("mode field must be a string");
  }

  if (typeof hotkey.action !== "string") {
    throw new Error("action field must be a string");
  }
}

/**
 * Creates a structured error object
 */
function createHotkeyError(
  type: HotkeyError,
  message: string,
  details?: string,
  originalError?: Error,
): HotkeyErrorInfo {
  return {
    type,
    message,
    details,
    originalError,
  };
}

/**
 * Loads hotkeys from the registry JSON file
 */
export async function loadHotkeysFromRegistry(filePath?: string): Promise<Hotkey[]> {
  const resolvedPath = resolveRegistryPath(filePath);

  try {
    // Check if file exists and is accessible
    await fs.access(resolvedPath);
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err.code === "ENOENT") {
      throw createHotkeyError(
        HotkeyError.FILE_NOT_FOUND,
        "Hammerspoon registry.json file not found",
        `Please ensure the file exists at: ${resolvedPath}`,
        err,
      );
    } else if (err.code === "EACCES") {
      throw createHotkeyError(
        HotkeyError.FILE_NOT_FOUND,
        "Cannot access registry.json file due to permission restrictions",
        `Please check file permissions for: ${resolvedPath}`,
        err,
      );
    } else {
      throw createHotkeyError(
        HotkeyError.FILE_NOT_FOUND,
        "Cannot access registry.json file",
        `File path: ${resolvedPath}`,
        err,
      );
    }
  }

  let fileContent: string;
  try {
    fileContent = await fs.readFile(resolvedPath, "utf8");
  } catch (error) {
    throw createHotkeyError(
      HotkeyError.FILE_NOT_FOUND,
      "Failed to read registry.json file",
      `File path: ${resolvedPath}`,
      error as Error,
    );
  }

  let parsedData: any;
  try {
    parsedData = JSON.parse(fileContent);
  } catch (error) {
    throw createHotkeyError(
      HotkeyError.INVALID_JSON,
      "Invalid JSON format in registry.json file",
      "Please ensure the file contains valid JSON",
      error as Error,
    );
  }

  // Ensure the root is an array
  if (!Array.isArray(parsedData)) {
    throw createHotkeyError(
      HotkeyError.INVALID_SCHEMA,
      "JSON root must be an array of hotkey objects",
      "The registry.json file should contain an array at the root level",
    );
  }

  try {
    validateHotkeySchema(parsedData);
  } catch (error) {
    throw createHotkeyError(
      HotkeyError.INVALID_SCHEMA,
      "Invalid hotkey schema in registry.json file",
      (error as Error).message,
      error as Error,
    );
  }

  return parsedData as Hotkey[];
}
