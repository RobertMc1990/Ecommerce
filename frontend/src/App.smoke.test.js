import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';

import App from './components/App';
import { createStore } from './store';

// The API layer is mocked so these tests exercise the UI and its state handling
// without needing a running server or a database.
jest.mock('./apis/auth');
jest.mock('./apis/products');
jest.mock('./apis/cart');
jest.mock('./apis/orders');
jest.mock('./apis/users');

import * as authApi from './apis/auth';
import * as cartApi from './apis/cart';
import * as ordersApi from './apis/orders';
import * as productsApi from './apis/products';

const PRODUCTS = [
  {
    id: 1,
    name: 'Aeropress Coffee Maker',
    description: 'A lightweight immersion brewer.',
    price: 3999,
    image: 'https://example.test/aeropress.jpg'
  },
  {
    id: 2,
    name: 'Burr Coffee Grinder',
    description: 'Forty grind settings.',
    price: 8950,
    image: 'https://example.test/grinder.jpg'
  }
];

const USER = { id: 7, email: 'shopper@example.test', firstName: 'Ada', lastName: 'Lovelace' };

const EMPTY_CART = { id: 3, items: [], total: 0 };

const FILLED_CART = {
  id: 3,
  total: 7998,
  items: [
    {
      cartItemId: 11,
      productId: 1,
      name: 'Aeropress Coffee Maker',
      description: 'A lightweight immersion brewer.',
      image: 'https://example.test/aeropress.jpg',
      price: 3999,
      qty: 2
    }
  ]
};

const signedOut = { loggedIn: false, user: null, cart: null };
const signedIn = { loggedIn: true, user: USER, cart: FILLED_CART };

const renderApp = (route = '/') => {
  const store = createStore();

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>
        <App />
      </MemoryRouter>
    </Provider>
  );

  return store;
};

beforeEach(() => {
  jest.clearAllMocks();

  productsApi.fetchProducts.mockResolvedValue(PRODUCTS);
  productsApi.fetchProduct.mockResolvedValue(PRODUCTS[0]);
  authApi.fetchProviders.mockResolvedValue({ google: false, facebook: false });
  authApi.fetchSession.mockResolvedValue(signedOut);
  cartApi.fetchCart.mockResolvedValue(EMPTY_CART);
  ordersApi.fetchOrders.mockResolvedValue([]);
});

describe('product browsing', () => {
  test('the listing shows each product with its price and image', async () => {
    renderApp('/');

    expect(await screen.findByText('Aeropress Coffee Maker')).toBeInTheDocument();
    expect(screen.getByText('Burr Coffee Grinder')).toBeInTheDocument();
    expect(screen.getByText('$39.99')).toBeInTheDocument();
    expect(screen.getByText('$89.50')).toBeInTheDocument();
    expect(screen.getByAltText('Aeropress Coffee Maker')).toHaveAttribute(
      'src',
      'https://example.test/aeropress.jpg'
    );
  });

  test('a product links through to its details page', async () => {
    renderApp('/');

    const card = await screen.findByText('Aeropress Coffee Maker');
    expect(card.closest('a')).toHaveAttribute('href', '/products/1');
  });

  test('the details page shows the description and an add-to-cart control', async () => {
    renderApp('/products/1');

    expect(await screen.findByRole('heading', { name: 'Aeropress Coffee Maker' })).toBeInTheDocument();
    expect(screen.getByText('A lightweight immersion brewer.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add to cart/i })).toBeInTheDocument();
  });
});

describe('protected resources', () => {
  test('an anonymous visit to the cart lands on the login page', async () => {
    renderApp('/cart');

    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(cartApi.fetchCart).not.toHaveBeenCalled();
  });

  test('an anonymous visit to order history lands on the login page', async () => {
    renderApp('/orders');

    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(ordersApi.fetchOrders).not.toHaveBeenCalled();
  });

  test('adding to the cart while signed out redirects to login with an explanation', async () => {
    renderApp('/products/1');

    await userEvent.click(await screen.findByRole('button', { name: /add to cart/i }));

    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(screen.getByText('Log in to add items to your cart.')).toBeInTheDocument();
    expect(cartApi.addCartItem).not.toHaveBeenCalled();
  });

  test('signing in returns the visitor to the page they were blocked from', async () => {
    authApi.login.mockResolvedValue({ loggedIn: true, user: USER, cart: EMPTY_CART });
    cartApi.addCartItem.mockResolvedValue(FILLED_CART);

    renderApp('/cart');

    await screen.findByRole('heading', { name: /welcome back/i });

    await userEvent.type(screen.getByLabelText(/email/i), USER.email);
    await userEvent.type(screen.getByLabelText(/password/i), 'hunter2hunter2');
    await userEvent.click(screen.getByRole('button', { name: /^log in$/i }));

    // Anchored so it matches the page title and not the "Your cart is empty" notice.
    expect(await screen.findByRole('heading', { name: /^your cart$/i })).toBeInTheDocument();
  });
});

describe('signed-in experience', () => {
  beforeEach(() => {
    authApi.fetchSession.mockResolvedValue(signedIn);
    cartApi.fetchCart.mockResolvedValue(FILLED_CART);
  });

  test('the header shows the cart count from the restored session', async () => {
    renderApp('/');

    // Two units of one product should count as 2, not 1.
    expect(await screen.findByText('2')).toBeInTheDocument();
  });

  test('the cart lists items with a line total and an overall total', async () => {
    renderApp('/cart');

    expect(await screen.findByRole('heading', { name: /your cart/i })).toBeInTheDocument();
    expect(screen.getByText('$39.99 each')).toBeInTheDocument();
    expect(screen.getAllByText('$79.98').length).toBeGreaterThan(0);
  });

  test('changing the quantity sends an update to the API', async () => {
    cartApi.updateCartItem.mockResolvedValue({
      ...FILLED_CART,
      total: 11997,
      items: [{ ...FILLED_CART.items[0], qty: 3 }]
    });

    renderApp('/cart');

    await screen.findByRole('heading', { name: /your cart/i });
    await userEvent.click(screen.getByRole('button', { name: /increase quantity/i }));

    await waitFor(() =>
      expect(cartApi.updateCartItem).toHaveBeenCalledWith({ cartItemId: 11, qty: 3 })
    );
  });

  test('removing an item sends a delete to the API', async () => {
    cartApi.removeCartItem.mockResolvedValue(EMPTY_CART);

    renderApp('/cart');

    await screen.findByRole('heading', { name: /your cart/i });
    await userEvent.click(
      screen.getByRole('button', { name: /remove aeropress coffee maker from your cart/i })
    );

    await waitFor(() => expect(cartApi.removeCartItem).toHaveBeenCalledWith(11));
  });

  test('logging out clears the session and the cart badge', async () => {
    authApi.logout.mockResolvedValue({ loggedIn: false });

    renderApp('/');

    await userEvent.click(await screen.findByRole('button', { name: /open the account menu/i }));
    await userEvent.click(screen.getByRole('menuitem', { name: /log out/i }));

    // The signed-out header offers Sign up, which is a router link rather than a button.
    expect(await screen.findByRole('link', { name: /sign up/i })).toBeInTheDocument();
    expect(authApi.logout).toHaveBeenCalled();
  });
});

describe('checkout', () => {
  beforeEach(() => {
    authApi.fetchSession.mockResolvedValue(signedIn);
    cartApi.fetchCart.mockResolvedValue(FILLED_CART);
  });

  test('the form rejects malformed payment details before calling the API', async () => {
    renderApp('/checkout');

    await screen.findByRole('heading', { name: /^checkout$/i });

    await userEvent.type(screen.getByLabelText(/name on card/i), 'Ada Lovelace');
    await userEvent.type(screen.getByLabelText(/card number/i), '12');
    await userEvent.type(screen.getByLabelText(/expiry/i), '13/29');
    await userEvent.type(screen.getByLabelText(/cvv/i), '1');
    await userEvent.click(screen.getByRole('button', { name: /pay/i }));

    expect(await screen.findByText(/between 13 and 19 digits/i)).toBeInTheDocument();
    expect(screen.getByText('Use MM/YY')).toBeInTheDocument();
    expect(cartApi.checkout).not.toHaveBeenCalled();
  });

  test('a valid payment places the order and shows the confirmed order', async () => {
    const order = {
      id: 42,
      total: 7998,
      status: 'COMPLETE',
      created: '2026-08-24T12:00:00.000Z',
      items: [
        {
          id: 90,
          orderId: 42,
          productId: 1,
          name: 'Aeropress Coffee Maker',
          description: 'A lightweight immersion brewer.',
          image: 'https://example.test/aeropress.jpg',
          price: 3999,
          qty: 2
        }
      ]
    };

    cartApi.checkout.mockResolvedValue(order);
    ordersApi.fetchOrder.mockResolvedValue(order);

    renderApp('/checkout');

    await screen.findByRole('heading', { name: /^checkout$/i });

    await userEvent.type(screen.getByLabelText(/name on card/i), 'Ada Lovelace');
    await userEvent.type(screen.getByLabelText(/card number/i), '4242424242424242');
    await userEvent.type(screen.getByLabelText(/expiry/i), '12/29');
    await userEvent.type(screen.getByLabelText(/cvv/i), '123');
    await userEvent.click(screen.getByRole('button', { name: /pay/i }));

    await waitFor(() =>
      expect(cartApi.checkout).toHaveBeenCalledWith({
        cardholderName: 'Ada Lovelace',
        cardNumber: '4242424242424242',
        expiry: '12/29',
        cvv: '123'
      })
    );

    expect(await screen.findByRole('heading', { name: /order #42/i })).toBeInTheDocument();
    expect(screen.getByText(/thank you for your order/i)).toBeInTheDocument();
    expect(screen.getByText('COMPLETE')).toBeInTheDocument();
  });
});

describe('order history', () => {
  beforeEach(() => {
    authApi.fetchSession.mockResolvedValue(signedIn);
  });

  test('past orders are listed with status, total and a link to the details', async () => {
    ordersApi.fetchOrders.mockResolvedValue([
      { id: 42, total: 7998, status: 'COMPLETE', created: '2026-08-20T10:00:00.000Z', itemCount: 2 }
    ]);

    renderApp('/orders');

    const heading = await screen.findByRole('heading', { name: /order #42/i });
    const row = heading.closest('div').parentElement;

    expect(within(row).getByText('COMPLETE')).toBeInTheDocument();
    expect(within(row).getByText('$79.98')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view details/i })).toHaveAttribute('href', '/orders/42');
  });

  test('an empty history invites the visitor to start shopping', async () => {
    renderApp('/orders');

    expect(await screen.findByText(/no orders yet/i)).toBeInTheDocument();
  });
});

describe('registration', () => {
  test('mismatched passwords are caught before the API is called', async () => {
    renderApp('/register');

    await userEvent.type(screen.getByLabelText(/email/i), 'new@example.test');
    await userEvent.type(screen.getByLabelText(/^password/i), 'hunter2hunter2');
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'different');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText('The passwords do not match')).toBeInTheDocument();
    expect(authApi.register).not.toHaveBeenCalled();
  });

  test('a successful registration signs the visitor in', async () => {
    authApi.register.mockResolvedValue({ loggedIn: true, user: USER, cart: EMPTY_CART });

    renderApp('/register');

    await userEvent.type(screen.getByLabelText(/email/i), 'new@example.test');
    await userEvent.type(screen.getByLabelText(/^password/i), 'hunter2hunter2');
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'hunter2hunter2');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => expect(authApi.register).toHaveBeenCalled());
    expect(await screen.findByRole('heading', { name: /coffee gear/i })).toBeInTheDocument();
  });

  test('a rejected registration surfaces the server message', async () => {
    authApi.register.mockRejectedValue(new Error('That email address is already registered'));

    renderApp('/register');

    await userEvent.type(screen.getByLabelText(/email/i), 'taken@example.test');
    await userEvent.type(screen.getByLabelText(/^password/i), 'hunter2hunter2');
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'hunter2hunter2');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText('That email address is already registered')).toBeInTheDocument();
  });
});

describe('third-party login', () => {
  test('providers the server cannot honour are disabled', async () => {
    renderApp('/login');

    const googleButton = await screen.findByRole('button', { name: /continue with google/i });
    expect(googleButton).toBeDisabled();
  });

  test('configured providers become real links to the OAuth entry point', async () => {
    authApi.fetchProviders.mockResolvedValue({ google: true, facebook: false });

    renderApp('/login');

    const googleLink = await screen.findByRole('link', { name: /continue with google/i });
    expect(googleLink).toHaveAttribute('href', '/api/auth/google');
    expect(screen.getByRole('button', { name: /continue with facebook/i })).toBeDisabled();
  });
});
