/**
 * End-to-end exercise of the REST API against a running server.
 *
 * Usage: npm run smoke   (with the API already running on API_URL)
 *
 * It walks the whole shopping flow and also checks that protected resources
 * reject anonymous callers and that one account cannot read another's orders.
 */

const API_URL = process.env.API_URL || 'http://localhost:5000';

let passed = 0;
let failed = 0;

const check = (label, condition, detail = '') => {
  if (condition) {
    passed += 1;
    console.log(`  PASS  ${label}`);
  } else {
    failed += 1;
    console.error(`  FAIL  ${label}${detail ? ` -> ${detail}` : ''}`);
  }
};

/**
 * Minimal cookie jar: enough to keep a login session across requests.
 */
class Session {
  constructor() {
    this.cookies = new Map();
  }

  get header() {
    return [...this.cookies.entries()].map(([name, value]) => `${name}=${value}`).join('; ');
  }

  store(response) {
    const raw = response.headers.getSetCookie?.() || [];

    for (const cookie of raw) {
      const [pair] = cookie.split(';');
      const index = pair.indexOf('=');
      const name = pair.slice(0, index).trim();
      const value = pair.slice(index + 1).trim();

      this.cookies.set(name, value);
    }
  }

  async request(method, path, body) {
    const response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(this.cookies.size ? { Cookie: this.header } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    });

    this.store(response);

    const text = await response.text();
    let data = null;

    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }

    return { status: response.status, data };
  }

  get(path) {
    return this.request('GET', path);
  }

  post(path, body) {
    return this.request('POST', path, body);
  }

  put(path, body) {
    return this.request('PUT', path, body);
  }

  delete(path) {
    return this.request('DELETE', path);
  }
}

const uniqueEmail = (label) => `${label}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@example.com`;

const PAYMENT = {
  cardholderName: 'Ada Lovelace',
  cardNumber: '4242 4242 4242 4242',
  expiry: '12/29',
  cvv: '123'
};

(async () => {
  console.log(`Smoke testing ${API_URL}\n`);

  const anon = new Session();

  console.log('Public endpoints');
  const health = await anon.get('/api/health');
  check('GET /api/health returns 200', health.status === 200, `got ${health.status}`);

  const products = await anon.get('/api/products');
  check(
    'GET /api/products returns a non-empty list',
    products.status === 200 && Array.isArray(products.data) && products.data.length > 0,
    `got ${products.status} with ${products.data?.length} items`
  );

  const firstProduct = products.data[0];
  const secondProduct = products.data[1];

  const oneProduct = await anon.get(`/api/products/${firstProduct.id}`);
  check(
    'GET /api/products/:id returns the product with an image',
    oneProduct.status === 200 && oneProduct.data.id === firstProduct.id && Boolean(oneProduct.data.image),
    `got ${oneProduct.status}`
  );

  const missingProduct = await anon.get('/api/products/999999');
  check('GET /api/products/:id 404s for an unknown id', missingProduct.status === 404, `got ${missingProduct.status}`);

  const badProductId = await anon.get('/api/products/not-a-number');
  check('GET /api/products/:id 404s for a non-numeric id', badProductId.status === 404, `got ${badProductId.status}`);

  const search = await anon.get('/api/products?search=grinder');
  check(
    'GET /api/products?search filters results',
    search.status === 200 && search.data.length > 0 && search.data.length < products.data.length,
    `got ${search.data?.length} of ${products.data?.length}`
  );

  console.log('\nProtected resources reject anonymous callers');
  for (const [method, path] of [
    ['GET', '/api/carts/mine'],
    ['GET', '/api/orders'],
    ['GET', '/api/users/me']
  ]) {
    const result = await anon.request(method, path);
    check(`${method} ${path} returns 401 when signed out`, result.status === 401, `got ${result.status}`);
  }

  const anonCheckout = await anon.post('/api/carts/mine/checkout', { paymentInfo: PAYMENT });
  check('POST checkout returns 401 when signed out', anonCheckout.status === 401, `got ${anonCheckout.status}`);

  const anonStatus = await anon.get('/api/auth/logged_in');
  check(
    'GET /api/auth/logged_in reports a signed-out session as 200 + loggedIn:false',
    anonStatus.status === 200 && anonStatus.data.loggedIn === false,
    `got ${anonStatus.status}`
  );

  console.log('\nRegistration and session');
  const shopper = new Session();
  const email = uniqueEmail('shopper');

  const weakPassword = await shopper.post('/api/auth/register', { email, password: 'short' });
  check('POST /api/auth/register rejects a short password', weakPassword.status === 400, `got ${weakPassword.status}`);

  const badEmail = await shopper.post('/api/auth/register', { email: 'not-an-email', password: 'hunter2hunter2' });
  check('POST /api/auth/register rejects an invalid email', badEmail.status === 400, `got ${badEmail.status}`);

  const registered = await shopper.post('/api/auth/register', {
    email,
    password: 'hunter2hunter2',
    firstName: 'Ada',
    lastName: 'Lovelace'
  });
  check(
    'POST /api/auth/register creates an account and signs in',
    registered.status === 201 && registered.data.loggedIn === true && registered.data.user.id > 0,
    `got ${registered.status}`
  );
  check(
    'the registration response never includes a password hash',
    registered.data?.user && !('password' in registered.data.user),
    'password field present'
  );
  check(
    'a new account starts with an empty cart',
    registered.data?.cart?.items?.length === 0 && registered.data.cart.total === 0,
    JSON.stringify(registered.data?.cart?.items)
  );

  const duplicate = await new Session().post('/api/auth/register', { email, password: 'hunter2hunter2' });
  check('POST /api/auth/register rejects a duplicate email with 409', duplicate.status === 409, `got ${duplicate.status}`);

  const status = await shopper.get('/api/auth/logged_in');
  check(
    'GET /api/auth/logged_in reports the active session',
    status.status === 200 && status.data.loggedIn === true && status.data.user.email === email,
    `got ${status.status}`
  );

  console.log('\nCart');
  const added = await shopper.post('/api/carts/mine/items', { productId: firstProduct.id, qty: 2 });
  check(
    'POST /api/carts/mine/items adds a product',
    added.status === 201 && added.data.items.length === 1 && added.data.items[0].qty === 2,
    JSON.stringify(added.data?.items)
  );
  check(
    'the cart total reflects unit price x quantity',
    added.data.total === firstProduct.price * 2,
    `${added.data.total} vs ${firstProduct.price * 2}`
  );

  const addedAgain = await shopper.post('/api/carts/mine/items', { productId: firstProduct.id, qty: 1 });
  check(
    'adding the same product again bumps quantity instead of duplicating the line',
    addedAgain.data.items.length === 1 && addedAgain.data.items[0].qty === 3,
    JSON.stringify(addedAgain.data?.items)
  );

  const badQty = await shopper.post('/api/carts/mine/items', { productId: firstProduct.id, qty: 0 });
  check('POST /api/carts/mine/items rejects a quantity of 0', badQty.status === 400, `got ${badQty.status}`);

  const missingProductAdd = await shopper.post('/api/carts/mine/items', { productId: 999999, qty: 1 });
  check('POST /api/carts/mine/items 404s for an unknown product', missingProductAdd.status === 404, `got ${missingProductAdd.status}`);

  const cartItemId = addedAgain.data.items[0].cartItemId;
  const updated = await shopper.put(`/api/carts/mine/items/${cartItemId}`, { qty: 1 });
  check(
    'PUT /api/carts/mine/items/:id changes the quantity',
    updated.status === 200 && updated.data.items[0].qty === 1,
    JSON.stringify(updated.data?.items)
  );

  await shopper.post('/api/carts/mine/items', { productId: secondProduct.id, qty: 4 });
  const twoLines = await shopper.get('/api/carts/mine');
  check('the cart holds multiple distinct products', twoLines.data.items.length === 2, `got ${twoLines.data.items.length}`);

  const secondLine = twoLines.data.items.find((item) => item.productId === secondProduct.id);
  const removed = await shopper.delete(`/api/carts/mine/items/${secondLine.cartItemId}`);
  check(
    'DELETE /api/carts/mine/items/:id removes the line',
    removed.status === 200 && removed.data.items.length === 1,
    JSON.stringify(removed.data?.items)
  );

  console.log('\nCheckout');
  const noPayment = await shopper.post('/api/carts/mine/checkout', { paymentInfo: { cardholderName: 'Ada' } });
  check('POST checkout rejects incomplete payment details', noPayment.status === 400, `got ${noPayment.status}`);

  const badCard = await shopper.post('/api/carts/mine/checkout', {
    paymentInfo: { ...PAYMENT, cardNumber: '12' }
  });
  check('POST checkout rejects a malformed card number', badCard.status === 400, `got ${badCard.status}`);

  const expectedTotal = removed.data.total;
  const order = await shopper.post('/api/carts/mine/checkout', { paymentInfo: PAYMENT });
  check(
    'POST checkout creates a COMPLETE order',
    order.status === 201 && order.data.status === 'COMPLETE',
    `got ${order.status} / ${order.data?.status}`
  );
  check(
    'the order total matches the cart total',
    order.data.total === expectedTotal,
    `${order.data?.total} vs ${expectedTotal}`
  );
  check(
    'the order persists its line items',
    Array.isArray(order.data.items) && order.data.items.length === 1 && order.data.items[0].name === firstProduct.name,
    JSON.stringify(order.data?.items)
  );

  const freshCart = await shopper.get('/api/carts/mine');
  check(
    'checking out leaves the shopper with a new empty cart',
    freshCart.data.items.length === 0 && freshCart.data.id !== removed.data.id,
    JSON.stringify(freshCart.data?.items)
  );

  const emptyCheckout = await shopper.post('/api/carts/mine/checkout', { paymentInfo: PAYMENT });
  check('POST checkout rejects an empty cart', emptyCheckout.status === 400, `got ${emptyCheckout.status}`);

  console.log('\nOrder history');
  const orders = await shopper.get('/api/orders');
  check(
    'GET /api/orders lists the order',
    orders.status === 200 && orders.data.length === 1 && orders.data[0].id === order.data.id,
    `got ${orders.data?.length} orders`
  );
  check('order summaries include an item count', orders.data[0].itemCount === 1, `got ${orders.data[0]?.itemCount}`);

  const orderDetail = await shopper.get(`/api/orders/${order.data.id}`);
  check(
    'GET /api/orders/:id returns the order with items',
    orderDetail.status === 200 && orderDetail.data.items.length === 1,
    `got ${orderDetail.status}`
  );

  console.log('\nCross-account isolation');
  const intruder = new Session();
  await intruder.post('/api/auth/register', { email: uniqueEmail('intruder'), password: 'hunter2hunter2' });

  const stolenOrder = await intruder.get(`/api/orders/${order.data.id}`);
  check('another user reading the order gets 403', stolenOrder.status === 403, `got ${stolenOrder.status}`);

  const stolenCartItem = await intruder.put(`/api/carts/mine/items/${cartItemId}`, { qty: 99 });
  check('another user editing the cart line gets 403 or 404', [403, 404].includes(stolenCartItem.status), `got ${stolenCartItem.status}`);

  const stolenProfile = await intruder.get(`/api/users/${registered.data.user.id}`);
  check('another user reading the profile gets 403', stolenProfile.status === 403, `got ${stolenProfile.status}`);

  const intruderOrders = await intruder.get('/api/orders');
  check('order history is scoped per user', intruderOrders.data.length === 0, `got ${intruderOrders.data?.length}`);

  console.log('\nProfile and logout');
  const profile = await shopper.get('/api/users/me');
  check('GET /api/users/me returns the profile', profile.status === 200 && profile.data.email === email, `got ${profile.status}`);

  const renamed = await shopper.put(`/api/users/${registered.data.user.id}`, { firstName: 'Grace' });
  check('PUT /api/users/:id updates the profile', renamed.status === 200 && renamed.data.firstName === 'Grace', `got ${renamed.status}`);

  const loggedOut = await shopper.post('/api/auth/logout');
  check('POST /api/auth/logout succeeds', loggedOut.status === 200, `got ${loggedOut.status}`);

  const afterLogout = await shopper.get('/api/carts/mine');
  check('the session is dead after logout', afterLogout.status === 401, `got ${afterLogout.status}`);

  console.log('\nLogin');
  const relogin = new Session();
  const wrongPassword = await relogin.post('/api/auth/login', { email, password: 'wrongwrongwrong' });
  check('POST /api/auth/login rejects a wrong password', wrongPassword.status === 401, `got ${wrongPassword.status}`);

  const unknownUser = await relogin.post('/api/auth/login', { email: 'nobody@example.com', password: 'hunter2hunter2' });
  check('POST /api/auth/login rejects an unknown email', unknownUser.status === 401, `got ${unknownUser.status}`);

  const loggedIn = await relogin.post('/api/auth/login', { email, password: 'hunter2hunter2' });
  check(
    'POST /api/auth/login signs the user back in',
    loggedIn.status === 200 && loggedIn.data.loggedIn === true,
    `got ${loggedIn.status}`
  );

  const historyAfterRelogin = await relogin.get('/api/orders');
  check('order history survives a new session', historyAfterRelogin.data.length === 1, `got ${historyAfterRelogin.data?.length}`);

  const providers = await anon.get('/api/auth/providers');
  check(
    'GET /api/auth/providers reports provider availability',
    providers.status === 200 && typeof providers.data.google === 'boolean',
    `got ${providers.status}`
  );

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((err) => {
  console.error('\nSmoke test crashed:', err);
  process.exit(1);
});
