import { render, screen } from '@testing-library/react'
import Descriptions from './Descriptions'

describe('Descriptions', () => {
  it('renders the description and warranty HTML with ordered specifications', () => {
    render(
      <Descriptions
        product={{
          productDetail: {
            descripciones: '<p>Tejido <strong>suave</strong></p>',
            detalleGarantia: '<p>Garantía de <em>12 meses</em></p>',
            especificaciones: [
              { id: 2, nombre: 'Material', valor: 'Algodón', orden: 2 },
              { id: 1, nombre: 'Color', valor: 'Negro', orden: 1 },
            ],
          },
        }}
      />
    )

    expect(screen.getByRole('heading', { name: 'Descripción' })).toBeInTheDocument()
    expect(screen.getByText('Tejido')).toBeInTheDocument()
    expect(screen.getByText('suave').tagName).toBe('STRONG')
    expect(screen.getByRole('heading', { name: 'Especificaciones' })).toBeInTheDocument()
    expect(screen.getAllByRole('term').map((term) => term.textContent)).toEqual(['Color', 'Material'])
    expect(screen.getByRole('heading', { name: 'Garantía' })).toBeInTheDocument()
    expect(screen.getByText('12 meses').tagName).toBe('EM')
  })

  it('shows a fallback when a product has no detail record', () => {
    render(<Descriptions product={{ productDetail: null }} />)

    expect(screen.getByText('No hay información detallada disponible para este producto.')).toBeInTheDocument()
  })
})
