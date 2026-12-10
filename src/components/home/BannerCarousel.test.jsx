import { act, fireEvent, render, screen } from '@testing-library/react'
import BannerCarousel from './BannerCarousel'
import { useGetBannersQuery } from '@/redux/feature/banner/bannerApiSlice'

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ priority, fetchPriority, fill, unoptimized, ...props }) => require('react').createElement('img', props),
}))

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, ...props }) => require('react').createElement('a', { href, ...props }, children),
}))

jest.mock('@/redux/feature/banner/bannerApiSlice', () => ({
  useGetBannersQuery: jest.fn(),
}))

const banners = [
  {
    id: 1,
    title: 'Banner uno',
    subtitle: 'Subtítulo uno',
    imageUrl: '/editorial/editorial-1.jpeg',
    altText: 'Alt uno',
    linkUrl: '/products/all',
    linkLabel: 'Ver catálogo',
    displayOrder: 1,
    active: true,
  },
  {
    id: 2,
    title: 'Banner dos',
    subtitle: 'Subtítulo dos',
    imageUrl: '/editorial/editorial-2.jpeg',
    altText: 'Alt dos',
    linkUrl: '/products/all',
    linkLabel: 'Explorar',
    displayOrder: 2,
    active: true,
  },
  {
    id: 3,
    title: 'Banner tres',
    subtitle: 'Subtítulo tres',
    imageUrl: '/editorial/editorial-3.jpeg',
    altText: 'Alt tres',
    linkUrl: '/products/all',
    linkLabel: 'Comprar',
    displayOrder: 3,
    active: true,
  },
]

function mockMatchMedia(matches = false) {
  window.matchMedia = jest.fn().mockImplementation(query => ({
    matches,
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }))
}

function mockBanners(data) {
  useGetBannersQuery.mockReturnValue({ data, isLoading: false, isError: false })
}

describe('BannerCarousel', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockMatchMedia(false)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('renders the first banner with its link and status', () => {
    mockBanners(banners)
    render(<BannerCarousel />)

    expect(screen.getByRole('region', { name: 'Banners promocionales' })).toBeInTheDocument()
    expect(screen.getByText('Banner uno')).toBeInTheDocument()
    expect(screen.getByText('Subtítulo uno')).toBeInTheDocument()
    expect(screen.getByText('Ver catálogo')).toBeInTheDocument()
    expect(screen.getByText('Banner 1 de 3: Banner uno')).toBeInTheDocument()
  })

  it('moves with the arrow buttons and wraps around', () => {
    mockBanners(banners)
    render(<BannerCarousel />)

    fireEvent.click(screen.getByRole('button', { name: 'Banner siguiente' }))
    expect(screen.getByText('Banner 2 de 3: Banner dos')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Banner siguiente' }))
    expect(screen.getByText('Banner 3 de 3: Banner tres')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Banner siguiente' }))
    expect(screen.getByText('Banner 1 de 3: Banner uno')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Banner anterior' }))
    expect(screen.getByText('Banner 3 de 3: Banner tres')).toBeInTheDocument()
  })

  it('advances automatically and pauses on hover', () => {
    jest.useFakeTimers()
    mockBanners(banners)
    render(<BannerCarousel />)

    act(() => {
      jest.advanceTimersByTime(5000)
    })
    expect(screen.getByText('Banner 2 de 3: Banner dos')).toBeInTheDocument()

    const region = screen.getByRole('region', { name: 'Banners promocionales' })
    fireEvent.mouseEnter(region)
    act(() => {
      jest.advanceTimersByTime(15000)
    })
    expect(screen.getByText('Banner 2 de 3: Banner dos')).toBeInTheDocument()

    fireEvent.mouseLeave(region)
    act(() => {
      jest.advanceTimersByTime(5000)
    })
    expect(screen.getByText('Banner 3 de 3: Banner tres')).toBeInTheDocument()
  })

  it('supports keyboard navigation', () => {
    mockBanners(banners)
    render(<BannerCarousel />)

    const region = screen.getByRole('region', { name: 'Banners promocionales' })
    fireEvent.keyDown(region, { key: 'ArrowRight' })
    expect(screen.getByText('Banner 2 de 3: Banner dos')).toBeInTheDocument()

    fireEvent.keyDown(region, { key: 'ArrowLeft' })
    expect(screen.getByText('Banner 1 de 3: Banner uno')).toBeInTheDocument()
  })

  it('does not autoplay when the user prefers reduced motion', () => {
    jest.useFakeTimers()
    mockMatchMedia(true)
    mockBanners(banners)
    render(<BannerCarousel />)

    act(() => {
      jest.advanceTimersByTime(15000)
    })
    expect(screen.getByText('Banner 1 de 3: Banner uno')).toBeInTheDocument()
  })

  it('hides arrows for a single banner and renders nothing when empty', () => {
    mockBanners([banners[0]])
    const { rerender } = render(<BannerCarousel />)

    expect(screen.queryByRole('button', { name: 'Banner siguiente' })).not.toBeInTheDocument()
    expect(screen.getByText('Banner 1 de 1: Banner uno')).toBeInTheDocument()

    mockBanners([])
    rerender(<BannerCarousel />)
    expect(screen.queryByRole('region', { name: 'Banners promocionales' })).not.toBeInTheDocument()
  })

  it('renders nothing while loading or on error', () => {
    useGetBannersQuery.mockReturnValue({ data: [], isLoading: true, isError: false })
    const { rerender } = render(<BannerCarousel />)
    expect(screen.queryByRole('region', { name: 'Banners promocionales' })).not.toBeInTheDocument()

    useGetBannersQuery.mockReturnValue({ data: [], isLoading: false, isError: true })
    rerender(<BannerCarousel />)
    expect(screen.queryByRole('region', { name: 'Banners promocionales' })).not.toBeInTheDocument()
  })
})
