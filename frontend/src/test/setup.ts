import '@testing-library/jest-dom'
import { vi, beforeEach } from 'vitest'

// ResizeObserver is used by Radix UI components
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// matchMedia is not in jsdom
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Clipboard API - configurable: true allows userEvent.setup() to redefine it
Object.defineProperty(navigator, 'clipboard', {
  writable: true,
  configurable: true,
  value: { writeText: vi.fn().mockResolvedValue(undefined) },
})

// Suppress Radix UI pointer events warning in jsdom
beforeEach(() => {
  Object.defineProperty(window, 'PointerEvent', {
    writable: true,
    value: class PointerEvent extends MouseEvent {},
  })
})
