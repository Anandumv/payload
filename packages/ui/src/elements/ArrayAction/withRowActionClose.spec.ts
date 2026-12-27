import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { withRowActionClose } from './withRowActionClose.js'

describe('withRowActionClose', () => {
  test('injects close into custom component elements', () => {
    const close = vi.fn()
    const CustomAction = (_props: { close?: () => void }) => null
    const result = withRowActionClose(React.createElement(CustomAction, {}), close)

    expect(React.isValidElement(result)).toBe(true)
    if (React.isValidElement<{ close?: () => void }>(result)) {
      expect(result.props.close).toBe(close)
    }
  })

  test('injects close into each action when multiple components are rendered', () => {
    const close = vi.fn()
    const FirstAction = (_props: { close?: () => void }) => null
    const SecondAction = (_props: { close?: () => void }) => null
    const result = withRowActionClose(
      [
        React.createElement(FirstAction, { key: 'first' }),
        React.createElement(SecondAction, { key: 'second' }),
      ],
      close,
    )

    expect(Array.isArray(result)).toBe(true)
    if (Array.isArray(result)) {
      for (const child of result) {
        expect(React.isValidElement(child)).toBe(true)
        if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
          const nested = child.props.children
          expect(React.isValidElement<{ close?: () => void }>(nested)).toBe(true)
          if (React.isValidElement<{ close?: () => void }>(nested)) {
            expect(nested.props.close).toBe(close)
          }
        }
      }
    }
  })

  test('leaves mock RSC placeholders and host elements unchanged', () => {
    const close = vi.fn()
    const hostElement = React.createElement('div', { id: 'already-rendered' })

    expect(withRowActionClose('Mock', close)).toBe('Mock')
    expect(withRowActionClose(hostElement, close)).toBe(hostElement)
  })
})
