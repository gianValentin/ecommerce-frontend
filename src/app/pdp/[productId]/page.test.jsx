import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Pdp from './page'
import { renderWithProviders } from '@/test-utils/renderWithProviders'
import { useAddToCartMutation, useLazyGetSingleCartQuery } from '@/redux/feature/cart/cartApiSlice'
import {
  useAddSessionFavoriteMutation,
  useDeleteSessionFavoriteMutation,
  useGetSessionFavoritesQuery,
} from '@/redux/feature/user/userApiSlice'

var mockProduct

jest.mock('next/navigation', () => ({
  useParams: () => ({ productId: 'product-1' }),
}))

jest.mock('@/redux/feature/product/productApiSlice', () => ({
  useGetSingleProductQuery: () => ({ data: mockProduct, isSuccess: true }),
}))

jest.mock('@/redux/feature/cart/cartApiSlice', () => ({
  NEW_CART_SESSION_ID: 'new',
  useAddToCartMutation: jest.fn(),
  useLazyGetSingleCartQuery: jest.fn(),
}))

jest.mock('@/redux/feature/user/userApiSlice', () => ({
  useAddSessionFavoriteMutation: jest.fn(),
  useDeleteSessionFavoriteMutation: jest.fn(),
  useGetSessionFavoritesQuery: jest.fn(),
}))

jest.mock('@/components/pdp/Galery', () => {
  function ProductGalleryMock({ product }) {
    return (
      <div
        data-testid="product-gallery"
        data-image-url={product?.images?.[0]?.url}
        data-product-id={product?.id}
      />
    )
  }

  return ProductGalleryMock
})
jest.mock('@/components/pdp/Breadcrumb', () => () => null)
jest.mock('@/components/pdp/Price', () => {
  function ProductPriceMock() {
    return <div data-testid="product-price" />
  }

  return ProductPriceMock
})
jest.mock('@/components/pdp/ProductRatingSnapshot', () => {
  function ProductRatingSnapshotMock() {
    return <div data-testid="product-rating-snapshot" />
  }

  return ProductRatingSnapshotMock
})
jest.mock('@/components/pdp/Reviews', () => {
  function ProductReviewsMock({ product }) {
    return (
      <section data-testid="product-reviews" data-product-id={product.id}>
        Opiniones de clientes
      </section>
    )
  }

  return ProductReviewsMock
})
jest.mock('@/components/pdp/Count', () => () => null)
jest.mock('@/components/pdp/Descriptions', () => {
  function ProductDescriptionMock() {
    return <div data-testid="product-description" />
  }

  return ProductDescriptionMock
})

describe('product detail cart flow', () => {
  const addToCart = jest.fn()
  const initializeCart = jest.fn()
  const addFavorite = jest.fn()
  const deleteFavorite = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    mockProduct = {
      id: 'product-1',
      code: 'SKU-001',
      name: 'Producto de prueba',
      images: [],
      availableStock: 10,
    }
    useAddToCartMutation.mockReturnValue([addToCart, { isLoading: false }])
    useLazyGetSingleCartQuery.mockReturnValue([initializeCart, { isLoading: false }])
    useGetSessionFavoritesQuery.mockReturnValue({ data: [], isLoading: false })
    useAddSessionFavoriteMutation.mockReturnValue([addFavorite, { isLoading: false }])
    useDeleteSessionFavoriteMutation.mockReturnValue([deleteFavorite, { isLoading: false }])
  })

  it('creates or loads a cart before adding the first product', async () => {
    const user = userEvent.setup()
    initializeCart.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'cart-created' }) })
    addToCart.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'cart-created', entries: [] }) })

    renderWithProviders(<Pdp />, {
      preloadedState: { cart: { amount: 2, cart: null, status: 'idle' } },
    })

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Agregar' }))
    })

    expect(initializeCart).toHaveBeenCalledWith('new')
    expect(addToCart).toHaveBeenCalledWith({
      amount: 2,
      productCode: 'SKU-001',
      cartId: 'cart-created',
    })
  })

  it('reuses the current cart without creating another one', async () => {
    const user = userEvent.setup()
    addToCart.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'cart-existing', entries: [] }) })

    renderWithProviders(<Pdp />, {
      preloadedState: { cart: { amount: 1, cart: { id: 'cart-existing' }, status: 'idle' } },
    })

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Agregar' }))
    })

    expect(initializeCart).not.toHaveBeenCalled()
    expect(addToCart).toHaveBeenCalledWith(expect.objectContaining({ cartId: 'cart-existing' }))
  })

  it('disables adding and displays an unavailable state when stock is zero', () => {
    mockProduct = { ...mockProduct, availableStock: 0 }

    renderWithProviders(<Pdp />)

    expect(screen.getByText('Agotado')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Agregar' })).toBeDisabled()
  })

  it('prevents adding a quantity greater than available stock', () => {
    mockProduct = { ...mockProduct, availableStock: 2 }

    renderWithProviders(<Pdp />, {
      preloadedState: { cart: { amount: 3, cart: { id: 'cart-existing' }, status: 'idle' } },
    })

    expect(screen.getByText('Solo quedan 2 unidades disponibles.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Agregar' })).toBeDisabled()
  })

  it('adds the selected child product and enforces its own stock', async () => {
    const user = userEvent.setup()
    mockProduct = {
      ...mockProduct,
      images: [{ url: '/parent-image.jpg' }],
      availableStock: 4,
      variants: [
        {
          id: 11,
          code: 'VAR01',
          color: 'Negro',
          colorHex: '#000000',
          size: 'S',
          availableStock: 0,
          price: { price: 39.9 },
        },
        {
          id: 12,
          code: 'VAR02',
          color: 'Negro',
          colorHex: '#000000',
          size: 'M',
          availableStock: 4,
          price: { price: 39.9 },
          images: [{ id: 21, url: '/black-medium.jpg' }],
        },
        {
          id: 13,
          code: 'VAR03',
          color: 'Azul',
          colorHex: '#2563eb',
          size: 'M',
          availableStock: 2,
          price: { price: 39.9 },
        },
      ],
    }
    addToCart.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'cart-v1', entries: [] }) })
    renderWithProviders(<Pdp />, {
      preloadedState: {
        cart: { amount: 1, cart: { id: 'cart-v1', entries: [] }, status: 'idle' },
      },
    })

    expect(screen.getByRole('button', { name: 'Agregar' })).toBeDisabled()
    await act(async () => user.click(screen.getByRole('radio', { name: 'Negro' })))
    expect(screen.getByRole('radio', { name: 'Talla S' })).toBeDisabled()

    await act(async () => user.click(screen.getByRole('radio', { name: 'Talla M' })))
    expect(screen.getByRole('button', { name: 'Agregar' })).toBeEnabled()
    expect(screen.getByTestId('product-gallery')).toHaveAttribute('data-image-url', '/black-medium.jpg')

    await act(async () => user.click(screen.getByRole('button', { name: 'Agregar' })))

    expect(addToCart).toHaveBeenCalledWith({
      amount: 1,
      productCode: 'VAR02',
      cartId: 'cart-v1',
    })
  })

  it('shows the gallery beside purchase options and product details below them', () => {
    renderWithProviders(<Pdp />)

    const gallery = screen.getByTestId('product-gallery')
    const price = screen.getByTestId('product-price')
    const snapshot = screen.getByTestId('product-rating-snapshot')
    const addButton = screen.getByRole('button', { name: 'Agregar' })
    const productName = screen.getByRole('heading', { name: 'Producto de prueba' })
    const favoriteButton = screen.getByRole('button', { name: 'Guardar en favoritos' })
    const reviews = screen.getByTestId('product-reviews')
    const description = screen.getByTestId('product-description')

    expect(gallery.compareDocumentPosition(productName) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(productName.compareDocumentPosition(favoriteButton) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(favoriteButton.compareDocumentPosition(price) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(price.compareDocumentPosition(snapshot) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(snapshot.compareDocumentPosition(addButton) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(addButton.compareDocumentPosition(description) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(description.compareDocumentPosition(reviews) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(reviews).toHaveAttribute('data-product-id', 'product-1')
  })

  it('asks the user to sign in before saving a favorite', async () => {
    const user = userEvent.setup()
    const { store } = renderWithProviders(<Pdp />)

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Guardar en favoritos' }))
    })

    expect(store.getState().auth.modal_auth_status).toBe('open_login')
    expect(addFavorite).not.toHaveBeenCalled()
  })

  it('adds the product to favorites for a signed-in user', async () => {
    const user = userEvent.setup()
    addFavorite.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'product-1' }) })

    renderWithProviders(<Pdp />, {
      preloadedState: {
        user: { userSession: { id: 'user-1' }, status: 'idle' },
      },
    })

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Guardar en favoritos' }))
    })

    expect(addFavorite).toHaveBeenCalledWith('product-1')
  })

  it('reflects a saved favorite and removes it when clicked', async () => {
    const user = userEvent.setup()
    useGetSessionFavoritesQuery.mockReturnValue({
      data: [{ id: 'product-1', name: 'Producto de prueba' }],
      isLoading: false,
    })
    deleteFavorite.mockReturnValue({ unwrap: () => Promise.resolve() })

    renderWithProviders(<Pdp />, {
      preloadedState: {
        user: { userSession: { id: 'user-1' }, status: 'idle' },
      },
    })

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Quitar de favoritos' }))
    })

    expect(deleteFavorite).toHaveBeenCalledWith('product-1')
  })
})
