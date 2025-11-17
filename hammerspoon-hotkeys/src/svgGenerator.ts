/**
 * SVG file generation for hotkey visualization
 */

import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";
import { environment } from "@raycast/api";

const CACHE_DIR = join(environment.supportPath, "svg-cache");

// Ensure cache directory exists
if (!existsSync(CACHE_DIR)) {
  mkdirSync(CACHE_DIR, { recursive: true });
}

/**
 * Get color hex code for modifier combination
 */
export function getColorForModifiers(modifiers: string[]): string {
  const modSet = new Set(modifiers.map((m) => m.toLowerCase()));

  // All 4 modifiers (hyper)
  if (modSet.has("cmd") && modSet.has("ctrl") && modSet.has("alt") && modSet.has("shift")) {
    return "#FF00FF"; // Magenta
  }
  // Shift + Control + Option (meh)
  if (modSet.has("shift") && modSet.has("ctrl") && modSet.has("alt") && !modSet.has("cmd")) {
    return "#A020F0"; // Purple
  }
  // Command combinations
  if (modSet.has("cmd")) {
    return "#0000FF"; // Blue
  }
  // Control combinations
  if (modSet.has("ctrl")) {
    return "#FF8800"; // Orange
  }
  // Option combinations
  if (modSet.has("alt") || modSet.has("option")) {
    return "#00FF00"; // Green
  }
  // Shift only
  if (modSet.has("shift")) {
    return "#FFFF00"; // Yellow
  }

  return "#888888"; // Gray
}

/**
 * Create SVG content with colored background
 */
function createSvgContent(text: string, color: string): string {
  const width = 800;
  const height = 450;
  const borderRadius = 20;

  // Escape text for XML
  const escapedText = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // Use a semi-transparent version of the color for the background
  const opacity = 0.15;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="${width}" height="${height}"
        fill="${color}" opacity="${opacity}" rx="${borderRadius}"/>
</svg>`;
}

/**
 * Generate and save SVG file, return file path
 */
export function generateKeySvgFile(text: string, modifiers: string[]): string {
  const color = getColorForModifiers(modifiers);

  // Create SVG content
  const svgContent = createSvgContent(text, color);

  // Create a safe filename from the text and color
  const safeText = text.replace(/[^a-zA-Z0-9]/g, "_");
  const filename = `key_${safeText}_${color.replace("#", "")}.svg`;
  const filepath = join(CACHE_DIR, filename);

  // Always regenerate to ensure latest version
  writeFileSync(filepath, svgContent, "utf-8");

  return filepath;
}
