/**
 * Mock implementation of @raycast/utils for testing
 */

export const useFetch = jest.fn(() => ({
  data: null,
  isLoading: false,
  error: null,
  revalidate: jest.fn(),
}));

export const usePromise = jest.fn(() => ({
  data: null,
  isLoading: false,
  error: null,
  revalidate: jest.fn(),
}));

export const useExec = jest.fn(() => ({
  data: null,
  isLoading: false,
  error: null,
  revalidate: jest.fn(),
}));

export const useSQL = jest.fn(() => ({
  data: null,
  isLoading: false,
  error: null,
  revalidate: jest.fn(),
}));

export const useCachedState = jest.fn((initialValue: any) => {
  const [state, setState] = React.useState(initialValue);
  return [state, setState];
});

export const useCachedPromise = jest.fn(() => ({
  data: null,
  isLoading: false,
  error: null,
  revalidate: jest.fn(),
}));

export const useLocalStorage = jest.fn((key: string, initialValue: any) => {
  const [state, setState] = React.useState(initialValue);
  return [state, setState];
});

// Mock React for the hooks
const React = {
  useState: jest.fn((initialValue: any) => [initialValue, jest.fn()]),
};
