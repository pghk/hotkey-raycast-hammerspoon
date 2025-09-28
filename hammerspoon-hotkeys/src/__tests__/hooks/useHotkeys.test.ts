/**
 * Tests for useHotkeys hook - focused on hook behavior and state management
 */

import { renderHook, act } from "@testing-library/react";
import { useHotkeys } from "../../hooks/useHotkeys";

describe("useHotkeys", () => {
  describe("hook interface", () => {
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
  });

  describe("search state management", () => {
    it("should update search query", () => {
      const { result } = renderHook(() => useHotkeys());

      act(() => {
        result.current.setSearchQuery("test query");
      });

      expect(result.current.searchQuery).toBe("test query");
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

  describe("refresh functionality", () => {
    it("should provide refresh function", () => {
      const { result } = renderHook(() => useHotkeys());

      expect(typeof result.current.refresh).toBe("function");

      expect(() => {
        act(() => {
          result.current.refresh();
        });
      }).not.toThrow();
    });
  });

  describe("error handling", () => {
    it("should handle invalid file paths gracefully", () => {
      const { result } = renderHook(() => useHotkeys("/invalid/path.json"));

      // Should not crash on invalid path
      expect(result.current.hotkeys).toEqual([]);
      expect(typeof result.current.error).toBeDefined();
    });
  });
});
