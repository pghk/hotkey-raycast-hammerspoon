/**
 * Tests for useHotkeys custom hook
 * Following TDD approach - these tests are written first before implementation
 */

import { renderHook, waitFor, act } from "@testing-library/react";
import { jest } from "@jest/globals";
import { useHotkeys } from "../../hooks/useHotkeys";
import { Hotkey, HotkeyError } from "../../types";
import * as fileUtils from "../../utils/fileUtils";
import * as hotkeyProcessor from "../../utils/hotkeyProcessor";

// Mock the utility modules
jest.mock("../../utils/fileUtils");
jest.mock("../../utils/hotkeyProcessor");

const mockFileUtils = fileUtils as jest.Mocked<typeof fileUtils>;
const mockHotkeyProcessor = hotkeyProcessor as jest.Mocked<typeof hotkeyProcessor>;

describe("useHotkeys", () => {
  const mockHotkeys: Hotkey[] = [
    {
      combo: "⌘⌥R",
      description: "Reload Hammerspoon",
      mode: "global",
      action: "reload",
    },
    {
      combo: "H",
      description: "Left Half",
      mode: "windowMode",
      action: "leftHalf",
    },
    {
      combo: "E",
      description: "Expand Email",
      mode: "textMode",
      action: "expandEmail",
    },
  ];

  const mockGroupedHotkeys = {
    byMode: {
      global: [mockHotkeys[0]],
      windowMode: [mockHotkeys[1]],
      textMode: [mockHotkeys[2]],
    },
    all: mockHotkeys,
    count: 3,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Default successful mock implementations
    mockFileUtils.loadHotkeysFromRegistry.mockResolvedValue(mockHotkeys);
    mockHotkeyProcessor.groupHotkeysByMode.mockImplementation((hotkeys) => {
      if (hotkeys.length === 0) {
        return { byMode: {}, all: [], count: 0 };
      }
      return mockGroupedHotkeys;
    });
    mockHotkeyProcessor.filterHotkeys.mockImplementation((hotkeys, filter) => ({
      hotkeys,
      count: hotkeys.length,
      appliedFilter: filter,
    }));
  });

  describe("Initial state", () => {
    it("should start with loading state", () => {
      const { result } = renderHook(() => useHotkeys());

      expect(result.current.isLoading).toBe(true);
      expect(result.current.hotkeys).toEqual([]);
      expect(result.current.groupedHotkeys.count).toBe(0);
      expect(result.current.error).toBeNull();
    });

    it("should start with empty search query", () => {
      const { result } = renderHook(() => useHotkeys());

      expect(result.current.searchQuery).toBe("");
      expect(result.current.filteredHotkeys.count).toBe(0);
    });

    it("should use default file path when none provided", () => {
      renderHook(() => useHotkeys());

      expect(mockFileUtils.loadHotkeysFromRegistry).toHaveBeenCalledWith(undefined);
    });

    it("should use custom file path when provided", () => {
      const customPath = "/custom/path/hotkeys.json";
      renderHook(() => useHotkeys(customPath));

      expect(mockFileUtils.loadHotkeysFromRegistry).toHaveBeenCalledWith(customPath);
    });
  });

  describe("Data loading", () => {
    it("should load hotkeys on mount", async () => {
      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.hotkeys).toEqual(mockHotkeys);
      expect(result.current.groupedHotkeys).toEqual(mockGroupedHotkeys);
      expect(result.current.error).toBeNull();
    });

    it("should handle successful data loading", async () => {
      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(mockFileUtils.loadHotkeysFromRegistry).toHaveBeenCalledTimes(1);
      expect(mockHotkeyProcessor.groupHotkeysByMode).toHaveBeenCalledWith(mockHotkeys);
      expect(result.current.hotkeys).toHaveLength(3);
    });

    it("should handle empty hotkeys array", async () => {
      mockFileUtils.loadHotkeysFromRegistry.mockResolvedValue([]);
      mockHotkeyProcessor.groupHotkeysByMode.mockReturnValue({
        byMode: {},
        all: [],
        count: 0,
      });

      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.hotkeys).toEqual([]);
      expect(result.current.groupedHotkeys.count).toBe(0);
      expect(result.current.error).toBeNull();
    });
  });

  describe("Error handling", () => {
    it("should handle file not found gracefully", async () => {
      const fileNotFoundError = {
        type: HotkeyError.FILE_NOT_FOUND,
        message: "Registry file not found",
        details: "Please ensure the file exists",
      };

      mockFileUtils.loadHotkeysFromRegistry.mockRejectedValue(fileNotFoundError);

      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.error).toEqual(fileNotFoundError);
      expect(result.current.hotkeys).toEqual([]);
      expect(result.current.groupedHotkeys.count).toBe(0);
    });

    it("should handle invalid JSON gracefully", async () => {
      const invalidJsonError = {
        type: HotkeyError.INVALID_JSON,
        message: "Invalid JSON format",
        details: "Please check the file format",
      };

      mockFileUtils.loadHotkeysFromRegistry.mockRejectedValue(invalidJsonError);

      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.error).toEqual(invalidJsonError);
      expect(result.current.hotkeys).toEqual([]);
    });

    it("should handle schema validation errors", async () => {
      const schemaError = {
        type: HotkeyError.INVALID_SCHEMA,
        message: "Invalid hotkey schema",
        details: "Missing required fields",
      };

      mockFileUtils.loadHotkeysFromRegistry.mockRejectedValue(schemaError);

      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.error).toEqual(schemaError);
    });

    it("should handle unexpected errors gracefully", async () => {
      const unexpectedError = new Error("Unexpected error");
      mockFileUtils.loadHotkeysFromRegistry.mockRejectedValue(unexpectedError);

      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.error).toEqual(unexpectedError);
      expect(result.current.hotkeys).toEqual([]);
    });
  });

  describe("Search functionality", () => {
    it("should filter hotkeys based on search query", async () => {
      const filteredResult = {
        hotkeys: [mockHotkeys[0]], // Only reload hotkey
        count: 1,
        appliedFilter: { searchQuery: "reload" },
      };

      mockHotkeyProcessor.filterHotkeys.mockReturnValue(filteredResult);

      const { result } = renderHook(() => useHotkeys());

      // Wait for initial load
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Update search query
      act(() => {
        result.current.setSearchQuery("reload");
      });

      expect(result.current.searchQuery).toBe("reload");
      expect(mockHotkeyProcessor.filterHotkeys).toHaveBeenCalledWith(mockHotkeys, { searchQuery: "reload" });
      expect(result.current.filteredHotkeys).toEqual(filteredResult);
    });

    it("should return all hotkeys when search query is empty", async () => {
      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.filteredHotkeys.hotkeys).toEqual(mockHotkeys);
      expect(result.current.filteredHotkeys.count).toBe(3);
    });

    it("should handle search query changes immediately", async () => {
      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // First search
      act(() => {
        result.current.setSearchQuery("window");
      });
      expect(result.current.searchQuery).toBe("window");

      // Second search
      act(() => {
        result.current.setSearchQuery("text");
      });
      expect(result.current.searchQuery).toBe("text");

      expect(mockHotkeyProcessor.filterHotkeys).toHaveBeenCalledWith(mockHotkeys, { searchQuery: "text" });
    });
  });

  describe("Refresh functionality", () => {
    it("should reload data when refresh is called", async () => {
      const { result } = renderHook(() => useHotkeys());

      // Wait for initial load
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Clear previous calls
      jest.clearAllMocks();

      // Trigger refresh
      act(() => {
        act(() => {
          result.current.refresh();
        });
      });

      expect(result.current.isLoading).toBe(true);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(mockFileUtils.loadHotkeysFromRegistry).toHaveBeenCalledTimes(1);
    });

    it("should clear previous error state on refresh", async () => {
      // First load with error
      mockFileUtils.loadHotkeysFromRegistry.mockRejectedValueOnce(new Error("First error"));

      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.error).toBeTruthy();
      });

      // Mock successful refresh
      mockFileUtils.loadHotkeysFromRegistry.mockResolvedValue(mockHotkeys);

      result.current.refresh();

      await waitFor(() => {
        expect(result.current.error).toBeNull();
        expect(result.current.hotkeys).toEqual(mockHotkeys);
      });
    });

    it("should preserve search query during refresh", async () => {
      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Set search query
      act(() => {
        result.current.setSearchQuery("reload");
      });
      expect(result.current.searchQuery).toBe("reload");

      // Refresh
      act(() => {
        result.current.refresh();
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Search query should be preserved
      expect(result.current.searchQuery).toBe("reload");
    });
  });

  describe("Memoization and performance", () => {
    it("should memoize grouped hotkeys based on raw hotkeys", async () => {
      const { result, rerender } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const firstGroupedHotkeys = result.current.groupedHotkeys;
      const callCount = mockHotkeyProcessor.groupHotkeysByMode.mock.calls.length;

      // Rerender without changing hotkeys
      rerender();

      expect(result.current.groupedHotkeys).toBe(firstGroupedHotkeys);
      expect(mockHotkeyProcessor.groupHotkeysByMode).toHaveBeenCalledTimes(callCount);
    });

    it("should memoize filtered hotkeys based on search query", async () => {
      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Set search query
      act(() => {
        result.current.setSearchQuery("reload");
      });
      const firstFilteredHotkeys = result.current.filteredHotkeys;

      // Set same search query again
      act(() => {
        result.current.setSearchQuery("reload");
      });

      expect(result.current.filteredHotkeys).toBe(firstFilteredHotkeys);
    });

    it("should update memoized values when dependencies change", async () => {
      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const firstGroupedHotkeys = result.current.groupedHotkeys;

      // Trigger refresh with new data
      const newHotkeys = [
        ...mockHotkeys,
        {
          combo: "N",
          description: "New Hotkey",
          mode: "global",
          action: "new",
        },
      ];

      mockFileUtils.loadHotkeysFromRegistry.mockResolvedValue(newHotkeys);
      mockHotkeyProcessor.groupHotkeysByMode.mockReturnValue({
        ...mockGroupedHotkeys,
        all: newHotkeys,
        count: 4,
      });

      act(() => {
        result.current.refresh();
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.groupedHotkeys).not.toBe(firstGroupedHotkeys);
      expect(result.current.groupedHotkeys.count).toBe(4);
    });
  });

  describe("Loading states", () => {
    it("should return proper loading states during data fetch", async () => {
      let resolveLoad: (value: Hotkey[]) => void;
      const loadPromise = new Promise<Hotkey[]>((resolve) => {
        resolveLoad = resolve;
      });

      mockFileUtils.loadHotkeysFromRegistry.mockReturnValue(loadPromise);

      const { result } = renderHook(() => useHotkeys());

      // Should be loading initially
      expect(result.current.isLoading).toBe(true);
      expect(result.current.error).toBeNull();
      expect(result.current.hotkeys).toEqual([]);

      // Resolve the promise
      resolveLoad!(mockHotkeys);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.hotkeys).toEqual(mockHotkeys);
      expect(result.current.error).toBeNull();
    });

    it("should handle concurrent refresh calls gracefully", async () => {
      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Trigger multiple refreshes
      act(() => {
        result.current.refresh();
        result.current.refresh();
        result.current.refresh();
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Should complete successfully
      expect(result.current.hotkeys).toEqual(mockHotkeys);
      expect(result.current.error).toBeNull();
    });
  });

  describe("Return value structure", () => {
    it("should return all required properties", async () => {
      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current).toHaveProperty("hotkeys");
      expect(result.current).toHaveProperty("groupedHotkeys");
      expect(result.current).toHaveProperty("filteredHotkeys");
      expect(result.current).toHaveProperty("isLoading");
      expect(result.current).toHaveProperty("error");
      expect(result.current).toHaveProperty("searchQuery");
      expect(result.current).toHaveProperty("setSearchQuery");
      expect(result.current).toHaveProperty("refresh");
    });

    it("should have correct types for return values", async () => {
      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(Array.isArray(result.current.hotkeys)).toBe(true);
      expect(typeof result.current.groupedHotkeys).toBe("object");
      expect(typeof result.current.filteredHotkeys).toBe("object");
      expect(typeof result.current.isLoading).toBe("boolean");
      expect(typeof result.current.searchQuery).toBe("string");
      expect(typeof result.current.setSearchQuery).toBe("function");
      expect(typeof result.current.refresh).toBe("function");
    });
  });
});
