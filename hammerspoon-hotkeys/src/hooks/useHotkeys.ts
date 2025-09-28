/**
 * Custom hook for managing Hammerspoon hotkeys data
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Hotkey, HotkeyCollection, FilteredHotkeys, HotkeyErrorInfo } from '../types';
import { loadHotkeysFromRegistry } from '../utils/fileUtils';
import { groupHotkeysByMode, filterHotkeys } from '../utils/hotkeyProcessor';

export interface UseHotkeysResult {
  hotkeys: Hotkey[];
  groupedHotkeys: HotkeyCollection;
  filteredHotkeys: FilteredHotkeys;
  isLoading: boolean;
  error: HotkeyErrorInfo | Error | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  refresh: () => void;
}

export function useHotkeys(filePath?: string): UseHotkeysResult {
  const [hotkeys, setHotkeys] = useState<Hotkey[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<HotkeyErrorInfo | Error | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadHotkeys = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const loadedHotkeys = await loadHotkeysFromRegistry(filePath);
      setHotkeys(loadedHotkeys);
    } catch (err) {
      setError(err as HotkeyErrorInfo | Error);
      setHotkeys([]);
    } finally {
      setIsLoading(false);
    }
  }, [filePath]);

  const refresh = useCallback(() => {
    loadHotkeys();
  }, [loadHotkeys]);

  useEffect(() => {
    loadHotkeys();
  }, [loadHotkeys]);

  const groupedHotkeys = useMemo(() => {
    return groupHotkeysByMode(hotkeys);
  }, [hotkeys]);

  const filteredHotkeys = useMemo(() => {
    return filterHotkeys(hotkeys, { searchQuery });
  }, [hotkeys, searchQuery]);

  return {
    hotkeys,
    groupedHotkeys,
    filteredHotkeys,
    isLoading,
    error,
    searchQuery,
    setSearchQuery,
    refresh,
  };
}
