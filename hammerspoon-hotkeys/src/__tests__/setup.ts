/**
 * Jest setup file for Hammerspoon Hotkeys extension tests
 */

// Global test setup
beforeEach(() => {
  // Clear all mocks before each test
  jest.clearAllMocks();
});

// Global test utilities
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeValidHotkey(): R;
      toMatchHotkeySchema(): R;
    }
  }
}

// Custom Jest matchers
expect.extend({
  toBeValidHotkey(received: any) {
    const isValid =
      typeof received === "object" &&
      received !== null &&
      typeof received.combo === "string" &&
      typeof received.description === "string" &&
      typeof received.mode === "string" &&
      typeof received.action === "string" &&
      received.combo.length > 0 &&
      received.description.length >= 0 && // Allow empty descriptions
      received.mode.length > 0 &&
      received.action.length > 0;

    return {
      message: () => `expected ${JSON.stringify(received)} to be a valid hotkey object`,
      pass: isValid,
    };
  },

  toMatchHotkeySchema(received: any[]) {
    if (!Array.isArray(received)) {
      return {
        message: () => `expected an array, got ${typeof received}`,
        pass: false,
      };
    }

    const allValid = received.every((hotkey) => {
      return (
        typeof hotkey === "object" &&
        hotkey !== null &&
        typeof hotkey.combo === "string" &&
        typeof hotkey.description === "string" &&
        typeof hotkey.mode === "string" &&
        typeof hotkey.action === "string"
      );
    });

    return {
      message: () => `expected all items in array to match hotkey schema`,
      pass: allValid,
    };
  },
});

// Test timeout
jest.setTimeout(10000);
