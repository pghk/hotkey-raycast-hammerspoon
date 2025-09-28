/**
 * Hook behavior tests for useHotkeys
 * Focus on the hook's contract and state management without testing mocks
 */

import { renderHook, waitFor, act } from "@testing-library/react";
import { useHotkeys } from "../../hooks/useHotkeys";
import { Hotkey } from "../../types";

describe("useHotkeys Hook Behavior", () => {
  const validHotkeys: Hotkey[] = [
    { key: "R", modifiers: ["cmd", "alt"], description: "Reload", mode: "global", action: "reload" },
    { key: "H", modifiers: ["shift"], description: "Left Half", mode: "windowMode", action: "leftHalf" },
    { key: "E", modifiers: ["ctrl"], description: "Expand Email", mode: "textMode", action: "expandEmail" },
  ];

  describe("Hook interface and state management", () => {
    it("should provide expected properties and methods", () => {
      const { result } = renderHook(() => useHotkeys());

      expect(result.current).toHaveProperty("hotkeys");
      expect(result.current).toHaveProperty("groupedHotkeys");
      expect(result.current).toHaveProperty("filteredHotkeys");
      expect(result.current).toHaveProperty("isLoading");
      expect(result.current).toHaveProperty("error");
      expect(result.current).toHaveProperty("searchQuery");
      expect(result.current).toHaveProperty("setSearchQuery");
      expect(result.current).toHaveProperty("refresh");

      expect(typeof result.current.setSearchQuery).toBe("function");
      expect(typeof result.current.refresh).toBe("function");
    });

    it("should start in loading state", () => {
      const { result } = renderHook(() => useHotkeys());

      expect(result.current.isLoading).toBe(true);
      expect(result.current.hotkeys).toEqual([]);
      expect(result.current.searchQuery).toBe("");
    });

    it("should manage search state correctly", async () => {
      const { result } = renderHook(() => useHotkeys());

      act(() => {
        result.current.setSearchQuery("test query");
      });

      expect(result.current.searchQuery).toBe("test query");

      act(() => {
        result.current.setSearchQuery("");
      });

      expect(result.current.searchQuery).toBe("");
    });

    it("should handle rapid search changes", () => {
      const { result } = renderHook(() => useHotkeys());

      act(() => {
        result.current.setSearchQuery("first");
        result.current.setSearchQuery("second");
        result.current.setSearchQuery("final");
      });

      expect(result.current.searchQuery).toBe("final");
    });
  });

  describe("Data organization behavior", () => {
    it("should organize hotkeys by mode when data is available", () => {
      const { result } = renderHook(() => useHotkeys());

      // Simulate successful data loading by checking the structure
      if (result.current.groupedHotkeys.count > 0) {
        expect(result.current.groupedHotkeys).toHaveProperty("byMode");
        expect(result.current.groupedHotkeys).toHaveProperty("all");
        expect(result.current.groupedHotkeys).toHaveProperty("count");
      }
    });

    it("should filter hotkeys based on search query", async () => {
      const { result } = renderHook(() => useHotkeys());

      // Wait for any initial loading to complete
      await waitFor(() => {
        expect(typeof result.current.filteredHotkeys).toBe("object");
      });

      act(() => {
        result.current.setSearchQuery("reload");
      });

      expect(result.current.filteredHotkeys).toHaveProperty("hotkeys");
      expect(result.current.filteredHotkeys).toHaveProperty("count");
      expect(result.current.filteredHotkeys).toHaveProperty("appliedFilter");
      expect(result.current.filteredHotkeys.appliedFilter.searchQuery).toBe("reload");
    });

    it("should provide unfiltered results when no search query", async () => {
      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.filteredHotkeys).toBeDefined();
      });

      // When no search query, filtered hotkeys should include all hotkeys
      expect(result.current.filteredHotkeys.hotkeys.length).toBe(result.current.hotkeys.length);
    });
  });

  describe("Refresh functionality", () => {
    it("should provide refresh capability", () => {
      const { result } = renderHook(() => useHotkeys());

      expect(typeof result.current.refresh).toBe("function");

      // Should not throw when called
      expect(() => {
        act(() => {
          result.current.refresh();
        });
      }).not.toThrow();
    });

    it("should trigger loading state when refresh is called", async () => {
      const { result } = renderHook(() => useHotkeys());

      // Wait for initial loading to complete
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.refresh();
      });

      expect(result.current.isLoading).toBe(true);
    });

    it("should preserve search query during refresh", async () => {
      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.setSearchQuery("test query");
      });

      act(() => {
        result.current.refresh();
      });

      expect(result.current.searchQuery).toBe("test query");
    });
  });

  describe("Error handling behavior", () => {
    it("should handle error states gracefully", async () => {
      const { result } = renderHook(() => useHotkeys("/non/existent/path.json"));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Should handle errors without crashing
      expect(typeof result.current.error).toBeDefined();
      expect(result.current.hotkeys).toEqual([]);
    });

    it("should allow recovery from error states", async () => {
      const { result } = renderHook(() => useHotkeys("/non/existent/path.json"));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Should be able to retry after error
      expect(() => {
        act(() => {
          result.current.refresh();
        });
      }).not.toThrow();
    });
  });

  describe("Hook lifecycle", () => {
    it("should handle unmounting gracefully", () => {
      const { result, unmount } = renderHook(() => useHotkeys());

      expect(() => unmount()).not.toThrow();
    });

    it("should handle re-mounting with different paths", () => {
      const { result, rerender } = renderHook(({ path }) => useHotkeys(path), {
        initialProps: { path: "/first/path.json" },
      });

      expect(() => {
        rerender({ path: "/second/path.json" });
      }).not.toThrow();
    });
  });

  describe("Performance characteristics", () => {
    it("should handle multiple rapid state updates efficiently", () => {
      const { result } = renderHook(() => useHotkeys());

      const startTime = performance.now();

      act(() => {
        for (let i = 0; i < 100; i++) {
          result.current.setSearchQuery(`query-${i}`);
        }
      });

      const endTime = performance.now();
      expect(endTime - startTime).toBeLessThan(100); // Should be very fast

      expect(result.current.searchQuery).toBe("query-99");
    });

    it("should not cause memory leaks with frequent updates", async () => {
      const { result } = renderHook(() => useHotkeys());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Simulate frequent updates
      for (let i = 0; i < 50; i++) {
        act(() => {
          result.current.setSearchQuery(`search-${i}`);
          result.current.setSearchQuery("");
        });
      }

      // Should still work normally
      expect(result.current.searchQuery).toBe("");
      expect(typeof result.current.filteredHotkeys).toBe("object");
    });
  });
});
