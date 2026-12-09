import { fireEvent, render, screen } from '@testing-library/react';
import ProductSortGrid from './ProductSortGrid';

jest.mock('@headlessui/react', () => {
  const React = require('react');
  const Menu = ({ children, ...props }) => React.createElement('div', props, children);
  Menu.Button = ({ as: Element = 'button', children, ...props }) =>
    React.createElement(Element, props, children);
  Menu.Button.displayName = 'MockMenuButton';
  Menu.Items = ({ children, ...props }) => React.createElement('div', props, children);
  Menu.Items.displayName = 'MockMenuItems';
  Menu.Item = ({ children }) => {
    const item = typeof children === 'function' ? children({ active: false, close: () => {} }) : children;
    return React.cloneElement(item);
  };
  const Transition = ({ children }) => children;
  return { Menu, Transition };
});

describe('ProductSortGrid', () => {
  it('shows the current order in Spanish', () => {
    render(<ProductSortGrid value="price-asc" />);

    expect(screen.getByRole('button', { name: 'Ordenar por: Precio: menor a mayor' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Precio: menor a mayor' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('lists all supported orders and reports the selected one', () => {
    const onChange = jest.fn();
    render(<ProductSortGrid value="newest" onChange={onChange} />);

    expect(screen.getByRole('button', { name: 'Más recientes' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Mejor valorados' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Precio: mayor a menor' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nombre: A-Z' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Precio: menor a mayor' }));

    expect(onChange).toHaveBeenCalledWith('price-asc');
  });
});
