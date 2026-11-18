import { render, screen } from '@testing-library/react'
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

  it('renders only the available images when the product has fewer than four', () => {
    render(<Galery product={{ images: [
      { url: '/one.png', name: 'Frente' },
      { url: '/two.png', name: 'Lado' },
    ] }} />)

    expect(screen.getAllByRole('img')).toHaveLength(2)
    expect(screen.getByRole('img', { name: 'Lado' })).toHaveAttribute('src', '/two.png')
  })

  it('renders an accessible fallback when there are no product images', () => {
    render(<Galery product={{ images: [] }} />)

    expect(screen.getByRole('img', { name: 'Imagen no disponible' })).toBeInTheDocument()
  })
})
