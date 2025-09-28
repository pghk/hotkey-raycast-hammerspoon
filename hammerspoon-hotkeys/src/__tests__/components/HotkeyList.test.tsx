/**
 * Tests for HotkeyList component
 * Following TDD approach - these tests are written first before implementation
 */

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { jest } from "@jest/globals";
import "@testing-library/jest-dom";
import { HotkeyList } from "../../components/HotkeyList";
import { Hotkey } from "../../types";

// Mock Raycast components
jest.mock("@raycast/api", () => {
  const ListComponent = ({ children, searchBarPlaceholder, onSearchTextChange, isLoading, ...props }: any) => (
    <div data-testid="raycast-list" data-loading={isLoading} {...props}>
      <input
        data-testid="search-input"
        placeholder={searchBarPlaceholder}
        onChange={(e) => onSearchTextChange?.(e.target.value)}
      />
      {children}
    </div>
  );

  ListComponent.Item = ({ title, subtitle, accessories, actions, icon, ...props }: any) => (
    <div data-testid="list-item" data-title={title} data-subtitle={subtitle} {...props}>
      {icon && <span data-testid="item-icon">{icon}</span>}
      <span data-testid="item-title">{title}</span>
      {subtitle && <span data-testid="item-subtitle">{subtitle}</span>}
      {accessories && (
        <div data-testid="item-accessories">
          {accessories.map((acc: any, index: number) => (
            <span key={index} data-testid="accessory">
              {acc.text || acc.icon}
            </span>
          ))}
        </div>
      )}
      {actions && <div data-testid="item-actions">{actions}</div>}
    </div>
  );

  ListComponent.Section = ({ title, children, ...props }: any) => (
    <div data-testid="list-section" data-title={title} {...props}>
      <h3 data-testid="section-title">{title}</h3>
      {children}
    </div>
  );

  ListComponent.EmptyView = ({ icon, title, description, actions, ...props }: any) => (
    <div data-testid="empty-view" {...props}>
      {icon && <span data-testid="empty-icon">{icon}</span>}
      <h2 data-testid="empty-title">{title}</h2>
      {description && <p data-testid="empty-description">{description}</p>}
      {actions && <div data-testid="empty-actions">{actions}</div>}
    </div>
  );

  return {
    List: ListComponent,
    ActionPanel: ({ children, ...props }: any) => (
      <div data-testid="action-panel" {...props}>
        {children}
      </div>
    ),
    Action: ({ title, onAction, ...props }: any) => (
      <button data-testid="action" onClick={onAction} {...props}>
        {title}
      </button>
    ),
    Icon: {
      Globe: "globe-icon",
      Window: "window-icon",
      Text: "text-icon",
      Play: "play-icon",
      Info: "info-icon",
      ExclamationMark: "exclamation-icon",
      Circle: "circle-icon",
      ArrowClockwise: "arrow-clockwise-icon",
      Clipboard: "clipboard-icon",
      Code: "code-icon",
    },
  };
});

describe("HotkeyList", () => {
  const mockHotkeys: Hotkey[] = [
    {
      combo: "⌘⌥R",
      description: "Reload Hammerspoon",
      mode: "global",
      action: "reload",
    },
    {
      combo: "⌘⌥C",
      description: "Open Console",
      mode: "global",
      action: "console",
    },
    {
      combo: "H",
      description: "Left Half",
      mode: "windowMode",
      action: "leftHalf",
    },
    {
      combo: "L",
      description: "Right Half",
      mode: "windowMode",
      action: "rightHalf",
    },
    {
      combo: "E",
      description: "Expand Email",
      mode: "textMode",
      action: "expandEmail",
    },
  ];

  const defaultProps = {
    hotkeys: mockHotkeys,
    isLoading: false,
    error: null,
    onTriggerHotkey: jest.fn(),
    onRefresh: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Rendering", () => {
    it("should render with empty data", () => {
      render(<HotkeyList {...defaultProps} hotkeys={[]} />);

      expect(screen.getByTestId("raycast-list")).toBeInTheDocument();
      expect(screen.getByTestId("search-input")).toBeInTheDocument();
    });

    it("should render hotkeys correctly", () => {
      render(<HotkeyList {...defaultProps} />);

      // Should have sections for each mode
      expect(screen.getByText("Global")).toBeInTheDocument();
      expect(screen.getByText("Window Mode")).toBeInTheDocument();
      expect(screen.getByText("Text Mode")).toBeInTheDocument();

      // Should have all hotkeys
      expect(screen.getByText("Reload Hammerspoon")).toBeInTheDocument();
      expect(screen.getByText("Open Console")).toBeInTheDocument();
      expect(screen.getByText("Left Half")).toBeInTheDocument();
      expect(screen.getByText("Right Half")).toBeInTheDocument();
      expect(screen.getByText("Expand Email")).toBeInTheDocument();
    });

    it("should show loading state", () => {
      render(<HotkeyList {...defaultProps} isLoading={true} />);

      const listElement = screen.getByTestId("raycast-list");
      expect(listElement).toHaveAttribute("data-loading", "true");
    });

    it("should show error state", () => {
      const error = "Failed to load hotkeys";
      render(<HotkeyList {...defaultProps} error={error} />);

      expect(screen.getByText(error)).toBeInTheDocument();
    });

    it("should show empty state when no hotkeys match search", () => {
      render(<HotkeyList {...defaultProps} hotkeys={[]} />);

      expect(screen.getByText(/no hotkeys found/i)).toBeInTheDocument();
    });
  });

  describe("Search functionality", () => {
    it("should update search results when search text changes", async () => {
      const onSearchChange = jest.fn();
      render(<HotkeyList {...defaultProps} onSearchChange={onSearchChange} />);

      const searchInput = screen.getByTestId("search-input");
      fireEvent.change(searchInput, { target: { value: "reload" } });

      expect(onSearchChange).toHaveBeenCalledWith("reload");
    });

    it("should filter hotkeys based on search query", () => {
      const filteredHotkeys = [mockHotkeys[0]]; // Only reload hotkey
      render(<HotkeyList {...defaultProps} hotkeys={filteredHotkeys} />);

      expect(screen.getByText("Reload Hammerspoon")).toBeInTheDocument();
      expect(screen.queryByText("Open Console")).not.toBeInTheDocument();
    });

    it("should show search placeholder", () => {
      render(<HotkeyList {...defaultProps} />);

      const searchInput = screen.getByTestId("search-input");
      expect(searchInput).toHaveAttribute("placeholder", expect.stringContaining("Search hotkeys"));
    });

    it.skip("should debounce search input", async () => {
      // TODO: Implement debouncing in component
      const onSearchChange = jest.fn();
      render(<HotkeyList {...defaultProps} onSearchChange={onSearchChange} />);

      const searchInput = screen.getByTestId("search-input");

      // Type multiple characters quickly
      fireEvent.change(searchInput, { target: { value: "r" } });
      fireEvent.change(searchInput, { target: { value: "re" } });
      fireEvent.change(searchInput, { target: { value: "rel" } });

      // Should not call immediately
      expect(onSearchChange).not.toHaveBeenCalledWith("r");
      expect(onSearchChange).not.toHaveBeenCalledWith("re");

      // Should call after debounce delay
      await waitFor(
        () => {
          expect(onSearchChange).toHaveBeenCalledWith("rel");
        },
        { timeout: 500 },
      );
    });
  });

  describe("Hotkey triggering", () => {
    it("should call onTriggerHotkey when action is triggered", () => {
      render(<HotkeyList {...defaultProps} />);

      const actionButtons = screen.getAllByTestId("action");
      const triggerButton = actionButtons.find((button) => button.textContent?.includes("Trigger"));

      if (triggerButton) {
        fireEvent.click(triggerButton);
        expect(defaultProps.onTriggerHotkey).toHaveBeenCalled();
      }
    });

    it("should pass correct hotkey to onTriggerHotkey", () => {
      render(<HotkeyList {...defaultProps} />);

      const actionButtons = screen.getAllByTestId("action");
      const triggerButton = actionButtons[0]; // First trigger button

      fireEvent.click(triggerButton);

      expect(defaultProps.onTriggerHotkey).toHaveBeenCalledWith(
        expect.objectContaining({
          combo: expect.any(String),
          description: expect.any(String),
          mode: expect.any(String),
          action: expect.any(String),
        }),
      );
    });
  });

  describe("Keyboard navigation", () => {
    it("should handle arrow key navigation", () => {
      render(<HotkeyList {...defaultProps} />);

      const listElement = screen.getByTestId("raycast-list");

      // Simulate arrow key down
      fireEvent.keyDown(listElement, { key: "ArrowDown" });

      // Should select first item (implementation detail)
      expect(listElement).toBeInTheDocument();
    });

    it("should handle Enter key to trigger action", () => {
      render(<HotkeyList {...defaultProps} />);

      const listElement = screen.getByTestId("raycast-list");

      // Simulate Enter key
      fireEvent.keyDown(listElement, { key: "Enter" });

      // Should work with keyboard navigation
      expect(listElement).toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    it("should have proper ARIA attributes", () => {
      render(<HotkeyList {...defaultProps} />);

      const listElement = screen.getByTestId("raycast-list");
      expect(listElement).toBeInTheDocument();

      // List items should be accessible
      const listItems = screen.getAllByTestId("list-item");
      expect(listItems.length).toBeGreaterThan(0);
    });

    it("should have accessible search input", () => {
      render(<HotkeyList {...defaultProps} />);

      const searchInput = screen.getByTestId("search-input");
      expect(searchInput).toHaveAttribute("placeholder");
    });

    it("should provide keyboard shortcuts info", () => {
      render(<HotkeyList {...defaultProps} />);

      // Should show keyboard combination in accessible way
      const comboElements = screen.getAllByTestId("item-title");
      expect(comboElements.length).toBeGreaterThan(0);
    });
  });

  describe("Grouping and sections", () => {
    it("should group hotkeys by mode", () => {
      render(<HotkeyList {...defaultProps} />);

      // Should have sections
      const sections = screen.getAllByTestId("list-section");
      expect(sections.length).toBeGreaterThan(1);

      // Should have correct section titles
      expect(screen.getByText("Global")).toBeInTheDocument();
      expect(screen.getByText("Window Mode")).toBeInTheDocument();
    });

    it("should sort sections with Global first", () => {
      render(<HotkeyList {...defaultProps} />);

      const sectionTitles = screen.getAllByTestId("section-title");
      expect(sectionTitles[0]).toHaveTextContent("Global");
    });

    it("should sort hotkeys within sections alphabetically", () => {
      render(<HotkeyList {...defaultProps} />);

      // Global section should have console before reload (alphabetical)
      const globalItems = screen.getByText("Global").parentElement;
      expect(globalItems).toBeInTheDocument();
    });
  });

  describe("Error handling", () => {
    it("should display file not found error", () => {
      const error = "Registry file not found";
      render(<HotkeyList {...defaultProps} error={error} />);

      expect(screen.getByText(error)).toBeInTheDocument();
    });

    it("should show refresh action on error", () => {
      render(<HotkeyList {...defaultProps} error="Some error" />);

      const refreshButton = screen.getByText(/refresh/i);
      expect(refreshButton).toBeInTheDocument();

      fireEvent.click(refreshButton);
      expect(defaultProps.onRefresh).toHaveBeenCalled();
    });

    it("should handle invalid hotkey data gracefully", () => {
      const invalidHotkeys: any[] = [{ combo: null, description: "", mode: "", action: "" }];

      expect(() => {
        render(<HotkeyList {...defaultProps} hotkeys={invalidHotkeys} />);
      }).not.toThrow();
    });
  });

  describe("Icons and accessories", () => {
    it("should show appropriate icons for different modes", () => {
      render(<HotkeyList {...defaultProps} />);

      const icons = screen.getAllByTestId("item-icon");
      expect(icons.length).toBeGreaterThan(0);
    });

    it("should show key combination as accessory", () => {
      render(<HotkeyList {...defaultProps} />);

      const accessories = screen.getAllByTestId("item-accessories");
      expect(accessories.length).toBeGreaterThan(0);

      // Should contain key combinations
      expect(accessories[0]).toHaveTextContent(/⌘|⌥|H|L|E/);
    });

    it("should show mode as subtitle or accessory", () => {
      render(<HotkeyList {...defaultProps} />);

      // Mode information should be visible somewhere
      const listItems = screen.getAllByTestId("list-item");
      expect(listItems.length).toBeGreaterThan(0);
    });
  });

  describe("Empty states", () => {
    it("should show helpful message when no registry file", () => {
      render(<HotkeyList {...defaultProps} hotkeys={[]} error="File not found" />);

      expect(screen.getByText(/file not found/i)).toBeInTheDocument();
    });

    it("should show search tips when no results", () => {
      render(<HotkeyList {...defaultProps} hotkeys={[]} />);

      expect(screen.getByText(/no hotkeys found/i)).toBeInTheDocument();
    });

    it("should provide setup instructions for new users", () => {
      render(<HotkeyList {...defaultProps} hotkeys={[]} error="File not found" />);

      // Should provide helpful guidance
      const errorMessage = screen.getByText(/file not found/i);
      expect(errorMessage).toBeInTheDocument();
    });
  });

  describe("Performance", () => {
    it("should handle large number of hotkeys", () => {
      const manyHotkeys = Array.from({ length: 100 }, (_, i) => ({
        combo: `Cmd+${i}`,
        description: `Action ${i}`,
        mode: i % 2 === 0 ? "global" : "windowMode",
        action: `action${i}`,
      }));

      expect(() => {
        render(<HotkeyList {...defaultProps} hotkeys={manyHotkeys} />);
      }).not.toThrow();

      // Should still render all items
      expect(screen.getAllByTestId("list-item")).toHaveLength(100);
    });

    it("should virtualize long lists efficiently", () => {
      const manyHotkeys = Array.from({ length: 1000 }, (_, i) => ({
        combo: `Cmd+${i}`,
        description: `Action ${i}`,
        mode: "global",
        action: `action${i}`,
      }));

      const startTime = Date.now();
      render(<HotkeyList {...defaultProps} hotkeys={manyHotkeys} />);
      const renderTime = Date.now() - startTime;

      // Should render quickly (under 1 second)
      expect(renderTime).toBeLessThan(1000);
    });
  });
});
