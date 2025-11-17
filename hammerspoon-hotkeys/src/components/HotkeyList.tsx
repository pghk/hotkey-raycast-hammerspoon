/**
 * HotkeyList component for displaying and managing Hammerspoon hotkeys
 */

import React, { useCallback, useMemo } from "react";
import { Grid, ActionPanel, Action, Icon, Clipboard, Color } from "@raycast/api";
import { Hotkey } from "../types";
import { groupHotkeysByMode } from "../hotkeyFiltering";
import { formatKeyCombo, formatModifiers } from "../hotkeyFormatting";
import { getColorForModifiers } from "../svgGenerator";

interface HotkeyListProps {
  hotkeys: Hotkey[];
  isLoading: boolean;
  error: string | null;
  onTriggerHotkey: (hotkey: Hotkey) => void;
  onRefresh: () => void;
  onSearchChange?: (query: string) => void;
}

export function HotkeyList({ hotkeys, isLoading, error, onTriggerHotkey, onRefresh, onSearchChange }: HotkeyListProps) {
  const [searchText, setSearchText] = React.useState("");

  const handleSearchTextChange = useCallback(
    (text: string) => {
      setSearchText(text);
      onSearchChange?.(text);
    },
    [onSearchChange],
  );

  const groupedHotkeys = useMemo(() => {
    return groupHotkeysByMode(hotkeys);
  }, [hotkeys]);

  // Keyboard layout mapping - only for specific keys that should be positioned
  const keyboardLayout: Record<string, { row: number; col: number }> = {
    // Top row (YUIOP)
    Y: { row: 0, col: 0 },
    U: { row: 0, col: 1 },
    I: { row: 0, col: 2 },
    O: { row: 0, col: 3 },
    P: { row: 0, col: 4 },
    // Home row (HJKL)
    H: { row: 1, col: 0 },
    J: { row: 1, col: 1 },
    K: { row: 1, col: 2 },
    L: { row: 1, col: 3 },
  };

  const getModeName = (mode: string) => {
    switch (mode) {
      case "global":
        return "Global";
      case "windowMode":
        return "Window Mode";
      case "textMode":
        return "Text Mode";
      default:
        return mode.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase());
    }
  };

  const sortedModes = useMemo(() => {
    const modes = Object.keys(groupedHotkeys.byMode);
    return modes.sort((a, b) => {
      if (a === "global") return -1;
      if (b === "global") return 1;
      return a.localeCompare(b);
    });
  }, [groupedHotkeys]);

  const getIconForModifiers = (modifiers: string[]): { source: Icon; tintColor: Color } => {
    const colorHex = getColorForModifiers(modifiers);

    // Map hex colors to Raycast Color enum
    let tintColor: Color;
    switch (colorHex) {
      case "#FF00FF": // Magenta (Hyper)
        tintColor = Color.Magenta;
        break;
      case "#A020F0": // Purple (Meh)
        tintColor = Color.Purple;
        break;
      case "#0000FF": // Blue (Cmd)
        tintColor = Color.Blue;
        break;
      case "#FF8800": // Orange (Ctrl)
        tintColor = Color.Orange;
        break;
      case "#00FF00": // Green (Option)
        tintColor = Color.Green;
        break;
      case "#FFFF00": // Yellow (Shift)
        tintColor = Color.Yellow;
        break;
      default:
        tintColor = Color.SecondaryText;
    }

    return { source: Icon.Dot, tintColor };
  };

  if (error) {
    return (
      <Grid columns={5} isLoading={false}>
        <Grid.EmptyView
          icon={Icon.ExclamationMark}
          title="Error Loading Hotkeys"
          description={error}
          actions={
            <ActionPanel>
              <Action title="Refresh" icon={Icon.ArrowClockwise} onAction={onRefresh} />
            </ActionPanel>
          }
        />
      </Grid>
    );
  }

  if (!isLoading && hotkeys.length === 0) {
    return (
      <Grid columns={5} isLoading={false}>
        <Grid.EmptyView
          icon={Icon.Info}
          title="No Hotkeys Found"
          description="No hotkeys match your search criteria or the registry file is empty."
          actions={
            <ActionPanel>
              <Action title="Refresh" icon={Icon.ArrowClockwise} onAction={onRefresh} />
            </ActionPanel>
          }
        />
      </Grid>
    );
  }

  // Create grid items with proper positioning
  const createGridItemsForMode = (mode: string, modeHotkeys: Hotkey[]) => {
    // If searching, don't use keyboard layout - just show matching items
    if (searchText.trim()) {
      return modeHotkeys.map((hotkey, index) => {
        const key = formatKeyCombo(hotkey.key, hotkey.modifiers);
        const modifierSymbols = formatModifiers(hotkey.modifiers);
        const icon = getIconForModifiers(hotkey.modifiers);
        return (
          <Grid.Item
            key={`${mode}-${index}`}
            content={icon}
            title={`${modifierSymbols} ${key}`}
            subtitle={hotkey.description}
            keywords={hotkey.keywords}
            actions={
              <ActionPanel>
                <Action title="Trigger Hotkey" icon={Icon.Play} onAction={() => onTriggerHotkey(hotkey)} />
                <Action
                  title="Copy Combo"
                  icon={Icon.Clipboard}
                  onAction={() => Clipboard.copy(formatKeyCombo(hotkey.key, hotkey.modifiers))}
                />
                <Action title="Copy Action" icon={Icon.Code} onAction={() => Clipboard.copy(hotkey.action)} />
                <Action
                  title="Refresh"
                  icon={Icon.ArrowClockwise}
                  onAction={onRefresh}
                  shortcut={{ modifiers: ["cmd"], key: "r" }}
                />
              </ActionPanel>
            }
          />
        );
      });
    }

    // Build positioned layout and collect other hotkeys
    // Group by modifier combination, then by key position
    const modifierGroups = new Map<string, Map<string, Hotkey>>(); // modifiers -> (row-col -> hotkey)
    const otherHotkeys: Hotkey[] = [];

    modeHotkeys.forEach((hotkey) => {
      const key = hotkey.key.toUpperCase();
      const position = keyboardLayout[key];
      if (position) {
        // Normalize modifier names and sort
        const normalizedMods = hotkey.modifiers
          .map((m) => m.toLowerCase())
          .map((m) => (m === "option" ? "alt" : m)) // normalize option to alt
          .sort();
        const modKey = normalizedMods.join("+");

        if (!modifierGroups.has(modKey)) {
          modifierGroups.set(modKey, new Map());
        }
        const posKey = `${position.row}-${position.col}`;
        modifierGroups.get(modKey)!.set(posKey, hotkey);
      } else {
        otherHotkeys.push(hotkey);
      }
    });

    // Create grid items
    const items: JSX.Element[] = [];

    // Add positioned hotkeys - each modifier group gets its own rows
    if (modifierGroups.size > 0) {
      // Define priority order for modifier combinations
      const modifierPriority = (modKey: string): number => {
        // Hyper (all 4) should come first
        if (modKey.includes("alt") && modKey.includes("cmd") && modKey.includes("ctrl") && modKey.includes("shift")) {
          return 0;
        }
        // Meh (ctrl+alt+shift, no cmd) should come second
        if (modKey.includes("alt") && modKey.includes("ctrl") && modKey.includes("shift") && !modKey.includes("cmd")) {
          return 1;
        }
        // Then cmd combinations
        if (modKey.includes("cmd")) return 2;
        // Then ctrl combinations
        if (modKey.includes("ctrl")) return 3;
        // Then alt/option combinations
        if (modKey.includes("alt")) return 4;
        // Then shift only
        if (modKey.includes("shift")) return 5;
        // Everything else
        return 6;
      };

      // Sort modifier groups by priority, then alphabetically within same priority
      const sortedModGroups = Array.from(modifierGroups.entries()).sort((a, b) => {
        const priorityA = modifierPriority(a[0]);
        const priorityB = modifierPriority(b[0]);
        if (priorityA !== priorityB) {
          return priorityA - priorityB;
        }
        return a[0].localeCompare(b[0]);
      });

      // Find the global max dimensions across all modifier groups
      let globalMaxRow = 0;
      modifierGroups.forEach((positionedMap) => {
        const positions = Array.from(positionedMap.keys()).map((k) => {
          const [row, col] = k.split("-").map(Number);
          return { row, col };
        });
        const maxRow = Math.max(...positions.map((p) => p.row));
        globalMaxRow = Math.max(globalMaxRow, maxRow);
      });
      // Always use full width (col 0-4 = 5 columns) to match Grid columns setting
      const globalMaxCol = 4;

      sortedModGroups.forEach(([modKey, positionedMap]) => {
        // Check which rows have at least one hotkey in this group
        const rowsWithHotkeys = new Set<number>();
        positionedMap.forEach((_, posKey) => {
          const [row] = posKey.split("-").map(Number);
          rowsWithHotkeys.add(row);
        });

        // Use global dimensions so all groups align
        for (let row = 0; row <= globalMaxRow; row++) {
          // Skip rows that have no hotkeys in this group
          if (!rowsWithHotkeys.has(row)) {
            continue;
          }

          for (let col = 0; col <= globalMaxCol; col++) {
            const posKey = `${row}-${col}`;
            const hotkey = positionedMap.get(posKey);
            if (hotkey) {
              const key = formatKeyCombo(hotkey.key, hotkey.modifiers);
              const modifierSymbols = formatModifiers(hotkey.modifiers);
              const icon = getIconForModifiers(hotkey.modifiers);

              items.push(
                <Grid.Item
                  key={`${mode}-${modKey}-${row}-${col}`}
                  content={icon}
                  title={`${modifierSymbols} ${key}`}
                  subtitle={hotkey.description}
                  keywords={hotkey.keywords}
                  actions={
                    <ActionPanel>
                      <Action title="Trigger Hotkey" icon={Icon.Play} onAction={() => onTriggerHotkey(hotkey)} />
                      <Action
                        title="Copy Combo"
                        icon={Icon.Clipboard}
                        onAction={() => Clipboard.copy(formatKeyCombo(hotkey.key, hotkey.modifiers))}
                      />
                      <Action title="Copy Action" icon={Icon.Code} onAction={() => Clipboard.copy(hotkey.action)} />
                      <Action
                        title="Refresh"
                        icon={Icon.ArrowClockwise}
                        onAction={onRefresh}
                        shortcut={{ modifiers: ["cmd"], key: "r" }}
                      />
                    </ActionPanel>
                  }
                />,
              );
            } else {
              // Empty placeholder - only within the positioned grid
              items.push(<Grid.Item key={`${mode}-${modKey}-empty-${row}-${col}`} title="" />);
            }
          }
        }
      });
    }

    // Add other hotkeys after the positioned ones
    otherHotkeys.forEach((hotkey, index) => {
      const key = formatKeyCombo(hotkey.key, hotkey.modifiers);
      const modifierSymbols = formatModifiers(hotkey.modifiers);
      const icon = getIconForModifiers(hotkey.modifiers);
      items.push(
        <Grid.Item
          key={`${mode}-other-${index}`}
          content={icon}
          title={`${modifierSymbols} ${key}`}
          subtitle={hotkey.description}
          keywords={hotkey.keywords}
          actions={
            <ActionPanel>
              <Action title="Trigger Hotkey" icon={Icon.Play} onAction={() => onTriggerHotkey(hotkey)} />
              <Action
                title="Copy Combo"
                icon={Icon.Clipboard}
                onAction={() => Clipboard.copy(formatKeyCombo(hotkey.key, hotkey.modifiers))}
              />
              <Action title="Copy Action" icon={Icon.Code} onAction={() => Clipboard.copy(hotkey.action)} />
              <Action
                title="Refresh"
                icon={Icon.ArrowClockwise}
                onAction={onRefresh}
                shortcut={{ modifiers: ["cmd"], key: "r" }}
              />
            </ActionPanel>
          }
        />,
      );
    });

    return items;
  };

  return (
    <Grid
      columns={5}
      isLoading={isLoading}
      searchBarPlaceholder="Search hotkeys by combo, description, keywords, or action..."
      onSearchTextChange={handleSearchTextChange}
      filtering={false}
      aspectRatio="16/9"
    >
      {sortedModes.map((mode) => (
        <Grid.Section key={mode} title={getModeName(mode)} subtitle={`${groupedHotkeys.byMode[mode].length} hotkeys`}>
          {createGridItemsForMode(mode, groupedHotkeys.byMode[mode])}
        </Grid.Section>
      ))}
    </Grid>
  );
}
