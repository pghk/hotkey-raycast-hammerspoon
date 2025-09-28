/**
 * Component logic tests for HotkeyList
 * Focus on component behavior and user interactions without over-mocking
 */

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { jest } from "@jest/globals";
import "@testing-library/jest-dom";
import { HotkeyList } from "../../components/HotkeyList";
import { Hotkey } from "../../types";

// Minimal mock - just enough to prevent import errors
jest.mock("@raycast/api", () => ({
  List: ({ children, searchBarPlaceholder, onSearchTextChange, isLoading }: any) => (
    <div data-testid="hotkey-list" data-loading={isLoading}>
      <input
        data-testid="search"
        placeholder={searchBarPlaceholder}
        onChange={(e) => onSearchTextChange?.(e.target.value)}
      />
      {children}
    </div>
  ),
  ActionPanel: ({ children }: any) => <div>{children}</div>,
  Action: ({ title, onAction }: any) => (
    <button data-testid="action" onClick={onAction}>
      {title}
    </button>
  ),
  Icon: {},
}));

// Add nested components after the mock
const mockList = require("@raycast/api").List;
mockList.Item = ({ title, subtitle, accessories, actions }: any) => (
  <div data-testid="hotkey-item" data-title={title} data-subtitle={subtitle}>
    <span data-testid="title">{title}</span>
    <span data-testid="subtitle">{subtitle}</span>
    {accessories?.[0] && <span data-testid="combo">{accessories[0].text}</span>}
    {actions}
  </div>
);
mockList.Section = ({ title, children }: any) => (
  <div data-testid="section">
    <h3 data-testid="section-title">{title}</h3>
    {children}
  </div>
);
mockList.EmptyView = ({ title, description, actions }: any) => (
  <div data-testid="empty-view">
    <h2>{title}</h2>
    <p>{description}</p>
    {actions}
  </div>
);

describe("HotkeyList Component Logic", () => {
  const sampleHotkeys: Hotkey[] = [
    { key: "R", modifiers: ["cmd", "alt"], description: "Reload Hammerspoon", mode: "global", action: "reload" },
    { key: "C", modifiers: ["cmd", "alt"], description: "Open Console", mode: "global", action: "console" },
    { key: "H", modifiers: ["shift"], description: "Left Half", mode: "windowMode", action: "leftHalf" },
    { key: "L", modifiers: ["shift"], description: "Right Half", mode: "windowMode", action: "rightHalf" },
  ];

  const defaultProps = {
    hotkeys: sampleHotkeys,
    isLoading: false,
    error: null,
    onTriggerHotkey: jest.fn(),
    onRefresh: jest.fn(),
    onSearchChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("When component receives hotkey data", () => {
    it("should organize hotkeys by mode", () => {
      render(<HotkeyList {...defaultProps} />);

      // Verify mode sections are present
      expect(screen.getByText("Global")).toBeInTheDocument();
      expect(screen.getByText("Window Mode")).toBeInTheDocument();

      // Verify hotkey content is displayed
      expect(screen.getByText("Reload Hammerspoon")).toBeInTheDocument();
      expect(screen.getByText("Left Half")).toBeInTheDocument();
    });

    it("should display key combinations", () => {
      render(<HotkeyList {...defaultProps} />);

      // Look for key combinations in the document
      expect(screen.getByText("⌘ ⌥ R")).toBeInTheDocument();
      expect(screen.getByText("⇧ H")).toBeInTheDocument();
    });

    it("should prioritize Global mode first", () => {
      render(<HotkeyList {...defaultProps} />);

      const sections = screen.getAllByTestId("section-title");
      expect(sections[0]).toHaveTextContent("Global");
    });
  });

  describe("When handling user search input", () => {
    it("should notify parent of search changes", () => {
      render(<HotkeyList {...defaultProps} />);

      const searchInput = screen.getByTestId("search");
      fireEvent.change(searchInput, { target: { value: "reload" } });

      expect(defaultProps.onSearchChange).toHaveBeenCalledWith("reload");
    });

    it("should provide appropriate search placeholder", () => {
      render(<HotkeyList {...defaultProps} />);

      const searchInput = screen.getByTestId("search");
      expect(searchInput).toHaveAttribute("placeholder", expect.stringContaining("Search hotkeys"));
    });
  });

  describe("When handling user actions", () => {
    it("should provide trigger functionality for each hotkey", () => {
      render(<HotkeyList {...defaultProps} />);

      const triggerButtons = screen.getAllByText("Trigger Hotkey");
      expect(triggerButtons).toHaveLength(sampleHotkeys.length);
    });

    it("should call trigger callback when user activates hotkey", () => {
      render(<HotkeyList {...defaultProps} />);

      const triggerButtons = screen.getAllByText("Trigger Hotkey");
      fireEvent.click(triggerButtons[0]);

      expect(defaultProps.onTriggerHotkey).toHaveBeenCalledWith(
        expect.objectContaining({
          key: expect.any(String),
          modifiers: expect.any(Array),
          description: expect.any(String),
          mode: expect.any(String),
          action: expect.any(String),
        }),
      );
    });

    it("should provide additional hotkey actions", () => {
      render(<HotkeyList {...defaultProps} />);

      expect(screen.getAllByText("Copy Combo")).toHaveLength(sampleHotkeys.length);
      expect(screen.getAllByText("Copy Action")).toHaveLength(sampleHotkeys.length);
    });
  });

  describe("When handling loading states", () => {
    it("should indicate loading state to user", () => {
      render(<HotkeyList {...defaultProps} isLoading={true} />);

      const list = screen.getByTestId("hotkey-list");
      expect(list).toHaveAttribute("data-loading", "true");
    });

    it("should show content when loading completes", () => {
      render(<HotkeyList {...defaultProps} isLoading={false} />);

      expect(screen.getByText("Reload Hammerspoon")).toBeInTheDocument();
    });
  });

  describe("When handling error states", () => {
    it("should communicate errors to user", () => {
      const errorMessage = "Unable to load hotkey configuration";
      render(<HotkeyList {...defaultProps} error={errorMessage} />);

      expect(screen.getByText("Error Loading Hotkeys")).toBeInTheDocument();
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    it("should provide recovery option when errors occur", () => {
      render(<HotkeyList {...defaultProps} error="Connection failed" />);

      const refreshButton = screen.getByText("Refresh");
      fireEvent.click(refreshButton);

      expect(defaultProps.onRefresh).toHaveBeenCalled();
    });
  });

  describe("When no hotkeys are available", () => {
    it("should inform user about empty state", () => {
      render(<HotkeyList {...defaultProps} hotkeys={[]} />);

      expect(screen.getByText("No Hotkeys Found")).toBeInTheDocument();
      expect(screen.getByText(/no hotkeys match your search/i)).toBeInTheDocument();
    });

    it("should provide refresh option in empty state", () => {
      render(<HotkeyList {...defaultProps} hotkeys={[]} />);

      const refreshButton = screen.getByText("Refresh");
      expect(refreshButton).toBeInTheDocument();
    });
  });

  describe("Component performance characteristics", () => {
    it("should handle large datasets efficiently", () => {
      const manyHotkeys = Array.from({ length: 100 }, (_, i) => ({
        key: `${i}`,
        modifiers: ["cmd"] as [string, ...string[]],
        description: `Action ${i}`,
        mode: i % 2 === 0 ? "global" : "windowMode",
        action: `action${i}`,
      }));

      const startTime = performance.now();
      render(<HotkeyList {...defaultProps} hotkeys={manyHotkeys} />);
      const renderTime = performance.now() - startTime;

      expect(renderTime).toBeLessThan(100); // Should render quickly
      expect(screen.getAllByTestId("hotkey-item")).toHaveLength(100);
    });
  });

  describe("User experience features", () => {
    it("should display mode context for each hotkey", () => {
      render(<HotkeyList {...defaultProps} />);

      // Mode information should be visible
      expect(screen.getAllByText("global")).toHaveLength(2);
      expect(screen.getAllByText("windowMode")).toHaveLength(2);
    });

    it("should organize content in logical sections", () => {
      render(<HotkeyList {...defaultProps} />);

      const sections = screen.getAllByTestId("section");
      expect(sections.length).toBeGreaterThan(1);

      const sectionTitles = screen.getAllByTestId("section-title");
      expect(sectionTitles).toHaveLength(2);
    });
  });
});
