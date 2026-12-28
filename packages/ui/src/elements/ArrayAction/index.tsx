'use client'
import React from 'react'

import type { ClipboardPasteEligibilityArgs } from '../ClipboardAction/types.js'

import { ArrowIcon } from '../../icons/Arrow/index.js'
import { CopyIcon } from '../../icons/Copy/index.js'
import { DuplicateIcon } from '../../icons/Duplicate/index.js'
import { PlusIcon } from '../../icons/Plus/index.js'
import { SwapIcon } from '../../icons/Swap/index.js'
import { XIcon } from '../../icons/X/index.js'
import { useTranslation } from '../../providers/Translation/index.js'
import { useCanPasteClipboard } from '../ClipboardAction/useCanPasteClipboard.js'
import { MoreButton } from '../MoreButton/index.js'
import { Popup, PopupList } from '../Popup/index.js'
import { RowActionsProvider } from './RowActionsContext.js'
import { withRowActionClose } from './withRowActionClose.js'
import './index.css'

const baseClass = 'array-actions'

export type Props = {
  addRow: (current: number, blockType?: string) => Promise<void> | void
  blockType?: string
  copyRow: (index: number) => void
  customRowActions?: React.ReactNode
  duplicateRow: (current: number) => void
  hasMaxRows: boolean
  index: number
  isSortable?: boolean
  label: string
  moveRow: (from: number, to: number) => void
  parentPath: string
  pasteData: ClipboardPasteEligibilityArgs
  pasteRow: (index: number) => void
  pasteRowBelow: (index: number) => void
  path: string
  removeRow: (index: number) => void
  rowCount: number
}

export const ArrayAction: React.FC<Props> = ({
  addRow,
  blockType,
  copyRow,
  customRowActions,
  duplicateRow,
  hasMaxRows,
  index,
  isSortable,
  label,
  moveRow,
  parentPath,
  pasteData,
  pasteRow,
  pasteRowBelow,
  path,
  removeRow,
  rowCount,
}) => {
  const { t } = useTranslation()

  const { canPaste, refresh } = useCanPasteClipboard(pasteData)

  return (
    <Popup
      button={<MoreButton aria-label={`${t('general:moreOptions')}: ${label}`} />}
      buttonClassName={`${baseClass}__button`}
      buttonType="custom"
      caret={false}
      className={baseClass}
      horizontalAlign="right"
      onToggleOpen={(active) => {
        if (active) {
          refresh()
        }
      }}
      popupType="menu"
      render={({ close }) => {
        return (
          <PopupList.MenuItem>
            {isSortable && index !== 0 && (
              <PopupList.Button
                className={`${baseClass}__action ${baseClass}__move-up`}
                icon={<ArrowIcon direction="up" size={24} />}
                onClick={() => {
                  moveRow(index, index - 1)
                  close()
                }}
              >
                {t('general:moveUp')}
              </PopupList.Button>
            )}
            {isSortable && index < rowCount - 1 && (
              <PopupList.Button
                className={`${baseClass}__action`}
                icon={<ArrowIcon direction="down" size={24} />}
                onClick={() => {
                  moveRow(index, index + 1)
                  close()
                }}
              >
                {t('general:moveDown')}
              </PopupList.Button>
            )}
            {!hasMaxRows && (
              <React.Fragment>
                <PopupList.Button
                  className={`${baseClass}__action ${baseClass}__add`}
                  icon={<PlusIcon size={24} />}
                  onClick={() => {
                    void addRow(index + 1)
                    close()
                  }}
                >
                  {t('general:addBelow')}
                </PopupList.Button>
                <PopupList.Button
                  className={`${baseClass}__action ${baseClass}__duplicate`}
                  icon={<DuplicateIcon size={24} />}
                  onClick={() => {
                    duplicateRow(index)
                    close()
                  }}
                >
                  {t('general:duplicate')}
                </PopupList.Button>
              </React.Fragment>
            )}
            <PopupList.Button
              className={`${baseClass}__action ${baseClass}__copy`}
              icon={<CopyIcon size={24} />}
              onClick={() => {
                copyRow(index)
                close()
              }}
            >
              {t('general:copyRow')}
            </PopupList.Button>
            {!hasMaxRows && (
              <PopupList.Button
                className={`${baseClass}__action ${baseClass}__paste-below`}
                disabled={!canPaste}
                icon={<ArrowIcon direction="down" size={24} />}
                onClick={() => {
                  pasteRowBelow(index)
                  close()
                }}
              >
                {t('general:pasteBelow')}
              </PopupList.Button>
            )}
            <PopupList.Button
              className={`${baseClass}__action ${baseClass}__paste`}
              disabled={!canPaste}
              icon={<SwapIcon />}
              onClick={() => {
                pasteRow(index)
                close()
              }}
            >
              {t('general:replaceRow')}
            </PopupList.Button>
            {customRowActions ? (
              <RowActionsProvider
                blockType={blockType}
                close={close}
                parentPath={parentPath}
                path={path}
                rowIndex={index}
              >
                {withRowActionClose(customRowActions, close)}
              </RowActionsProvider>
            ) : null}
            <PopupList.Button
              className={`${baseClass}__action ${baseClass}__remove`}
              icon={<XIcon size={24} />}
              onClick={() => {
                removeRow(index)
                close()
              }}
            >
              {t('general:remove')}
            </PopupList.Button>
          </PopupList.MenuItem>
        )
      }}
    />
  )
}
