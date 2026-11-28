import { render, screen } from '@testing-library/react'
import StockAvailability from './StockAvailability'

describe('StockAvailability', () => {
  it('renders the available quantity with the storefront stock label', () => {
    render(<StockAvailability availableStock={5} />)

    expect(screen.getByRole('status')).toHaveTextContent('5 disponibles')
  })

  it('renders an unavailable state when the product has no stock', () => {
    render(<StockAvailability availableStock={0} />)

    expect(screen.getByRole('status')).toHaveTextContent('Agotado')
  })

  it('does not claim availability when the response does not include stock', () => {
    const { container } = render(<StockAvailability />)

    expect(container).toBeEmptyDOMElement()
  })
})
