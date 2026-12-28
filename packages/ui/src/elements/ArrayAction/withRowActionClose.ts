import React from 'react'

/**
 * Injects the popup `close` callback into custom row action elements.
 * Server-rendered markup and mock RSC placeholders are left unchanged.
 */
export const withRowActionClose = (node: React.ReactNode, close: () => void): React.ReactNode => {
  if (Array.isArray(node)) {
    return node.map((child, index) =>
      React.createElement(React.Fragment, { key: index }, withRowActionClose(child, close)),
    )
  }

  if (React.isValidElement<{ close?: () => void }>(node) && typeof node.type !== 'string') {
    // Custom row actions are created before the popup opens, so `close` is applied here.
    // eslint-disable-next-line @eslint-react/no-clone-element -- inject the popup close callback into pre-rendered row actions
    return React.cloneElement(node, { close })
  }

  return node
}
