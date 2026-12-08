import { screen } from '@testing-library/react'
import ProductRatingSnapshot from './ProductRatingSnapshot'
import { renderWithProviders } from '@/test-utils/renderWithProviders'
import { useGetProductReviewsQuery } from '@/redux/feature/product/productApiSlice'

jest.mock('@/redux/feature/product/productApiSlice', () => ({
  useGetProductReviewsQuery: jest.fn(),
}))

describe('ProductRatingSnapshot', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('shows the average snapshot and the number of submitted reviews', () => {
    useGetProductReviewsQuery.mockReturnValue({
      data: [{ id: 1 }, { id: 2 }],
      isLoading: false,
    })

    renderWithProviders(
      <ProductRatingSnapshot product={{ id: 7, ratingSnapshot: 4.25 }} />
    )

    expect(screen.getByText('4.25 de 5')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '2 valoraciones' }))
      .toHaveAttribute('href', '#product-reviews')
    expect(useGetProductReviewsQuery).toHaveBeenCalledWith(7, { skip: false })
  })
})
