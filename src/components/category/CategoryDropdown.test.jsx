import { fireEvent, render, screen } from '@testing-library/react';
import CategoryDropdown from './CategoryDropdown';
import useCategoryTree from '@/hooks/useCategoryTree';

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, onClick, ...props }) =>
    require('react').createElement(
      'a',
      {
        href,
        ...props,
        onClick: (event) => {
          event.preventDefault();
          onClick?.(event);
        },
      },
      children
    ),
}));

jest.mock('@headlessui/react', () => {
  const React = require('react');
  const Popover = ({ as: Element = 'div', children, ...props }) =>
    React.createElement(Element, props, children({ open: true, close: () => {} }));
  Popover.Button = ({ as: Element = 'button', children, ...props }) =>
    React.createElement(Element, props, children);
  Popover.Button.displayName = 'MockPopoverButton';
  Popover.Panel = ({ as: Element = 'div', children, ...props }) =>
    React.createElement(Element, props, children);
  Popover.Panel.displayName = 'MockPopoverPanel';
  return { Popover };
});

jest.mock('next/navigation', () => ({
  useParams: jest.fn(() => ({ categoryId: '2' })),
  usePathname: jest.fn(() => '/products/2'),
}));

jest.mock('@/hooks/useCategoryTree', () => ({
  __esModule: true,
  default: jest.fn(),
}));

const tree = [
  {
    id: 1,
    name: 'Electrónica',
    children: [{ id: 2, name: 'Computación y audio', children: [] }],
  },
  { id: 3, name: 'Hogar y cocina', children: [] },
];

describe('CategoryDropdown', () => {
  beforeEach(() => {
    useCategoryTree.mockReturnValue({
      tree,
      isLoading: false,
      isError: false,
      error: undefined,
    });
  });

  it('shows the all-categories shortcut and the category roots', () => {
    render(<CategoryDropdown />);

    expect(screen.getByRole('link', { name: 'Todas las categorías' })).toHaveAttribute(
      'href',
      '/products/all'
    );
    expect(screen.getByRole('link', { name: 'Electrónica' })).toHaveAttribute(
      'href',
      '/products/1'
    );
    expect(screen.getByRole('link', { name: 'Hogar y cocina' })).toBeInTheDocument();
  });

  it('marks the category selected in the current route', () => {
    render(<CategoryDropdown />);

    fireEvent.click(screen.getByRole('button', { name: 'Mostrar subcategorías de Electrónica' }));

    expect(screen.getByRole('link', { name: 'Computación y audio' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });

  it('expands a category to reveal its children', () => {
    render(<CategoryDropdown />);

    expect(screen.queryByRole('link', { name: 'Computación y audio' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Mostrar subcategorías de Electrónica' }));

    expect(screen.getByRole('link', { name: 'Computación y audio' })).toBeInTheDocument();
  });

  it('renders loading and error states', () => {
    useCategoryTree.mockReturnValue({ tree: [], isLoading: true, isError: false });
    const { rerender } = render(<CategoryDropdown />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando categorías');

    useCategoryTree.mockReturnValue({
      tree: [],
      isLoading: false,
      isError: true,
      error: { data: { message: 'Sin conexión' } },
    });
    rerender(<CategoryDropdown />);
    expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión');
  });
});
