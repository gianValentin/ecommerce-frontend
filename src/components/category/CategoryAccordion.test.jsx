import { fireEvent, render, screen } from '@testing-library/react';
import CategoryAccordion from './CategoryAccordion';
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

jest.mock('next/navigation', () => ({
  useParams: jest.fn(() => ({ categoryId: '1' })),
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
];

describe('CategoryAccordion', () => {
  beforeEach(() => {
    useCategoryTree.mockReturnValue({
      tree,
      isLoading: false,
      isError: false,
      error: undefined,
    });
  });

  it('renders the categories and closes the mobile menu when navigating', () => {
    const onSelect = jest.fn();
    render(<CategoryAccordion onSelect={onSelect} />);

    expect(screen.getByRole('link', { name: 'Todas las categorías' })).toHaveAttribute(
      'href',
      '/products/all'
    );
    expect(screen.getByRole('link', { name: 'Electrónica' })).toHaveAttribute(
      'aria-current',
      'page'
    );

    fireEvent.click(screen.getByRole('link', { name: 'Todas las categorías' }));

    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('expands subcategories inside the mobile menu', () => {
    render(<CategoryAccordion />);

    expect(screen.queryByRole('link', { name: 'Computación y audio' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Mostrar subcategorías de Electrónica' }));

    expect(screen.getByRole('link', { name: 'Computación y audio' })).toBeInTheDocument();
  });
});
