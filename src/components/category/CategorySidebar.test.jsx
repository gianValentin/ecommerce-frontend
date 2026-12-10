import { fireEvent, render, screen } from '@testing-library/react';
import CategorySidebar from './CategorySidebar';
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
      children,
    ),
}));

jest.mock('next/navigation', () => ({
  useParams: jest.fn(() => ({ categoryId: '2' })),
}));

jest.mock('@/hooks/useCategoryTree', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('@headlessui/react', () => {
  const React = require('react');
  const Dialog = ({ as: Element = 'div', onClose, children, ...props }) =>
    React.createElement(Element, props, children);
  Dialog.displayName = 'MockDialog';
  Dialog.Panel = ({ as: Element = 'div', children, ...props }) =>
    React.createElement(Element, props, children);
  Dialog.Panel.displayName = 'MockDialogPanel';
  Dialog.Title = ({ as: Element = 'h2', children, ...props }) =>
    React.createElement(Element, props, children);
  Dialog.Title.displayName = 'MockDialogTitle';

  const Transition = {};
  Transition.Root = ({ show, children }) => (show ? children : null);
  Transition.Root.displayName = 'MockTransitionRoot';
  Transition.Child = ({ children }) => children;
  Transition.Child.displayName = 'MockTransitionChild';

  return { Dialog, Transition };
});

const tree = [
  {
    id: 1,
    name: 'Electrónica',
    children: [{ id: 2, name: 'Computación y audio', children: [] }],
  },
  { id: 3, name: 'Hogar y cocina', children: [] },
];

describe('CategorySidebar', () => {
  beforeEach(() => {
    useCategoryTree.mockReturnValue({
      tree,
      isLoading: false,
      isError: false,
      error: undefined,
    });
  });

  it('does not render the panel when closed', () => {
    render(<CategorySidebar open={false} onClose={jest.fn()} />);

    expect(screen.queryByText('Categorías')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Todas las categorías' })).not.toBeInTheDocument();
  });

  it('shows the all-categories shortcut and the category roots', () => {
    render(<CategorySidebar open onClose={jest.fn()} />);

    expect(screen.getByRole('heading', { name: 'Categorías' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Todas las categorías' })).toHaveAttribute(
      'href',
      '/products/all',
    );
    expect(screen.getByRole('link', { name: 'Electrónica' })).toHaveAttribute(
      'href',
      '/products/1',
    );
    expect(screen.getByRole('link', { name: 'Hogar y cocina' })).toBeInTheDocument();
  });

  it('marks the selected category and expands subcategories', () => {
    const onClose = jest.fn();
    render(<CategorySidebar open onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Mostrar subcategorías de Electrónica' }));

    expect(screen.getByRole('link', { name: 'Computación y audio' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    fireEvent.click(screen.getByRole('link', { name: 'Electrónica' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes from the internal close button', () => {
    const onClose = jest.fn();
    render(<CategorySidebar open onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar catálogo' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders loading and error states', () => {
    useCategoryTree.mockReturnValue({ tree: [], isLoading: true, isError: false });
    const { rerender } = render(<CategorySidebar open onClose={jest.fn()} />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando categorías');

    useCategoryTree.mockReturnValue({
      tree: [],
      isLoading: false,
      isError: true,
      error: { data: { message: 'Sin conexión' } },
    });
    rerender(<CategorySidebar open onClose={jest.fn()} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión');
  });
});
