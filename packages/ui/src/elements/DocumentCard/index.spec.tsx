import type { LinkAdapterProps, RouterAdapterRouter } from 'payload'
import type { ReactElement } from 'react'

import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { RouterAdapterContext } from '../../providers/RouterAdapter/index.js'
import { DocumentCard } from './index.js'

test('should use the href as a full-card link when selection is unavailable', async () => {
  const push = vi.fn()
  const router: RouterAdapterRouter = {
    back: vi.fn(),
    push,
    refresh: vi.fn(),
    replace: vi.fn(),
  }
  const TestLink = ({ href, ...props }: LinkAdapterProps) => <a href={href} {...props} />

  const screen = await render(
    <RouterAdapterContext
      value={{
        Link: TestLink,
        params: {},
        pathname: '/',
        router,
        searchParams: new URLSearchParams(),
      }}
    >
      <DocumentCard href="/documents/1" placeholder="Preview" title="Example document" />
    </RouterAdapterContext>,
  )

  const cardElement = document.querySelector<HTMLElement>('.document-card')
  const card = page.elementLocator(cardElement!)
  const link = screen.getByRole('link', { name: 'Example document' })

  await expect.element(link).toHaveAttribute('href', '/documents/1')
  await expect.element(card).not.toHaveAttribute('role')
  await card.click({ position: { x: 10, y: 10 } })
  expect(push).toHaveBeenCalledWith('/documents/1', { scroll: undefined })
})

test('should keep nested actions interactive on an href-only card', async () => {
  const edit = vi.fn()
  const push = vi.fn()
  const router: RouterAdapterRouter = {
    back: vi.fn(),
    push,
    refresh: vi.fn(),
    replace: vi.fn(),
  }
  const TestLink = ({ href, ...props }: LinkAdapterProps) => <a href={href} {...props} />

  const screen = await render(
    <RouterAdapterContext
      value={{
        Link: TestLink,
        params: {},
        pathname: '/',
        router,
        searchParams: new URLSearchParams(),
      }}
    >
      <DocumentCard href="/documents/1" placeholder="Preview" title="Example document">
        <button onClick={edit} type="button">
          Edit
        </button>
      </DocumentCard>
    </RouterAdapterContext>,
  )

  await screen.getByRole('button', { name: 'Edit' }).click()
  expect(edit).toHaveBeenCalledOnce()
  expect(push).not.toHaveBeenCalled()
})

test('should keep selection available without navigating when the href is null', async () => {
  const onSelect = vi.fn()
  const push = vi.fn()
  const TestLink = ({ href, ...props }: LinkAdapterProps) => <a href={href} {...props} />

  const screen = await render(
    <RouterAdapterContext
      value={{
        Link: TestLink,
        params: {},
        pathname: '/',
        router: { back: vi.fn(), push, refresh: vi.fn(), replace: vi.fn() },
        searchParams: new URLSearchParams(),
      }}
    >
      <DocumentCard href={null} onSelect={onSelect} title="Example document" />
    </RouterAdapterContext>,
  )
  const card = screen.getByRole('button', { name: 'Example document' })

  expect(document.querySelector('.document-card a')).toBeNull()
  await card.click()
  expect(onSelect).toHaveBeenCalledOnce()
  await userEvent.keyboard('{Enter}')
  expect(onSelect).toHaveBeenCalledTimes(2)
  await userEvent.keyboard(' ')
  expect(onSelect).toHaveBeenCalledTimes(3)
  await card.dblClick()
  expect(push).not.toHaveBeenCalled()
})

const validThumbnail =
  'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'
const unsizedThumbnail = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>'

function renderDocumentCard(ui: ReactElement) {
  const TestLink = ({ href, ...props }: LinkAdapterProps) => <a href={href} {...props} />

  return render(
    <RouterAdapterContext
      value={{
        Link: TestLink,
        params: {},
        pathname: '/',
        router: { back: vi.fn(), push: vi.fn(), refresh: vi.fn(), replace: vi.fn() },
        searchParams: new URLSearchParams(),
      }}
    >
      {ui}
    </RouterAdapterContext>,
  )
}

test('should show the placeholder when the thumbnail image fails to load', async () => {
  const screen = await renderDocumentCard(
    <DocumentCard
      placeholder={<span data-testid="file-placeholder" />}
      thumbnail={{ src: '/path/to/example.pdf' }}
      title="example.pdf"
    />,
  )

  const thumbnail = document.querySelector<HTMLImageElement>('.document-card__thumbnail')
  expect(thumbnail?.tagName).toBe('IMG')
  thumbnail!.dispatchEvent(new Event('error'))

  await expect.element(screen.getByTestId('file-placeholder')).toBeInTheDocument()
  expect(document.querySelector('.document-card__thumbnail--empty')).not.toBeNull()
  expect(document.querySelector('img.document-card__thumbnail')).toBeNull()
})

test('should keep a loaded thumbnail that has no intrinsic dimensions', async () => {
  const screen = await renderDocumentCard(
    <DocumentCard
      placeholder={<span data-testid="file-placeholder" />}
      thumbnail={{ alt: 'Vector mark', src: unsizedThumbnail }}
      title="mark.svg"
    />,
  )

  const thumbnail = document.querySelector<HTMLImageElement>('img.document-card__thumbnail')
  expect(thumbnail).not.toBeNull()
  Object.defineProperty(thumbnail!, 'naturalWidth', { configurable: true, value: 0 })
  thumbnail!.dispatchEvent(new Event('load'))

  await expect.element(screen.getByRole('img', { name: 'Vector mark' })).toBeVisible()
  await expect.element(screen.getByTestId('file-placeholder')).not.toBeInTheDocument()
})

test('should show the placeholder when the thumbnail already failed before mount', async () => {
  const originalComplete = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'complete')
  const originalDecode = HTMLImageElement.prototype.decode

  Object.defineProperty(HTMLImageElement.prototype, 'complete', {
    configurable: true,
    get() {
      return true
    },
  })
  HTMLImageElement.prototype.decode = function decode() {
    if (this.getAttribute('src') === '/already-failed.png') {
      return Promise.reject(
        new DOMException('The source image cannot be decoded.', 'EncodingError'),
      )
    }

    return originalDecode.call(this)
  }

  try {
    const screen = await renderDocumentCard(
      <DocumentCard
        placeholder={<span data-testid="file-placeholder" />}
        thumbnail={{ src: '/already-failed.png' }}
        title="broken.png"
      />,
    )

    await expect.element(screen.getByTestId('file-placeholder')).toBeInTheDocument()
    expect(document.querySelector('.document-card__thumbnail--empty')).not.toBeNull()
    expect(document.querySelector('img.document-card__thumbnail')).toBeNull()
  } finally {
    if (originalComplete) {
      Object.defineProperty(HTMLImageElement.prototype, 'complete', originalComplete)
    }
    HTMLImageElement.prototype.decode = originalDecode
  }
})

test('should retry the thumbnail after its source changes', async () => {
  function ThumbnailSourceCard() {
    const [src, setSrc] = useState('/path/to/example.pdf')

    return (
      <>
        <button onClick={() => setSrc(validThumbnail)} type="button">
          Use image thumbnail
        </button>
        <DocumentCard
          placeholder={<span data-testid="file-placeholder" />}
          thumbnail={{
            alt: src === validThumbnail ? 'Cover image' : '',
            src,
          }}
          title="example.pdf"
        />
      </>
    )
  }

  const screen = await renderDocumentCard(<ThumbnailSourceCard />)

  const failedThumbnail = document.querySelector<HTMLImageElement>('img.document-card__thumbnail')
  failedThumbnail!.dispatchEvent(new Event('error'))
  await expect.element(screen.getByTestId('file-placeholder')).toBeInTheDocument()

  await screen.getByRole('button', { name: 'Use image thumbnail' }).click()

  await expect.element(screen.getByRole('img', { name: 'Cover image' })).toBeVisible()
  await expect.element(screen.getByTestId('file-placeholder')).not.toBeInTheDocument()
})
