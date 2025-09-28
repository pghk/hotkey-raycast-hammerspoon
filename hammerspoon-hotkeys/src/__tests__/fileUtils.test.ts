/**
 * Tests for file system utilities
 * Following TDD approach - these tests are written first before implementation
 */

import { jest } from '@jest/globals';
import { promises as fs } from 'fs';
import * as path from 'path';
import * as os from 'os';
import { loadHotkeysFromRegistry, resolveRegistryPath, validateHotkeySchema } from '../utils/fileUtils';
import { Hotkey, HotkeyError, HotkeyErrorInfo } from '../types';

// Mock the file system
jest.mock('fs', () => ({
  promises: {
    readFile: jest.fn(),
    access: jest.fn(),
  },
}));

jest.mock('os');

const mockFs = fs as jest.Mocked<typeof fs>;
const mockOs = os as jest.Mocked<typeof os>;

describe('fileUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('resolveRegistryPath', () => {
    it('should expand ~ to home directory', () => {
      mockOs.homedir.mockReturnValue('/Users/testuser');

      const result = resolveRegistryPath('~/.hammerspoon/hotkeys/registry.json');

      expect(result).toBe('/Users/testuser/.hammerspoon/hotkeys/registry.json');
    });

    it('should leave absolute paths unchanged', () => {
      const absolutePath = '/absolute/path/to/registry.json';

      const result = resolveRegistryPath(absolutePath);

      expect(result).toBe(absolutePath);
    });

    it('should handle relative paths', () => {
      const relativePath = './config/registry.json';
      const expected = path.resolve(relativePath);

      const result = resolveRegistryPath(relativePath);

      expect(result).toBe(expected);
    });

    it('should use default path when no path provided', () => {
      mockOs.homedir.mockReturnValue('/Users/testuser');

      const result = resolveRegistryPath();

      expect(result).toBe('/Users/testuser/.hammerspoon/hotkeys/registry.json');
    });
  });

  describe('validateHotkeySchema', () => {
    it('should validate correct hotkey object', () => {
      const validHotkey = {
        combo: '⌘⌥R',
        description: 'Reload Hammerspoon',
        mode: 'global',
        action: 'reload'
      };

      expect(() => validateHotkeySchema(validHotkey)).not.toThrow();
    });

    it('should throw error for missing required combo field', () => {
      const invalidHotkey = {
        description: 'Reload Hammerspoon',
        mode: 'global',
        action: 'reload'
      };

      expect(() => validateHotkeySchema(invalidHotkey)).toThrow();
    });

    it('should throw error for missing required description field', () => {
      const invalidHotkey = {
        combo: '⌘⌥R',
        mode: 'global',
        action: 'reload'
      };

      expect(() => validateHotkeySchema(invalidHotkey)).toThrow();
    });

    it('should throw error for missing required mode field', () => {
      const invalidHotkey = {
        combo: '⌘⌥R',
        description: 'Reload Hammerspoon',
        action: 'reload'
      };

      expect(() => validateHotkeySchema(invalidHotkey)).toThrow();
    });

    it('should throw error for missing required action field', () => {
      const invalidHotkey = {
        combo: '⌘⌥R',
        description: 'Reload Hammerspoon',
        mode: 'global'
      };

      expect(() => validateHotkeySchema(invalidHotkey)).toThrow();
    });

    it('should throw error for non-string combo field', () => {
      const invalidHotkey = {
        combo: 123,
        description: 'Reload Hammerspoon',
        mode: 'global',
        action: 'reload'
      };

      expect(() => validateHotkeySchema(invalidHotkey)).toThrow();
    });

    it('should allow empty description string', () => {
      const validHotkey = {
        combo: 'F1',
        description: '',
        mode: 'global',
        action: 'showHelp'
      };

      expect(() => validateHotkeySchema(validHotkey)).not.toThrow();
    });

    it('should validate array of hotkeys', () => {
      const validHotkeys = [
        {
          combo: '⌘⌥R',
          description: 'Reload Hammerspoon',
          mode: 'global',
          action: 'reload'
        },
        {
          combo: 'H',
          description: 'Left Half',
          mode: 'windowMode',
          action: 'leftHalf'
        }
      ];

      expect(() => validateHotkeySchema(validHotkeys)).not.toThrow();
    });

    it('should throw error if array contains invalid hotkey', () => {
      const invalidHotkeys = [
        {
          combo: '⌘⌥R',
          description: 'Reload Hammerspoon',
          mode: 'global',
          action: 'reload'
        },
        {
          combo: 'H',
          mode: 'windowMode',
          action: 'leftHalf'
          // missing description
        }
      ];

      expect(() => validateHotkeySchema(invalidHotkeys)).toThrow();
    });
  });

  describe('loadHotkeysFromRegistry', () => {
    it('should successfully load valid JSON file', async () => {
      const mockHotkeys = [
        {
          combo: '⌘⌥R',
          description: 'Reload Hammerspoon',
          mode: 'global',
          action: 'reload'
        }
      ];
      mockOs.homedir.mockReturnValue('/Users/testuser');
      mockFs.access.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue(JSON.stringify(mockHotkeys));

      const result = await loadHotkeysFromRegistry();

      expect(result).toEqual(mockHotkeys);
      expect(mockFs.readFile).toHaveBeenCalledWith(
        '/Users/testuser/.hammerspoon/hotkeys/registry.json',
        'utf8'
      );
    });

    it('should handle file not found with descriptive error', async () => {
      mockOs.homedir.mockReturnValue('/Users/testuser');
      const fileError = new Error('ENOENT: no such file or directory');
      (fileError as any).code = 'ENOENT';
      mockFs.access.mockRejectedValue(fileError);

      await expect(loadHotkeysFromRegistry()).rejects.toMatchObject({
        type: HotkeyError.FILE_NOT_FOUND,
        message: expect.stringContaining('registry.json file not found'),
        details: expect.stringContaining('/Users/testuser/.hammerspoon/hotkeys/registry.json'),
        originalError: fileError
      } as HotkeyErrorInfo);
    });

    it('should handle malformed JSON with descriptive error', async () => {
      mockOs.homedir.mockReturnValue('/Users/testuser');
      mockFs.access.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue('{ invalid json }');

      await expect(loadHotkeysFromRegistry()).rejects.toMatchObject({
        type: HotkeyError.INVALID_JSON,
        message: expect.stringContaining('Invalid JSON'),
        originalError: expect.any(Error)
      } as HotkeyErrorInfo);
    });

    it('should handle invalid hotkey schema with descriptive error', async () => {
      const invalidHotkeys = [
        {
          combo: '⌘⌥R',
          // missing description, mode, action
        }
      ];
      mockOs.homedir.mockReturnValue('/Users/testuser');
      mockFs.access.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue(JSON.stringify(invalidHotkeys));

      await expect(loadHotkeysFromRegistry()).rejects.toMatchObject({
        type: HotkeyError.INVALID_SCHEMA,
        message: expect.stringContaining('Invalid hotkey schema'),
        originalError: expect.any(Error)
      } as HotkeyErrorInfo);
    });

    it('should use custom file path when provided', async () => {
      const customPath = '/custom/path/hotkeys.json';
      const mockHotkeys = [
        {
          combo: 'H',
          description: 'Test',
          mode: 'global',
          action: 'test'
        }
      ];
      mockFs.access.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue(JSON.stringify(mockHotkeys));

      const result = await loadHotkeysFromRegistry(customPath);

      expect(result).toEqual(mockHotkeys);
      expect(mockFs.readFile).toHaveBeenCalledWith(customPath, 'utf8');
    });

    it('should expand tilde in custom path', async () => {
      const customPath = '~/custom/hotkeys.json';
      const mockHotkeys = [
        {
          combo: 'H',
          description: 'Test',
          mode: 'global',
          action: 'test'
        }
      ];
      mockOs.homedir.mockReturnValue('/Users/testuser');
      mockFs.access.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue(JSON.stringify(mockHotkeys));

      const result = await loadHotkeysFromRegistry(customPath);

      expect(result).toEqual(mockHotkeys);
      expect(mockFs.readFile).toHaveBeenCalledWith('/Users/testuser/custom/hotkeys.json', 'utf8');
    });

    it('should handle empty array as valid input', async () => {
      mockOs.homedir.mockReturnValue('/Users/testuser');
      mockFs.access.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue('[]');

      const result = await loadHotkeysFromRegistry();

      expect(result).toEqual([]);
    });

    it('should handle permission errors', async () => {
      mockOs.homedir.mockReturnValue('/Users/testuser');
      const permissionError = new Error('EACCES: permission denied');
      (permissionError as any).code = 'EACCES';
      mockFs.access.mockRejectedValue(permissionError);

      await expect(loadHotkeysFromRegistry()).rejects.toMatchObject({
        type: HotkeyError.FILE_NOT_FOUND,
        message: expect.stringContaining('Cannot access registry.json file'),
        originalError: permissionError
      } as HotkeyErrorInfo);
    });

    it('should handle non-array JSON root', async () => {
      mockOs.homedir.mockReturnValue('/Users/testuser');
      mockFs.access.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue('{"not": "an array"}');

      await expect(loadHotkeysFromRegistry()).rejects.toMatchObject({
        type: HotkeyError.INVALID_SCHEMA,
        message: expect.stringContaining('JSON root must be an array'),
      } as HotkeyErrorInfo);
    });
  });
});
