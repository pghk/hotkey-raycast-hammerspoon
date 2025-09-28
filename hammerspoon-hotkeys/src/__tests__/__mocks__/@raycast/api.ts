/**
 * Mock implementation of @raycast/api for testing
 */

import { ReactNode } from "react";

export const ActionPanel = {
  Section: ({ children }: { children: ReactNode }) => ({ children }),
};

export const Action = {
  OpenInBrowser: ({ title, url }: { title: string; url: string }) => ({ title, url, type: "OpenInBrowser" }),
  CopyToClipboard: ({ title, content }: { title: string; content: string }) => ({
    title,
    content,
    type: "CopyToClipboard",
  }),
};

export const List = ({
  children,
  isLoading,
  onSearchTextChange,
  searchBarPlaceholder,
  throttle,
}: {
  children: ReactNode;
  isLoading?: boolean;
  onSearchTextChange?: (text: string) => void;
  searchBarPlaceholder?: string;
  throttle?: boolean;
}) => ({
  children,
  isLoading,
  onSearchTextChange,
  searchBarPlaceholder,
  throttle,
  type: "List",
});

List.Item = ({
  title,
  subtitle,
  accessories,
  actions,
}: {
  title: string;
  subtitle?: string;
  accessories?: any[];
  actions?: any;
}) => ({
  title,
  subtitle,
  accessories,
  actions,
  type: "List.Item",
});

List.Section = ({ title, subtitle, children }: { title?: string; subtitle?: string; children: ReactNode }) => ({
  title,
  subtitle,
  children,
  type: "List.Section",
});

export const showToast = jest.fn();

export const Toast = {
  Style: {
    Success: "success",
    Failure: "failure",
  },
};

export const open = jest.fn();

export const closeMainWindow = jest.fn();

export const popToRoot = jest.fn();

export const getSelectedText = jest.fn();

export const Clipboard = {
  copy: jest.fn(),
  paste: jest.fn(),
  readText: jest.fn(),
};

export const environment = {
  isDevelopment: true,
  raycastVersion: "1.103.2",
  extensionName: "hammerspoon-hotkeys",
};
