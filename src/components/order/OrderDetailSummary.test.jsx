import { render, screen } from '@testing-library/react'
import OrderDetailSummary from './OrderDetailSummary'

describe('OrderDetailSummary', () => {
  it('shows the shipping cost from the order', () => {
    render(<OrderDetailSummary order={{ subTotal: 100, shippingCost: 12, total: 112 }} />)

    expect(screen.getByText('Costo de envío')).toBeInTheDocument()
    expect(screen.getByText('S/. 12.00')).toBeInTheDocument()
  })

  it('shows free shipping when the saved shipping cost is zero', () => {
    render(<OrderDetailSummary order={{ subTotal: 100, shippingCost: 0, total: 100 }} />)

    expect(screen.getByText('Gratis')).toBeInTheDocument()
  })
})
