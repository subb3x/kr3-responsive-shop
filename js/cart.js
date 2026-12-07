// Корзина: данные и все расчёты (сумма, скидка, итог) приходят с Go-сервера.
const cartCounters = document.querySelectorAll('[data-cart-count]');

function showCartCount(count) {
  cartCounters.forEach(counter => {
    counter.textContent = count;
  });
}

async function loadCart() {
  if (!getToken()) {
    showCartCount(0);
    return null;
  }
  const cart = await api('/cart');
  showCartCount(cart.count);
  return cart;
}

// Кнопка «В корзину» на странице игры.
document.addEventListener('click', async event => {
  const button = event.target.closest('[data-add-to-cart]');
  if (!button) return;
  const status = document.querySelector('[data-cart-status]');

  if (!getToken()) {
    status.replaceChildren('Чтобы добавить игру в корзину, ', createLink('account.html', 'войдите в личный кабинет'), '.');
    return;
  }

  button.disabled = true;
  try {
    const cart = await api('/cart', 'POST', {productId: button.dataset.addToCart, quantity: 1});
    showCartCount(cart.count);
    status.replaceChildren('Игра добавлена в корзину. ', createLink('cart.html', 'Перейти в корзину'));
  } catch (error) {
    status.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

// Страница cart.html.
const cartPage = document.querySelector('[data-cart-page]');

function cartRow(item) {
  const row = document.createElement('tr');

  const nameCell = document.createElement('th');
  nameCell.scope = 'row';
  nameCell.append(createLink(`product.html?id=${encodeURIComponent(item.id)}`, item.name));

  const priceCell = document.createElement('td');
  priceCell.textContent = item.priceText;

  const quantityCell = document.createElement('td');
  const quantityLabel = document.createElement('label');
  quantityLabel.className = 'sr-only';
  quantityLabel.htmlFor = `quantity-${item.id}`;
  quantityLabel.textContent = `Количество: ${item.name}`;
  const quantity = document.createElement('input');
  quantity.id = `quantity-${item.id}`;
  quantity.type = 'number';
  quantity.min = 1;
  quantity.max = 99;
  quantity.value = item.quantity;
  quantity.dataset.cartQuantity = item.id;
  quantityCell.append(quantityLabel, quantity);

  const sumCell = document.createElement('td');
  sumCell.textContent = item.sumText;

  const removeCell = document.createElement('td');
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'button outline';
  remove.dataset.cartRemove = item.id;
  remove.textContent = 'Удалить';
  remove.setAttribute('aria-label', `Удалить из корзины: ${item.name}`);
  removeCell.append(remove);

  row.append(nameCell, priceCell, quantityCell, sumCell, removeCell);
  return row;
}

function renderCartPage(cart) {
  const message = cartPage.querySelector('[data-cart-message]');
  const content = cartPage.querySelector('[data-cart-content]');
  const hasItems = cart.items.length > 0;

  message.textContent = hasItems ? cart.summary : 'Корзина пуста. Добавьте игры на странице товара.';
  content.hidden = !hasItems;
  cartPage.querySelector('[data-cart-items]').replaceChildren(...cart.items.map(cartRow));
  cartPage.querySelector('[data-cart-total]').textContent = cart.totalText;
  cartPage.querySelector('[data-cart-discount]').textContent = cart.discountPercent
    ? `${cart.discountPercent} % (−${cart.discountText})`
    : 'нет (скидка 5 % от 5 000 ₽, 10 % от 10 000 ₽)';
  cartPage.querySelector('[data-cart-final]').textContent = cart.finalTotalText;
  showCartCount(cart.count);
}

async function updateCart(request) {
  const message = cartPage.querySelector('[data-cart-message]');
  try {
    renderCartPage(await request());
  } catch (error) {
    message.textContent = error.message;
  }
}

if (cartPage) {
  const message = cartPage.querySelector('[data-cart-message]');
  if (!getToken()) {
    message.replaceChildren('Корзина доступна после входа. ', createLink('account.html', 'Войти в личный кабинет'));
  } else {
    updateCart(() => api('/cart'));
  }

  cartPage.addEventListener('change', event => {
    const input = event.target.closest('[data-cart-quantity]');
    if (!input) return;
    const quantity = Number(input.value);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      message.textContent = 'Количество должно быть целым числом от 1 до 99.';
      return;
    }
    updateCart(() => api(`/cart/${encodeURIComponent(input.dataset.cartQuantity)}`, 'PUT', {quantity}));
  });

  cartPage.addEventListener('click', event => {
    const button = event.target.closest('[data-cart-remove]');
    if (!button) return;
    updateCart(() => api(`/cart/${encodeURIComponent(button.dataset.cartRemove)}`, 'DELETE'));
  });
} else {
  loadCart().catch(() => showCartCount(0));
}
