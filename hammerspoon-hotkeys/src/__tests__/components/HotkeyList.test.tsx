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
  Action: ({ title, onAction }: any) => <button onClick={onAction}>{title}</button>,
  Icon: {},
  Clipboard: { copy: jest.fn() },
}));

// Add nested components
const mockList = require("@raycast/api").List;
mockList.Item = ({ title, subtitle, accessories, actions }: any) => (
  <div data-testid="hotkey-item">
    <span data-testid="title">{title}</span>
    <span data-testid="subtitle">{subtitle}</span>
    {accessories?.[0] && <span data-testid="combo">{accessories[0].text}</span>}
    {actions}
  </div>
);
mockList.Section = ({ title, children }: any) => (
  <div data-testid="section">
    <h3>{title}</h3>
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

      expect(screen.getByText("⌘ ⌥ R")).toBeInTheDocument();
      expect(screen.getByText("⇧ H")).toBeInTheDocument();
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

      const list = screen.getByTestId("hotkey-list");
      expect(list).toHaveAttribute("data-loading", "true");
    });
  });
});
