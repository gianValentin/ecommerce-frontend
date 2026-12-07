import { render, screen } from '@testing-library/react';
import OrderDetailShipping from './OrderDetailShipping';

describe('OrderDetailShipping', () => {
  it('shows the shipping method, cost, and saved address for a delivery order', () => {
    render(
      <OrderDetailShipping
        order={{
          shippingMethodName: 'Serpost Delivery',
          shippingMethodType: 'DELIVERY',
          shippingCost: 12,
          shippingAddressId: 31,
          shippingAddressName: 'Casa',
          shippingAddress: 'Av. Larco 123',
          shippingDistrict: 'Miraflores',
          shippingProvince: 'Lima',
          shippingDepartment: 'Lima',
          shippingReference: 'Frente al parque',
        }}
      />
    );

    expect(screen.getByText('Serpost Delivery')).toBeInTheDocument();
    expect(screen.getByText('Costo de envío: S/. 12.00')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Dirección de envío' })).toBeInTheDocument();
    expect(screen.getByText('Casa')).toBeInTheDocument();
    expect(screen.getByText('Av. Larco 123')).toBeInTheDocument();
    expect(screen.getByText('Miraflores, Lima, Lima')).toBeInTheDocument();
    expect(screen.getByText('Referencia: Frente al parque')).toBeInTheDocument();
  });

  it('does not display an address for a pickup order', () => {
    render(
      <OrderDetailShipping
        order={{
          shippingMethodName: 'Recojo en tienda',
          shippingMethodType: 'PICKUP',
          shippingCost: 0,
          shippingAddressId: null,
        }}
      />
    );

    expect(screen.getByText('Recojo en tienda')).toBeInTheDocument();
    expect(screen.getByText('No requiere dirección de entrega')).toBeInTheDocument();
    expect(screen.getByText('Costo de envío: Gratis')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Dirección de envío' })).not.toBeInTheDocument();
  });

  it('shows a fallback for older orders without saved shipping data', () => {
    render(<OrderDetailShipping order={{ shippingMethodType: null }} />);

    expect(screen.getByText('No hay información del método de envío para este pedido.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Dirección de envío' })).not.toBeInTheDocument();
  });
});
