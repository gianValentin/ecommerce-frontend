import userEvent from '@testing-library/user-event'
import { act, screen } from '@testing-library/react'
import Count from './Count'
import { renderWithProviders } from '@/test-utils/renderWithProviders'

describe('Count', () => {
  it('does not allow selecting a quantity above product availability', async () => {
    const user = userEvent.setup()
    const { store } = renderWithProviders(<Count product={{ availableStock: 2 }} />)

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Aumentar cantidad' }))
    })
    expect(screen.getByRole('spinbutton', { name: 'Cantidad' })).toHaveValue(2)
    expect(screen.getByRole('button', { name: 'Aumentar cantidad' })).toBeDisabled()
    expect(store.getState().cart.amount).toBe(2)
  })

  it('shows zero and disables quantity controls for an out-of-stock product', () => {
    renderWithProviders(<Count product={{ availableStock: 0 }} />)

    expect(screen.getByRole('spinbutton', { name: 'Cantidad' })).toHaveValue(0)
    expect(screen.getByRole('button', { name: 'Aumentar cantidad' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Reducir cantidad' })).toBeDisabled()
  })
})
