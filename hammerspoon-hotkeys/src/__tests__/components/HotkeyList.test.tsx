/**
 * Tests for HotkeyList component - focused on component behavior
 */

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { jest } from "@jest/globals";
import "@testing-library/jest-dom";
import { HotkeyList } from "../../components/HotkeyList";
import { Hotkey } from "../../types";

// Minimal mock for Raycast API
jest.mock("@raycast/api", () => {
  const GridBase = ({ children, searchBarPlaceholder, onSearchTextChange, isLoading }: any) => (
    <div data-testid="hotkey-grid" data-loading={isLoading}>
      <input
        data-testid="search"
        placeholder={searchBarPlaceholder}
        onChange={(e) => onSearchTextChange?.(e.target.value)}
      />
      {children}
    </div>
  );

  GridBase.Item = ({ content, title, actions }: any) => (
    <div data-testid="hotkey-item">
      <span data-testid="content">{typeof content === "object" && content.source ? content.source : content}</span>
      <span data-testid="title">{title}</span>
      {actions}
    </div>
  );

  GridBase.Section = ({ title, children }: any) => (
    <div data-testid="section">
      <h3>{title}</h3>
      {children}
    </div>
  );

  GridBase.EmptyView = ({ title, description, actions }: any) => (
    <div data-testid="empty-view">
      <h2>{title}</h2>
      <p>{description}</p>
      {actions}
    </div>
  );

  return {
    Grid: GridBase,
    ActionPanel: ({ children }: any) => <div>{children}</div>,
    Action: ({ title, onAction }: any) => <button onClick={onAction}>{title}</button>,
    Icon: {
      Globe: "globe",
      Window: "window",
      Text: "text",
      Circle: "circle",
      ExclamationMark: "exclamation",
      Info: "info",
      Play: "play",
      Clipboard: "clipboard",
      Code: "code",
      ArrowClockwise: "arrow-clockwise",
    },
    Color: {
      Blue: "blue",
      Purple: "purple",
      Green: "green",
      SecondaryText: "secondary",
    },
    Clipboard: { copy: jest.fn() },
  };
});

describe("HotkeyList", () => {
  const sampleHotkeys: Hotkey[] = [
    { key: "R", modifiers: ["cmd", "alt"], description: "Reload", mode: "global", action: "reload" },
    { key: "H", modifiers: ["shift"], description: "Left Half", mode: "windowMode", action: "leftHalf" },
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

  describe("hotkey display", () => {
    it("should display hotkeys grouped by mode", () => {
      render(<HotkeyList {...defaultProps} />);

      expect(screen.getByText("Global")).toBeInTheDocument();
      expect(screen.getByText("Window Mode")).toBeInTheDocument();
      expect(screen.getByText("Reload")).toBeInTheDocument();
      expect(screen.getByText("Left Half")).toBeInTheDocument();
    });

    it("should display formatted key combinations", () => {
      render(<HotkeyList {...defaultProps} />);

      const items = screen.getAllByTestId("content");
      // Check that SVG file paths are generated
      expect(items[0].textContent).toContain(".svg");
      expect(items[1].textContent).toContain(".svg");

      // Check the filenames contain references to the keys
      expect(items[0].textContent).toContain("_R_"); // Part of "⌘ ⌥ R"
      expect(items[1].textContent).toContain("_H_"); // Part of "⇧ H"
    });
  });

  describe("user interactions", () => {
    it("should handle search input", () => {
      render(<HotkeyList {...defaultProps} />);

      const searchInput = screen.getByTestId("search");
      fireEvent.change(searchInput, { target: { value: "reload" } });

      expect(defaultProps.onSearchChange).toHaveBeenCalledWith("reload");
    });

    it("should trigger hotkey actions", () => {
      render(<HotkeyList {...defaultProps} />);

      const triggerButton = screen.getAllByText("Trigger Hotkey")[0];
      fireEvent.click(triggerButton);

      expect(defaultProps.onTriggerHotkey).toHaveBeenCalledWith(sampleHotkeys[0]);
    });
  });

  describe("error states", () => {
    it("should display error message", () => {
      render(<HotkeyList {...defaultProps} error="Test error" />);

      expect(screen.getByText("Error Loading Hotkeys")).toBeInTheDocument();
      expect(screen.getByText("Test error")).toBeInTheDocument();
    });

    it("should provide refresh option on error", () => {
      render(<HotkeyList {...defaultProps} error="Test error" />);

      const refreshButton = screen.getByText("Refresh");
      fireEvent.click(refreshButton);

      expect(defaultProps.onRefresh).toHaveBeenCalled();
    });
  });

  describe("empty states", () => {
    it("should show empty message when no hotkeys", () => {
      render(<HotkeyList {...defaultProps} hotkeys={[]} />);

      expect(screen.getByText("No Hotkeys Found")).toBeInTheDocument();
    });

    it("should show loading state", () => {
      render(<HotkeyList {...defaultProps} isLoading={true} />);

      const grid = screen.getByTestId("hotkey-grid");
      expect(grid).toHaveAttribute("data-loading", "true");
    });
  });
});
