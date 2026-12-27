import type { ArrayAction as ArrayActionType } from './index.js'
import type { ReactNode } from 'react'

import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { PopupTestRoot } from '../../../../../test/__helpers/components/PopupTestRoot/index.js'
import { PopupList } from '../Popup/index.js'
import { ArrayAction } from './index.js'
import { useRowActions } from './RowActionsContext.js'

vi.mock('../../providers/Translation/index.js', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'general:addBelow': 'Add below',
        'general:copyRow': 'Copy row',
        'general:duplicate': 'Duplicate',
        'general:moreOptions': 'More options',
        'general:moveDown': 'Move down',
        'general:moveUp': 'Move up',
        'general:pasteBelow': 'Paste below',
        'general:remove': 'Remove',
        'general:replaceRow': 'Replace row',
      }

      return translations[key] ?? key
    },
  }),
}))

const noop = () => undefined

const defaultProps: Parameters<typeof ArrayActionType>[0] = {
  addRow: noop,
  copyRow: noop,
  duplicateRow: noop,
  hasMaxRows: false,
  index: 1,
  isSortable: true,
  label: 'Slide 02',
  moveRow: noop,
  parentPath: 'slides',
  pasteData: {
    path: 'slides',
    schemaFields: [],
    type: 'array',
  },
  pasteRow: noop,
  pasteRowBelow: noop,
  path: 'slides.1',
  removeRow: noop,
  rowCount: 3,
}

function Root({ children }: { children: ReactNode }) {
  return <PopupTestRoot>{children}</PopupTestRoot>
}

test('renders custom row actions above Remove and passes row context', async () => {
  const onCustomAction = vi.fn()

  const CustomRowAction = ({
    close,
    parentPath,
    path,
    rowIndex,
  }: {
    close?: () => void
    parentPath?: string
    path?: string
    rowIndex?: number
  }) => {
    const rowActions = useRowActions()

    return (
      <PopupList.Button
        onClick={() => {
          onCustomAction({
            closeFromHook: rowActions.close,
            closeFromProps: close,
            parentPath: parentPath ?? rowActions.parentPath,
            path: path ?? rowActions.path,
            rowIndex: rowIndex ?? rowActions.rowIndex,
          })
          close?.()
        }}
      >
        Hide on live site
      </PopupList.Button>
    )
  }

  await render(
    <ArrayAction
      {...defaultProps}
      customRowActions={<CustomRowAction parentPath="slides" path="slides.1" rowIndex={1} />}
    />,
    { wrapper: Root },
  )

  await userEvent.click(page.getByRole('button', { name: 'More options: Slide 02' }))

  const customAction = page.getByRole('menuitem', { name: 'Hide on live site' })
  const removeAction = page.getByRole('menuitem', { name: 'Remove' })

  await expect.element(customAction).toBeVisible()
  await expect.element(removeAction).toBeVisible()

  const customActionElement = customAction.element()
  const removeActionElement = removeAction.element()
  expect(
    customActionElement.compareDocumentPosition(removeActionElement) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy()

  await userEvent.click(customAction)

  expect(onCustomAction).toHaveBeenCalledTimes(1)
  const call = onCustomAction.mock.calls[0]?.[0]
  expect(call?.path).toBe('slides.1')
  expect(call?.parentPath).toBe('slides')
  expect(call?.rowIndex).toBe(1)
  expect(typeof call?.closeFromProps).toBe('function')
  expect(typeof call?.closeFromHook).toBe('function')
})

test('does not render a custom action slot when none is provided', async () => {
  await render(<ArrayAction {...defaultProps} />, { wrapper: Root })

  await userEvent.click(page.getByRole('button', { name: 'More options: Slide 02' }))

  await expect.element(page.getByRole('menuitem', { name: 'Remove' })).toBeVisible()
  expect(page.getByRole('menuitem', { name: 'Hide on live site' }).elements()).toHaveLength(0)
})
