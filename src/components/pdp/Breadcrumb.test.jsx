import { render, screen } from '@testing-library/react'
import Breadcrumb from './Breadcrumb'

let mockCategories

jest.mock('@/redux/feature/category/categoryApiSlice', () => ({
  useGetCategoriesQuery: () => ({ data: mockCategories }),
}))

describe('Breadcrumb', () => {
  beforeEach(() => {
    mockCategories = {
      ids: [1, 2, 3],
      entities: {
        1: { id: 1, name: 'Electrónica', parentId: null },
        2: { id: 2, name: 'Computadoras', parentId: 1 },
        3: { id: 3, name: 'Portátiles', parentId: 2 },
      },
    }
  })

  it('renders catalog, category ancestors and the current product with valid semantics', () => {
    render(
      <Breadcrumb
        product={{
          name: 'Laptop de prueba',
          category: { id: 3, name: 'Portátiles', parentId: 2 },
        }}
      />
    )

    expect(screen.getByRole('navigation', { name: 'Ruta de navegación' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Catálogo' })).toHaveAttribute('href', '/products/all')
    expect(screen.getByRole('link', { name: 'Electrónica' })).toHaveAttribute('href', '/products/1')
    expect(screen.getByRole('link', { name: 'Computadoras' })).toHaveAttribute('href', '/products/2')
    expect(screen.getByRole('link', { name: 'Portátiles' })).toHaveAttribute('href', '/products/3')
    expect(screen.getByText('Laptop de prueba').closest('li')).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByRole('link', { name: 'Laptop de prueba' })).not.toBeInTheDocument()
  })

  it('renders the catalog and product when there is no category', () => {
    render(<Breadcrumb product={{ name: 'Producto sin categoría' }} />)

    expect(screen.getByRole('link', { name: 'Catálogo' })).toHaveAttribute('href', '/products/all')
    expect(screen.getByText('Producto sin categoría').closest('li')).toHaveAttribute('aria-current', 'page')
  })

  it('renders a category without linking when its ID is missing', () => {
    render(<Breadcrumb product={{ name: 'Producto', category: { name: 'Categoría' } }} />)

    expect(screen.getByText('Categoría')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Categoría' })).not.toBeInTheDocument()
  })

  it('renders nothing when the product or its name is missing', () => {
    const { container, rerender } = render(<Breadcrumb />)
    expect(container).toBeEmptyDOMElement()

    rerender(<Breadcrumb product={{ category: { id: 3, name: 'Portátiles' } }} />)
    expect(container).toBeEmptyDOMElement()
  })
})
