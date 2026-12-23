function getCart() {
var cart = localStorage.getItem('cart');
if (cart) return JSON.parse(cart);
return [];
}

function saveCart(cart) {
localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartBadge() {
var badge = document.getElementById('cart-badge');
if (!badge) return;
var cart = getCart();
var n = 0;
for (var i = 0; i < cart.length; i++) n += cart[i].qty;
badge.textContent = n;
}

function addToCart(id, name, price, image, qty) {
var count = qty || 1;
var cart = getCart();
var found = null;
for (var i = 0; i < cart.length; i++) {
  if (cart[i].id === id) found = cart[i];
}
if (found) found.qty += count;
else cart.push({ id: id, name: name, price: price, image: image, qty: count });
saveCart(cart);
updateCartBadge();
alert('Добавлено в корзину');
}

function changeQty(id, delta) {
var cart = getCart();
for (var i = 0; i < cart.length; i++) {
  if (cart[i].id === id) {
    cart[i].qty += delta;
    if (cart[i].qty < 1) cart.splice(i, 1);
  }
}
saveCart(cart);
updateCartBadge();
if (document.getElementById('cart-page')) renderCartPage();
}

function maskPhone(input) {
var d = input.value.replace(/\D/g, '');
if (d.charAt(0) === '8') d = '7' + d.slice(1);
if (d.charAt(0) !== '7') d = '7' + d;
d = d.slice(0, 11);
var res = '+7';
if (d.length > 1) res += ' (' + d.slice(1, 4);
if (d.length >= 5) res += ') ' + d.slice(4, 7);
if (d.length >= 8) res += '-' + d.slice(7, 9);
if (d.length >= 10) res += '-' + d.slice(9, 11);
input.value = res;
}

function loadHeaderUser() {
fetch('/api/me')
  .then(function (r) { return r.json(); })
  .then(function (data) {
    var loginBtn = document.querySelector('.btn-header');
    var logoutBtn = document.getElementById('logout-btn');
    if (data.user) {
      if (loginBtn) {
        loginBtn.textContent = data.user.name;
        loginBtn.href = 'profile.html';
      }
      if (logoutBtn) logoutBtn.style.display = 'inline-block';
      if (data.user.role === 'admin') {
        var nav = document.querySelector('.menu');
        if (nav) {
          var a = document.createElement('a');
          a.href = 'admin.html';
          a.textContent = 'Админ-панель';
          nav.appendChild(a);
        }
      }
    }
  });
}

function statusClass(status) {
if (status === 'Доставлен') return 'pill pill-done';
if (status === 'В пути') return 'pill pill-way';
if (status === 'Готовится') return 'pill pill-cook';
return 'pill pill-new';
}

document.addEventListener('DOMContentLoaded', function () {
loadHeaderUser();
updateCartBadge();

var logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', function () {
    fetch('/api/logout', { method: 'POST' })
      .then(function () { window.location.href = 'index.html'; });
  });
}

var phoneInput = document.getElementById('order-phone');
if (phoneInput) {
  phoneInput.addEventListener('input', function () { maskPhone(this); });
  phoneInput.addEventListener('focus', function () {
    if (!this.value) this.value = '+7 (';
  });
}
});

function productCard(p) {
var div = document.createElement('div');
div.className = 'card';
div.innerHTML =
  '<div class="card-img"><img src="img/' + (p.image || 'placeholder.jpg') + '" alt="' + p.name + '"></div>' +
  '<h3>' + p.name + '</h3>' +
  '<p class="card-text">' + p.description + '</p>' +
  '<div class="card-bottom">' +
    '<span class="price">' + p.price + ' ₽</span>' +
    '<button class="btn btn-small">В корзину</button>' +
  '</div>';
div.querySelector('.btn-small').addEventListener('click', function () {
  addToCart(p.id, p.name, p.price, p.image, 1);
});
return div;
}

if (document.getElementById('index-page')) {
fetch('/api/products')
  .then(function (r) { return r.json(); })
  .then(function (products) {
    var hits = ['Круассан миндальный', 'Булочка с корицей', 'Печенье «Шоколад»'];
    var box = document.getElementById('hits');
    for (var i = 0; i < products.length; i++) {
      if (hits.indexOf(products[i].name) !== -1) box.appendChild(productCard(products[i]));
    }
  });

fetch('/api/reviews')
  .then(function (r) { return r.json(); })
  .then(function (reviews) {
    var box = document.getElementById('reviews-grid');
    for (var i = 0; i < reviews.length; i++) {
      var rv = reviews[i];
      var div = document.createElement('div');
      div.className = 'review-card';
      var stars = '';
      for (var s = 0; s < rv.rating; s++) stars += '★';
      div.innerHTML =
        '<div class="stars">' + stars + '</div>' +
        '<div style="margin-top:6px"><b>' + rv.name + '</b></div>' +
        '<p>' + rv.text + '</p>';
      box.appendChild(div);
    }
  });

var slides = ['img/hero.jpg', 'img/круассан миндальный.png', 'img/пирог ягодный.png', 'img/тарт с лес ягод.png'];
var slideIdx = 0;
document.getElementById('slider-prev').addEventListener('click', function () {
  slideIdx = (slideIdx - 1 + slides.length) % slides.length;
  document.getElementById('slider-img').src = slides[slideIdx];
});
document.getElementById('slider-next').addEventListener('click', function () {
  slideIdx = (slideIdx + 1) % slides.length;
  document.getElementById('slider-img').src = slides[slideIdx];
});
}

function loadCatalog(category) {
var url = '/api/products';
if (category) url += '?category=' + encodeURIComponent(category);
fetch(url)
  .then(function (r) { return r.json(); })
  .then(function (products) {
    var grid = document.getElementById('grid');
    grid.innerHTML = '';
    for (var i = 0; i < products.length; i++) {
      grid.appendChild(productCard(products[i]));
    }
  });
}

if (document.getElementById('catalog-page')) {
loadCatalog('');
var filters = document.querySelectorAll('.filter');
for (var i = 0; i < filters.length; i++) {
  filters[i].addEventListener('click', function () {
    for (var j = 0; j < filters.length; j++) filters[j].classList.remove('active');
    this.classList.add('active');
    var cat = this.getAttribute('data-cat');
    loadCatalog(cat === 'Всё' ? '' : cat);
  });
}
}

if (document.getElementById('product-page')) {
var params = new URLSearchParams(window.location.search);
var productId = params.get('id');
var pQty = 1;

document.getElementById('p-minus').addEventListener('click', function () {
  if (pQty > 1) pQty--;
  document.getElementById('p-qty').textContent = pQty;
});
document.getElementById('p-plus').addEventListener('click', function () {
  pQty++;
  document.getElementById('p-qty').textContent = pQty;
});

fetch('/api/products/' + productId)
  .then(function (r) { return r.json(); })
  .then(function (p) {
    document.title = p.name + ' — Хлебная карусель';
    document.getElementById('p-img').src = 'img/' + (p.image || 'placeholder.jpg');
    document.getElementById('p-name').textContent = p.name;
    document.getElementById('p-desc').textContent = p.description;
    document.getElementById('p-price').textContent = p.price + ' ₽';
    document.getElementById('p-weight').textContent = p.weight_g + ' г';
    document.getElementById('p-kcal').textContent = p.kcal + ' ккал';
    document.getElementById('p-crumb').textContent = 'Каталог / ' + p.category + ' / ' + p.name;
    document.getElementById('p-add').addEventListener('click', function () {
      addToCart(p.id, p.name, p.price, p.image, pQty);
    });
  });

fetch('/api/products')
  .then(function (r) { return r.json(); })
  .then(function (products) {
    var box = document.getElementById('also-grid');
    var count = 0;
    for (var i = 0; i < products.length && count < 3; i++) {
      if (products[i].id != productId) {
        box.appendChild(productCard(products[i]));
        count++;
      }
    }
  });
}

function renderCartPage() {
var box = document.getElementById('cart-items');
if (!box) return;
var cart = getCart();
box.innerHTML = '';

var total = 0;
var count = 0;

for (var i = 0; i < cart.length; i++) {
  var item = cart[i];
  total += item.price * item.qty;
  count += item.qty;

  var row = document.createElement('div');
  row.className = 'cart-row';
  row.innerHTML =
    '<img class="cart-thumb" src="img/' + (item.image || 'placeholder.jpg') + '" alt="">' +
    '<div class="cart-info">' +
      '<h3>' + item.name + '</h3>' +
      '<div class="qty">' +
        '<button data-id="' + item.id + '" data-d="-1">−</button>' +
        '<span>' + item.qty + '</span>' +
        '<button data-id="' + item.id + '" data-d="1">+</button>' +
      '</div>' +
    '</div>' +
    '<div class="price">' + (item.price * item.qty) + ' ₽</div>';
  box.appendChild(row);
}

document.getElementById('cart-count').textContent = count + ' товара на сумму ' + total + ' ₽';
document.getElementById('cart-sum').textContent = total + ' ₽';
document.getElementById('cart-total').textContent = total + ' ₽';

var qtyBtns = box.querySelectorAll('.qty button');
for (var b = 0; b < qtyBtns.length; b++) {
  qtyBtns[b].addEventListener('click', function () {
    changeQty(this.getAttribute('data-id') * 1, this.getAttribute('data-d') * 1);
  });
}
}

if (document.getElementById('cart-page')) {
renderCartPage();

document.getElementById('checkout-btn').addEventListener('click', function () {
  var phone = document.getElementById('order-phone').value;
  var address = document.getElementById('order-address').value;

  fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: getCart(), phone: phone, address: address })
  })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      if (data.error) {
        if (data.error === 'Сначала войдите в аккаунт') {
          alert('Чтобы оформить заказ, войдите в аккаунт');
          window.location.href = 'login.html';
        } else {
          alert(data.error);
        }
      } else {
        saveCart([]);
        updateCartBadge();
        alert('Заказ №' + data.orderId + ' оформлен! Оплата при получении — курьеру.');
        window.location.href = 'profile.html';
      }
    });
});
}

if (document.getElementById('profile-page')) {
fetch('/api/me')
  .then(function (r) { return r.json(); })
  .then(function (data) {
    if (!data.user) {
      window.location.href = 'login.html';
      return;
    }
    document.getElementById('pr-name').value = data.user.name;
    document.getElementById('pr-email').value = data.user.email;
  });

document.getElementById('pr-save').addEventListener('click', function () {
  fetch('/api/profile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: document.getElementById('pr-name').value })
  })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      if (data.error) alert(data.error);
      else {
        alert('Данные сохранены');
        loadHeaderUser();
      }
    });
});

document.getElementById('pr-pass').addEventListener('click', function () {
  fetch('/api/profile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      oldPassword: document.getElementById('pr-old').value,
      newPassword: document.getElementById('pr-new').value
    })
  })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      if (data.error) alert(data.error);
      else {
        alert('Пароль изменён');
        document.getElementById('pr-old').value = '';
        document.getElementById('pr-new').value = '';
      }
    });
});

function loadMyOrders() {
  fetch('/api/my-orders')
    .then(function (r) { return r.json(); })
    .then(function (orders) {
      var box = document.getElementById('orders-list');
      box.innerHTML = '';
      if (!orders.length) {
        box.innerHTML = '<p style="color:var(--muted)">Заказов пока нет. Загляните в <a href="catalog.html">каталог</a>!</p>';
        return;
      }
      for (var i = 0; i < orders.length; i++) {
        var o = orders[i];
        var itemsText = '';
        for (var j = 0; j < o.items.length; j++) {
          itemsText += o.items[j].name + ' × ' + o.items[j].qty + ' — ' + (o.items[j].price * o.items[j].qty) + ' ₽';
          if (j < o.items.length - 1) itemsText += '<br>';
        }
        var d = new Date(o.created_at);
        var dateStr = d.toLocaleDateString('ru-RU') + ', ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

        var div = document.createElement('div');
        div.className = 'order-card';
        div.innerHTML =
          '<div class="order-head">' +
            '<b>Заказ №' + o.id + '</b>' +
            '<span class="' + statusClass(o.status) + '">' + o.status + '</span>' +
          '</div>' +
          '<div class="order-items">' + itemsText + '</div>' +
          '<div class="order-meta">Адрес: ' + o.address + ' · Телефон: ' + o.phone + '</div>' +
          '<div class="order-meta">Оплата: ' + (o.payment || 'Оплата при получении') + '</div>' +
          '<div class="order-total">Итого: <b>' + o.total + ' ₽</b></div>';
        box.appendChild(div);
      }
    });
}

loadMyOrders();
}

if (document.getElementById('contacts-page')) {
var faqs = document.querySelectorAll('.faq-item');
for (var f = 0; f < faqs.length; f++) {
  faqs[f].addEventListener('click', function () {
    this.classList.toggle('open');
  });
}

document.getElementById('review-form').addEventListener('submit', function (e) {
  e.preventDefault();
  fetch('/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: document.getElementById('rev-name').value,
      email: document.getElementById('rev-email').value,
      rating: document.getElementById('rev-rating').value,
      text: document.getElementById('rev-text').value
    })
  })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      if (data.error) alert(data.error);
      else {
        alert('Спасибо! Отзыв отправлен на модерацию');
        document.getElementById('review-form').reset();
      }
    });
});
}

if (document.getElementById('login-page')) {
var tabLogin = document.getElementById('tab-login');
var tabReg = document.getElementById('tab-register');

tabLogin.addEventListener('click', function () {
  tabLogin.classList.add('active');
  tabReg.classList.remove('active');
  document.getElementById('form-login').style.display = 'block';
  document.getElementById('form-register').style.display = 'none';
});

tabReg.addEventListener('click', function () {
  tabReg.classList.add('active');
  tabLogin.classList.remove('active');
  document.getElementById('form-register').style.display = 'block';
  document.getElementById('form-login').style.display = 'none';
});

document.getElementById('form-login').addEventListener('submit', function (e) {
  e.preventDefault();
  fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: document.getElementById('login-email').value,
      password: document.getElementById('login-pass').value
    })
  })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      if (data.error) alert(data.error);
      else {
        alert('Добро пожаловать, ' + data.name + '!');
        window.location.href = data.role === 'admin' ? 'admin.html' : 'index.html';
      }
    });
});

document.getElementById('form-register').addEventListener('submit', function (e) {
  e.preventDefault();
  fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: document.getElementById('reg-name').value,
      email: document.getElementById('reg-email').value,
      password: document.getElementById('reg-pass').value
    })
  })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      if (data.error) alert(data.error);
      else {
        alert('Аккаунт создан, теперь можно войти');
        tabLogin.click();
      }
    });
});
}
