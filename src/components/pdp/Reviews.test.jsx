import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Reviews from './Reviews'
import { renderWithProviders } from '@/test-utils/renderWithProviders'
import {
  useCreateProductReviewMutation,
  useGetProductReviewsQuery,
} from '@/redux/feature/product/productApiSlice'

jest.mock('@/redux/feature/product/productApiSlice', () => ({
  useCreateProductReviewMutation: jest.fn(),
  useGetProductReviewsQuery: jest.fn(),
}))

const product = { id: 7, ratingSnapshot: 4.25 }

describe('Reviews', () => {
  const createReview = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    useGetProductReviewsQuery.mockReturnValue({
      data: [{
        id: 1,
        username: 'ada',
        rating: 5,
        review: 'Excelente calidad',
        createAt: '2026-01-15T12:00:00.000Z',
      }],
      isLoading: false,
      isError: false,
    })
    useCreateProductReviewMutation.mockReturnValue([createReview, { isLoading: false }])
  })

  it('shows saved customer reviews', () => {
    renderWithProviders(<Reviews product={product} />)

    expect(screen.getByRole('heading', { name: 'Opiniones de clientes' })).toBeInTheDocument()
    expect(screen.getByText('ada')).toBeInTheDocument()
    expect(screen.getByText('Excelente calidad')).toBeInTheDocument()
  })

  it('allows a USER to submit a star rating and review', async () => {
    const user = userEvent.setup()
    createReview.mockReturnValue({ unwrap: () => Promise.resolve({ id: 2 }) })
    renderWithProviders(<Reviews product={product} />, {
      preloadedState: {
        user: { userSession: { id: 'user-1', username: 'ada' }, status: 'idle' },
        auth: { access_token: 'token', username: 'ada', role: 'USER', modal_auth_status: 'idle' },
      },
    })

    await act(async () => {
      await user.click(screen.getByRole('radio', { name: '4 estrellas' }))
      await user.type(screen.getByLabelText('Reseña'), 'Me gustó mucho')
      await user.click(screen.getByRole('button', { name: 'Enviar valoración' }))
    })

    expect(createReview).toHaveBeenCalledWith({
      productId: 7,
      rating: 4,
      review: 'Me gustó mucho',
    })
    expect(screen.getByRole('status')).toHaveTextContent('Gracias por compartir tu valoración.')
  })

  it('prompts guests to sign in before submitting a review', async () => {
    const user = userEvent.setup()
    const { store } = renderWithProviders(<Reviews product={product} />)

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    })

    expect(store.getState().auth.modal_auth_status).toBe('open_login')
    expect(screen.queryByRole('button', { name: 'Enviar valoración' })).not.toBeInTheDocument()
  })

  it('explains when this user already submitted a review', async () => {
    const user = userEvent.setup()
    createReview.mockReturnValue({ unwrap: () => Promise.reject({ status: 409 }) })
    renderWithProviders(<Reviews product={product} />, {
      preloadedState: {
        user: { userSession: { id: 'user-1' }, status: 'idle' },
        auth: { access_token: 'token', username: 'ada', role: 'USER', modal_auth_status: 'idle' },
      },
    })

    await act(async () => {
      await user.type(screen.getByLabelText('Reseña'), 'Otra reseña')
      await user.click(screen.getByRole('button', { name: 'Enviar valoración' }))
    })

    expect(screen.getByRole('alert')).toHaveTextContent('Ya registraste una valoración')
  })

  it('does not show the review form for a non-customer role', () => {
    renderWithProviders(<Reviews product={product} />, {
      preloadedState: {
        user: { userSession: { id: 'admin-1' }, status: 'idle' },
        auth: { access_token: 'token', username: 'admin', role: 'ADMIN', modal_auth_status: 'idle' },
      },
    })

    expect(screen.queryByRole('button', { name: 'Enviar valoración' })).not.toBeInTheDocument()
    expect(screen.getByText('Solo los clientes con rol USER pueden valorar productos.')).toBeInTheDocument()
  })
})
