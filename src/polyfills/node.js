/**
 * Node.js polyfills for browser environment
 * This file provides minimal implementations of Node.js built-in modules
 * required by ketcher-core
 */

// Process polyfill
if (typeof window !== 'undefined' && !window.process) {
  window.process = {
    env: {
      NODE_ENV: 'production',
      DEBUG: undefined
    },
    browser: true,
    version: 'v18.0.0',
    platform: 'browser',
    nextTick: (fn, ...args) => Promise.resolve().then(() => fn(...args))
  }
}

// Global polyfill
if (typeof window !== 'undefined' && !window.global) {
  window.global = window
}

// Assert polyfill - minimal implementation
if (typeof window !== 'undefined' && !window.assert) {
  window.assert = function assert(condition, message) {
    if (!condition) {
      throw new Error(message || 'Assertion failed')
    }
  }

  window.assert.strictEqual = function(actual, expected, message) {
    if (actual !== expected) {
      throw new Error(message || `Expected ${expected} but got ${actual}`)
    }
  }

  window.assert.deepEqual = function(actual, expected, message) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(message || 'Objects are not deeply equal')
    }
  }

  window.assert.ok = function(condition, message) {
    if (!condition) {
      throw new Error(message || 'Assertion failed')
    }
  }

  window.assert.equal = function(actual, expected, message) {
    if (actual != expected) {
      throw new Error(message || `Expected ${expected} but got ${actual}`)
    }
  }

  window.assert.throws = function(block, error, message) {
    try {
      block()
      throw new Error(message || 'Expected function to throw')
    } catch (e) {
      if (error && !(e instanceof error)) {
        throw new Error(message || 'Wrong error type thrown')
      }
    }
  }

  window.assert.doesNotThrow = function(block, message) {
    try {
      block()
    } catch (e) {
      throw new Error(message || 'Function should not throw')
    }
  }

  window.assert.fail = function(message) {
    throw new Error(message || 'Assertion failed')
  }
}

export default window.assert
export const process = window.process