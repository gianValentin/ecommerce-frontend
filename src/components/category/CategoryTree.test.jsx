import { fireEvent, render, screen } from '@testing-library/react';
import CategoryTree from './CategoryTree';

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

const categories = [
  {
    id: 1,
    name: 'Electrónica',
    children: [
      {
        id: 2,
        name: 'Computación y audio',
        children: [{ id: 4, name: 'Portátiles', children: [] }],
      },
    ],
  },
  { id: 3, name: 'Hogar y cocina', children: [] },
];

describe('CategoryTree', () => {
  it('renders roots and only reveals children when expanded', () => {
    render(<CategoryTree categories={categories} />);

    expect(screen.getByRole('link', { name: 'Electrónica' })).toHaveAttribute('href', '/products/1');
    expect(screen.queryByRole('link', { name: 'Computación y audio' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Mostrar subcategorías de Electrónica' }));

    expect(screen.getByRole('link', { name: 'Computación y audio' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Mostrar subcategorías de Computación y audio' })
    ).toBeInTheDocument();
  });

  it('supports nested levels', () => {
    render(<CategoryTree categories={categories} />);

    fireEvent.click(screen.getByRole('button', { name: 'Mostrar subcategorías de Electrónica' }));
    fireEvent.click(
      screen.getByRole('button', { name: 'Mostrar subcategorías de Computación y audio' })
    );

    expect(screen.getByRole('link', { name: 'Portátiles' })).toHaveAttribute('href', '/products/4');
  });

  it('marks the selected category and notifies the selection', () => {
    const onSelect = jest.fn();
    render(
      <CategoryTree categories={categories} selectedCategoryId="3" onSelect={onSelect} />
    );

    expect(screen.getByRole('link', { name: 'Hogar y cocina' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getByRole('link', { name: 'Electrónica' })).not.toHaveAttribute('aria-current');

    fireEvent.click(screen.getByRole('link', { name: 'Electrónica' }));

    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
