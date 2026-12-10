import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Nav from './Nav'
import { useLogoutMutation } from '@/redux/feature/auth/authApiSlice'
import { usePathname, useRouter } from 'next/navigation'
import { renderWithProviders } from '@/test-utils/renderWithProviders'

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, ...props }) => require('react').createElement('a', { href, ...props }, children),
}))

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ priority, fetchPriority, ...props }) => require('react').createElement('img', props),
}))

jest.mock('@/redux/feature/auth/authApiSlice', () => ({
  useLogoutMutation: jest.fn(),
}))

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
  useRouter: jest.fn(),
}))

jest.mock('@/components/category/CategorySidebar', () => ({
  __esModule: true,
  default: ({ open }) => require('react').createElement('div', {
    'data-testid': 'category-sidebar',
    'data-open': open ? 'true' : 'false',
  }),
}))

jest.mock('@/components/category/CategoryAccordion', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { 'data-testid': 'category-accordion' }),
}))

jest.mock('@/components/product/ProductSearch', () => ({
  __esModule: true,
  default: ({ instanceId }) => require('react').createElement('div', {
    'data-testid': `product-search-${instanceId}`,
  }),
}))

jest.mock('@headlessui/react', () => {
  const React = require('react')
  const Disclosure = ({ as: Element = 'div', children, ...props }) =>
    React.createElement(Element, props, typeof children === 'function' ? children({ open: false, close: () => {} }) : children)
  Disclosure.Button = ({ as: Element = 'button', children, ...props }) =>
    React.createElement(Element, props, children)
  Disclosure.Button.displayName = 'MockDisclosureButton'
  Disclosure.Panel = ({ as: Element = 'div', children, ...props }) =>
    React.createElement(Element, props, children)
  Disclosure.Panel.displayName = 'MockDisclosurePanel'

  const Menu = ({ as: Element = 'div', children, ...props }) =>
    React.createElement(Element, props, children)
  Menu.Button = ({ as: Element = 'button', children, ...props }) =>
    React.createElement(Element, props, children)
  Menu.Button.displayName = 'MockMenuButton'
  Menu.Items = ({ as: Element = 'div', children, ...props }) =>
    React.createElement(Element, props, children)
  Menu.Items.displayName = 'MockMenuItems'
  Menu.Item = ({ children }) => {
    const item = typeof children === 'function' ? children({ active: false }) : children
    return React.cloneElement(item, { role: 'menuitem' })
  }

  const Transition = ({ children }) => children
  Transition.Child = ({ children }) => children

  return { Disclosure, Menu, Transition }
})

describe('Nav profile navigation', () => {
  const mockPush = jest.fn()
  const mockLogout = jest.fn(() => ({ unwrap: () => Promise.resolve() }))

  beforeEach(() => {
    jest.clearAllMocks()
    useLogoutMutation.mockReturnValue([mockLogout])
    usePathname.mockReturnValue('/')
    useRouter.mockReturnValue({ push: mockPush })
  })

  it('renders the product search for desktop and mobile navigation', () => {
    renderWithProviders(<Nav />)

    expect(screen.getByTestId('product-search-desktop')).toBeInTheDocument()
    expect(screen.getByTestId('product-search-mobile')).toBeInTheDocument()
  })

  it('opens the catalog sidebar and shows the demonstrative close icon', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Nav />)

    const closedButton = screen.getByRole('button', { name: 'Abrir catálogo' })
    expect(closedButton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByTestId('category-sidebar')).toHaveAttribute('data-open', 'false')

    await act(async () => {
      await user.click(closedButton)
    })

    const openButton = screen.getByRole('button', { name: 'Catálogo abierto' })
    expect(openButton).toHaveAttribute('aria-expanded', 'true')
    expect(openButton).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByTestId('category-sidebar')).toHaveAttribute('data-open', 'true')

    await act(async () => {
      await user.click(openButton)
    })

    expect(screen.getByRole('button', { name: 'Catálogo abierto' })).toBeInTheDocument()
    expect(screen.getByTestId('category-sidebar')).toHaveAttribute('data-open', 'true')
  })

  it('keeps the mobile category menu alongside the catalog sidebar', () => {
    renderWithProviders(<Nav />)

    expect(screen.getByTestId('category-accordion')).toBeInTheDocument()
  })

  it('opens the profile page from the account menu', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <Nav />,
      { preloadedState: { user: { userSession: { firstname: 'Ada' }, status: 'idle' } } }
    )

    await user.click(screen.getByRole('button', { name: 'Open user menu' }))
    await user.click(screen.getByRole('menuitem', { name: 'Perfil' }))

    expect(mockPush).toHaveBeenCalledWith('/profile')
  })

  it('revokes the server session before clearing the local account', async () => {
    const user = userEvent.setup()
    const { store } = renderWithProviders(
      <Nav />,
      {
        preloadedState: {
          auth: { access_token: 'access', username: 'Ada', role: 'USER', modal_auth_status: 'idle' },
          user: { userSession: { firstname: 'Ada' }, status: 'idle' },
        },
      }
    )

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Open user menu' }))
      await user.click(screen.getByRole('menuitem', { name: 'Cerrar Sesión' }))
    })

    await waitFor(() => expect(store.getState().auth.access_token).toBeNull())
    expect(mockLogout).toHaveBeenCalledTimes(1)
    expect(store.getState().user.userSession).toBeNull()
  })
})
