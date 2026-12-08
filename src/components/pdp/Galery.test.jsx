import { fireEvent, render, screen } from '@testing-library/react'
import Galery from './Galery'

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ fill, priority, sizes, ...props }) => require('react').createElement('img', props),
}))

describe('Galery', () => {
  it('renders a product with one image without requesting missing gallery images', () => {
    render(<Galery product={{ images: [{ url: '/one.png', name: 'Vista principal' }] }} />)

    expect(screen.getAllByRole('img')).toHaveLength(1)
    expect(screen.getByRole('img', { name: 'Vista principal' })).toHaveAttribute('src', '/one.png')
  })

  it('shows the selected image and lets the user choose another from the vertical thumbnails', () => {
    render(<Galery product={{ images: [
      { url: '/one.png', name: 'Frente' },
      { url: '/two.png', name: 'Lado' },
    ] }} />)

    expect(screen.getByRole('list', { name: 'Miniaturas del producto' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Frente' })).toHaveAttribute('src', '/one.png')

    fireEvent.click(screen.getByRole('button', { name: 'Mostrar imagen 2: Lado' }))

    expect(screen.getByRole('img', { name: 'Lado' })).toHaveAttribute('src', '/two.png')
    expect(screen.getByRole('button', { name: 'Mostrar imagen 2: Lado' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('zooms the main image around the pointer and resets it when the pointer leaves', () => {
    render(<Galery product={{ images: [{ url: '/one.png', name: 'Vista principal' }] }} />)

    const mainImage = screen.getByTestId('product-main-image')
    const image = screen.getByRole('img', { name: 'Vista principal' })
    mainImage.getBoundingClientRect = jest.fn(() => ({
      left: 10,
      top: 20,
      width: 200,
      height: 100,
      right: 210,
      bottom: 120,
    }))

    fireEvent.mouseEnter(mainImage)
    expect(image).toHaveStyle({ transform: 'scale(2)' })

    fireEvent.mouseMove(mainImage, { clientX: 160, clientY: 45 })
    expect(image).toHaveStyle({
      transform: 'scale(2)',
      transformOrigin: '75% 25%',
    })

    fireEvent.mouseLeave(mainImage)
    expect(image).toHaveStyle({
      transform: 'scale(1)',
      transformOrigin: 'center center',
    })
  })

  it('resets the selected image when the displayed product changes', () => {
    const { rerender } = render(<Galery product={{
      id: 1,
      images: [
        { url: '/one.png', name: 'Frente' },
        { url: '/two.png', name: 'Lado' },
      ],
    }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar imagen 2: Lado' }))
    expect(screen.getByRole('img', { name: 'Lado' })).toHaveAttribute('src', '/two.png')

    rerender(<Galery product={{ id: 2, images: [{ url: '/variant.png', name: 'Variante' }] }} />)

    expect(screen.getByRole('img', { name: 'Variante' })).toHaveAttribute('src', '/variant.png')
  })

  it('renders an accessible fallback when there are no product images', () => {
    render(<Galery product={{ images: [] }} />)

    expect(screen.getByRole('img', { name: 'Imagen no disponible' })).toBeInTheDocument()
  })
})
