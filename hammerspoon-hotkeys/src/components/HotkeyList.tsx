/**
 * HotkeyList component for displaying and managing Hammerspoon hotkeys
 */

import React, { useState, useCallback, useMemo } from 'react';
import { List, ActionPanel, Action, Icon } from '@raycast/api';
import { Hotkey } from '../types';
import { groupHotkeysByMode, formatKeyCombo } from '../utils/hotkeyProcessor';

interface HotkeyListProps {
  hotkeys: Hotkey[];
  isLoading: boolean;
  error: string | null;
  onTriggerHotkey: (hotkey: Hotkey) => void;
  onRefresh: () => void;
  onSearchChange?: (query: string) => void;
}

export function HotkeyList({
  hotkeys,
  isLoading,
  error,
  onTriggerHotkey,
  onRefresh,
  onSearchChange,
}: HotkeyListProps) {
  const [searchText, setSearchText] = useState('');

  const handleSearchTextChange = useCallback((text: string) => {
    setSearchText(text);
    onSearchChange?.(text);
  }, [onSearchChange]);

  const groupedHotkeys = useMemo(() => {
    return groupHotkeysByMode(hotkeys);
  }, [hotkeys]);

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'global':
        return Icon.Globe;
      case 'windowMode':
        return Icon.Window;
      case 'textMode':
        return Icon.Text;
      default:
        return Icon.Circle;
    }
  };

  const getModeName = (mode: string) => {
    switch (mode) {
      case 'global':
        return 'Global';
      case 'windowMode':
        return 'Window Mode';
      case 'textMode':
        return 'Text Mode';
      default:
        return mode.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    }
  };

  const sortedModes = useMemo(() => {
    const modes = Object.keys(groupedHotkeys.byMode);
    return modes.sort((a, b) => {
      if (a === 'global') return -1;
      if (b === 'global') return 1;
      return a.localeCompare(b);
    });
  }, [groupedHotkeys]);

  if (error) {
    return (
      <List isLoading={false}>
        <List.EmptyView
          icon={Icon.ExclamationMark}
          title="Error Loading Hotkeys"
          description={error}
          actions={
            <ActionPanel>
              <Action
                title="Refresh"
                icon={Icon.ArrowClockwise}
                onAction={onRefresh}
              />
            </ActionPanel>
          }
        />
      </List>
    );
  }

  if (!isLoading && hotkeys.length === 0) {
    return (
      <List isLoading={false}>
        <List.EmptyView
          icon={Icon.Info}
          title="No Hotkeys Found"
          description="No hotkeys match your search criteria or the registry file is empty."
          actions={
            <ActionPanel>
              <Action
                title="Refresh"
                icon={Icon.ArrowClockwise}
                onAction={onRefresh}
              />
            </ActionPanel>
          }
        />
      </List>
    );
  }

  return (
    <List
      isLoading={isLoading}
      searchBarPlaceholder="Search hotkeys by combo, description, or action..."
      onSearchTextChange={handleSearchTextChange}
    >
      {sortedModes.map((mode) => (
        <List.Section key={mode} title={getModeName(mode)}>
          {groupedHotkeys.byMode[mode].map((hotkey, index) => (
            <List.Item
              key={`${mode}-${index}`}
              icon={getModeIcon(mode)}
              title={hotkey.description}
              subtitle={hotkey.mode}
              accessories={[
                {
                  text: formatKeyCombo(hotkey.combo),
                  tooltip: `Key combination: ${hotkey.combo}`,
                },
              ]}
              actions={
                <ActionPanel>
                  <Action
                    title="Trigger Hotkey"
                    icon={Icon.Play}
                    onAction={() => onTriggerHotkey(hotkey)}
                  />
                  <Action
                    title="Copy Combo"
                    icon={Icon.Clipboard}
                    onAction={() => {
                      // This would copy to clipboard in real Raycast
                      console.log(`Copied: ${hotkey.combo}`);
                    }}
                  />
                  <Action
                    title="Copy Action"
                    icon={Icon.Code}
                    onAction={() => {
                      // This would copy to clipboard in real Raycast
                      console.log(`Copied: ${hotkey.action}`);
                    }}
                  />
                </ActionPanel>
              }
            />
          ))}
        </List.Section>
      ))}
    </List>
  );
}
