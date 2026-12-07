import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FavoriteProducts from './FavoriteProducts'
import { renderWithProviders } from '@/test-utils/renderWithProviders'
import {
  useDeleteSessionFavoriteMutation,
  useGetSessionFavoritesQuery,
} from '@/redux/feature/user/userApiSlice'

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props) => {
    const imageProps = { ...props }
    delete imageProps.fill
    delete imageProps.sizes
    return require('react').createElement('img', imageProps)
  },
}))

jest.mock('@/redux/feature/user/userApiSlice', () => ({
  useDeleteSessionFavoriteMutation: jest.fn(),
  useGetSessionFavoritesQuery: jest.fn(),
}))

describe('FavoriteProducts', () => {
  const deleteFavorite = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    useDeleteSessionFavoriteMutation.mockReturnValue([deleteFavorite, { isLoading: false }])
  })

  it('shows the empty state when the user has no favorites', () => {
    useGetSessionFavoritesQuery.mockReturnValue({ data: [], isLoading: false, isError: false })

    renderWithProviders(<FavoriteProducts />)

    expect(screen.getByText('No hay productos favoritos disponibles.')).toBeInTheDocument()
  })

  it('lists products and allows removing them from favorites', async () => {
    const user = userEvent.setup()
    useGetSessionFavoritesQuery.mockReturnValue({
      data: [{
        id: 17,
        name: 'Cámara',
        price: { price: 89.9 },
        images: [{ url: '/camera.png' }],
      }],
      isLoading: false,
      isError: false,
    })
    deleteFavorite.mockReturnValue({ unwrap: () => Promise.resolve() })

    renderWithProviders(<FavoriteProducts />)

    expect(screen.getByRole('link', { name: /Cámara/ })).toHaveAttribute('href', '/pdp/17')
    expect(screen.getByText('S/. 89.90')).toBeInTheDocument()

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Quitar Cámara de favoritos' }))
    })

    expect(deleteFavorite).toHaveBeenCalledWith(17)
  })
})
