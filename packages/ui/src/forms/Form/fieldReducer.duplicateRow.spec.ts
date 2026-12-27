import type { FormState } from 'payload'
import type React from 'react'

import { describe, expect, test } from 'vitest'

import { fieldReducer } from './fieldReducer.js'

const DummyReactComponent: React.ReactNode = {
  // @ts-expect-error - can ignore, needs to satisfy `typeof value.$$typeof === 'symbol'`
  type: 'div',
  $$typeof: Symbol.for('react.element'),
  key: null,
  props: {},
}

describe('fieldReducer DUPLICATE_ROW', () => {
  test('copies row custom components, including RowActions, onto the duplicated row', () => {
    const state: FormState = {
      items: {
        rows: [
          {
            customComponents: {
              RowActions: DummyReactComponent,
              RowLabel: DummyReactComponent,
            },
            id: 'row-1',
          },
        ],
        value: 1,
      },
      'items.0.id': {
        initialValue: 'row-1',
        value: 'row-1',
      },
      'items.0.title': {
        initialValue: 'First',
        value: 'First',
      },
    }

    const nextState = fieldReducer(state, {
      path: 'items',
      rowIndex: 0,
      type: 'DUPLICATE_ROW',
    })

    expect(nextState.items?.rows).toHaveLength(2)
    expect(nextState.items?.rows?.[1]?.customComponents?.RowLabel).toBe(DummyReactComponent)
    expect(nextState.items?.rows?.[1]?.customComponents?.RowActions).toBe(DummyReactComponent)
  })
})
