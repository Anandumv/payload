'use client'

import React from 'react'

export type RowActionsContextValue = {
  readonly blockType?: string
  readonly close: () => void
  readonly parentPath: string
  readonly path: string
  readonly rowIndex: number
}

const RowActionsContext = React.createContext<RowActionsContextValue>({
  close: () => undefined,
  parentPath: '',
  path: '',
  rowIndex: 0,
})

export const RowActionsProvider: React.FC<
  {
    readonly children: React.ReactNode
  } & RowActionsContextValue
> = ({ blockType, children, close, parentPath, path, rowIndex }) => {
  const value = React.useMemo(
    () => ({ blockType, close, parentPath, path, rowIndex }),
    [blockType, close, parentPath, path, rowIndex],
  )

  return <RowActionsContext value={value}>{children}</RowActionsContext>
}

export const useRowActions = (): RowActionsContextValue => {
  return React.use(RowActionsContext)
}
