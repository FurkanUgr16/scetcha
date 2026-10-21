// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { UserDelete } from './user-delete'

/**
 * The mutation is mocked: the real one hits a server function and navigates,
 * neither of which the test is about. `pending` is the flag the component reads
 * as `remove.isPending`.
 */
const mutateAsync = vi.fn()
const pending = { current: false }

vi.mock('../hooks/use-user', () => ({
  useDeleteUser: () => ({ mutateAsync, isPending: pending.current }),
}))

afterEach(() => {
  cleanup()
  mutateAsync.mockReset()
  pending.current = false
})

/** Open the danger-zone dialog and ask for the delete. */
async function submitDelete(typed: string) {
  render(<UserDelete email="a@b.co" />)

  fireEvent.click(screen.getByRole('button', { name: /delete account/i }))
  await screen.findByRole('alertdialog')

  // `select-all` on the address and the `field.name` id are cosmetic; the input
  // is the only text field in the dialog.
  fireEvent.change(screen.getByRole('textbox'), { target: { value: typed } })
  fireEvent.click(screen.getByRole('button', { name: /^delete$/i }))
}

describe('UserDelete', () => {
  it('closes the dialog on the click, even while the request is still running', async () => {
    // Never settles — a delete that hangs, or one that only resolves after the
    // hook's redirect, must not hold the dialog open.
    mutateAsync.mockReturnValue(new Promise(() => {}))

    await submitDelete('a@b.co')

    await waitFor(() => expect(mutateAsync).toHaveBeenCalled())
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('sends the trimmed address the confirmation check accepted', async () => {
    mutateAsync.mockResolvedValue(undefined)

    await submitDelete('  a@b.co  ')

    // `handleSubmit` is async, so the call lands a microtask after the click.
    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith('a@b.co'))
  })
})
