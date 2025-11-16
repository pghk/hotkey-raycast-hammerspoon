/**
 * HotkeyList component for displaying and managing Hammerspoon hotkeys
 */

import React, { useCallback, useMemo } from "react";
import { Grid, ActionPanel, Action, Icon, Clipboard, Color } from "@raycast/api";
import { Hotkey } from "../types";
import { groupHotkeysByMode } from "../hotkeyFiltering";
import { formatKeyCombo } from "../hotkeyFormatting";

interface HotkeyListProps {
  hotkeys: Hotkey[];
  isLoading: boolean;
  error: string | null;
  onTriggerHotkey: (hotkey: Hotkey) => void;
  onRefresh: () => void;
  onSearchChange?: (query: string) => void;
}

export function HotkeyList({ hotkeys, isLoading, error, onTriggerHotkey, onRefresh, onSearchChange }: HotkeyListProps) {
  const handleSearchTextChange = useCallback(
    (text: string) => {
      onSearchChange?.(text);
    },
    [onSearchChange],
  );

  const groupedHotkeys = useMemo(() => {
    return groupHotkeysByMode(hotkeys);
  }, [hotkeys]);

  const getModeIcon = (mode: string): Icon => {
    switch (mode) {
      case "global":
        return Icon.Globe;
      case "windowMode":
        return Icon.Window;
      case "textMode":
        return Icon.Text;
      default:
        return Icon.Circle;
    }
  };

  const getModeColor = (mode: string): Color => {
    switch (mode) {
      case "global":
        return Color.Blue;
      case "windowMode":
        return Color.Purple;
      case "textMode":
        return Color.Green;
      default:
        return Color.SecondaryText;
    }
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

  if (error) {
    return (
      <Grid columns={4} isLoading={false}>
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
      <Grid columns={4} isLoading={false}>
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

  return (
    <Grid
      columns={4}
      isLoading={isLoading}
      searchBarPlaceholder="Search hotkeys by combo, description, keywords, or action..."
      onSearchTextChange={handleSearchTextChange}
      filtering={false}
    >
      {sortedModes.map((mode) => (
        <Grid.Section
          aspectRatio="16/9"
          key={mode}
          title={getModeName(mode)}
          subtitle={`${groupedHotkeys.byMode[mode].length} hotkeys`}
        >
          {groupedHotkeys.byMode[mode].map((hotkey, index) => (
            <Grid.Item
              key={`${mode}-${index}`}
              content={{ source: getModeIcon(mode), tintColor: getModeColor(mode) }}
              title={formatKeyCombo(hotkey.key, hotkey.modifiers)}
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
          ))}
        </Grid.Section>
      ))}
    </Grid>
  );
}
