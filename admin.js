var categories = [];
var editingId = null;

function api(url, options) {
return fetch(url, options).then(function (r) { return r.json(); });
}

function esc(s) {
return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

document.addEventListener('DOMContentLoaded', function () {
fetch('/api/me')
  .then(function (r) { return r.json(); })
  .then(function (data) {
    if (!data.user || data.user.role !== 'admin') {
      window.location.href = 'login.html';
      return;
    }
    init();
  });
});

function init() {
api('/api/categories').then(function (rows) { categories = rows; });

var links = document.querySelectorAll('.admin-sidebar nav a');
for (var i = 0; i < links.length; i++) {
  links[i].addEventListener('click', function (e) {
    e.preventDefault();
    for (var j = 0; j < links.length; j++) links[j].classList.remove('active');
    this.classList.add('active');
    showSection(this.getAttribute('data-sec'));
  });
}

document.getElementById('admin-logout').addEventListener('click', function () {
  fetch('/api/logout', { method: 'POST' })
    .then(function () { window.location.href = 'index.html'; });
});

document.getElementById('pf-cancel').addEventListener('click', function () {
  resetProductForm();
});

document.getElementById('product-form').addEventListener('submit', function (e) {
  e.preventDefault();
  saveProduct();
});

showSection('overview');
}

function showSection(sec) {
var titles = { overview: 'Обзор', orders: 'Заказы', products: 'Товары', reviews: 'Отзывы', users: 'Пользователи' };
var sections = ['overview', 'orders', 'products', 'reviews', 'users'];
for (var i = 0; i < sections.length; i++) {
  document.getElementById('sec-' + sections[i]).style.display = 'none';
}
document.getElementById('sec-' + sec).style.display = 'block';
document.getElementById('sec-title').textContent = titles[sec];

if (sec === 'overview') loadOverview();
if (sec === 'orders') loadOrders();
if (sec === 'products') loadProducts();
if (sec === 'reviews') loadReviews();
if (sec === 'users') loadUsers();
}

function loadOverview() {
api('/api/admin/stats').then(function (s) {
  document.getElementById('kpi-orders').textContent = s.orders;
  document.getElementById('kpi-new').textContent = s.newOrders;
  document.getElementById('kpi-revenue').textContent = s.revenue + ' ₽';
  document.getElementById('kpi-products').textContent = s.products;
  document.getElementById('kpi-users').textContent = s.users;
  document.getElementById('kpi-reviews').textContent = s.newReviews;
});
}

var STATUSES = ['Новый', 'Готовится', 'В пути', 'Доставлен'];

function loadOrders() {
api('/api/admin/orders').then(function (orders) {
  var body = document.getElementById('orders-body');
  body.innerHTML = '';
  if (!orders.length) {
    body.innerHTML = '<tr><td colspan="8" style="color:var(--gray)">Заказов пока нет</td></tr>';
    return;
  }
  for (var i = 0; i < orders.length; i++) {
    var o = orders[i];
    var itemsText = '';
    for (var j = 0; j < o.items.length; j++) {
      itemsText += esc(o.items[j].name) + ' × ' + o.items[j].qty;
      if (j < o.items.length - 1) itemsText += '; ';
    }
    var d = new Date(o.created_at);
    var dateStr = d.toLocaleDateString('ru-RU') + ' ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

    var options = '';
    for (var s = 0; s < STATUSES.length; s++) {
      options += '<option' + (STATUSES[s] === o.status ? ' selected' : '') + '>' + STATUSES[s] + '</option>';
    }

    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + o.id + '</td>' +
      '<td>' + dateStr + '</td>' +
      '<td>' + esc(o.user_name) + '</td>' +
      '<td>' + esc(o.phone) + '</td>' +
      '<td>' + esc(o.address) + '</td>' +
      '<td>' + itemsText + '</td>' +
      '<td><b>' + o.total + ' ₽</b></td>' +
      '<td><select class="order-status" data-id="' + o.id + '">' + options + '</select></td>';
    body.appendChild(tr);
  }
  var selects = body.querySelectorAll('.order-status');
  for (var k = 0; k < selects.length; k++) {
    selects[k].addEventListener('change', function () {
      var id = this.getAttribute('data-id');
      api('/api/admin/orders/' + id + '/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: this.value })
      }).then(function () { alert('Статус обновлён'); });
    });
  }
});
}

function loadProducts() {
Promise.all([api('/api/admin/products'), api('/api/categories')]).then(function (r) {
  var products = r[0];
  categories = r[1];

  var catSelect = document.getElementById('pf-cat');
  catSelect.innerHTML = '';
  for (var c = 0; c < categories.length; c++) {
    var opt = document.createElement('option');
    opt.value = categories[c].id;
    opt.textContent = categories[c].name;
    catSelect.appendChild(opt);
  }

  var body = document.getElementById('products-body');
  body.innerHTML = '';
  for (var i = 0; i < products.length; i++) {
    var p = products[i];
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + p.id + '</td>' +
      '<td><img src="img/' + esc(p.image || 'placeholder.jpg') + '" style="width:44px;height:44px;object-fit:cover;border-radius:8px"></td>' +
      '<td><b>' + esc(p.name) + '</b></td>' +
      '<td>' + esc(p.category) + '</td>' +
      '<td>' + p.price + ' ₽</td>' +
      '<td>' +
        '<button class="btn btn-small" data-edit="' + p.id + '">Изменить</button> ' +
        '<button class="btn btn-outline btn-small" data-del="' + p.id + '">Удалить</button>' +
      '</td>';
    body.appendChild(tr);
  }

  var editBtns = body.querySelectorAll('[data-edit]');
  for (var e = 0; e < editBtns.length; e++) {
    editBtns[e].addEventListener('click', function () {
      var id = this.getAttribute('data-edit');
      for (var x = 0; x < products.length; x++) {
        if (products[x].id == id) fillProductForm(products[x]);
      }
    });
  }
  var delBtns = body.querySelectorAll('[data-del]');
  for (var d = 0; d < delBtns.length; d++) {
    delBtns[d].addEventListener('click', function () {
      var id = this.getAttribute('data-del');
      if (!confirm('Удалить товар №' + id + '?')) return;
      api('/api/admin/products/' + id, { method: 'DELETE' })
        .then(function () { loadProducts(); });
    });
  }
});
}

function fillProductForm(p) {
editingId = p.id;
document.getElementById('pf-id').value = p.id;
document.getElementById('pf-name').value = p.name;
document.getElementById('pf-cat').value = p.category_id;
document.getElementById('pf-price').value = p.price;
document.getElementById('pf-desc').value = p.description || '';
document.getElementById('pf-image').value = p.image || '';
document.getElementById('pf-weight').value = p.weight_g || '';
document.getElementById('pf-cancel').style.display = 'inline-block';
window.scrollTo(0, 0);
}

function resetProductForm() {
editingId = null;
document.getElementById('product-form').reset();
document.getElementById('pf-cancel').style.display = 'none';
}

function saveProduct() {
var data = {
  category_id: document.getElementById('pf-cat').value,
  name: document.getElementById('pf-name').value,
  description: document.getElementById('pf-desc').value,
  price: document.getElementById('pf-price').value,
  image: document.getElementById('pf-image').value,
  weight_g: document.getElementById('pf-weight').value
};
var url = editingId ? '/api/admin/products/' + editingId : '/api/admin/products';
var method = editingId ? 'PUT' : 'POST';
api(url, {
  method: method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
}).then(function () {
  alert(editingId ? 'Товар обновлён' : 'Товар добавлен');
  resetProductForm();
  loadProducts();
});
}

function loadReviews() {
api('/api/admin/reviews').then(function (reviews) {
  var body = document.getElementById('reviews-body');
  body.innerHTML = '';
  if (!reviews.length) {
    body.innerHTML = '<tr><td colspan="6" style="color:var(--gray)">Отзывов нет</td></tr>';
    return;
  }
  for (var i = 0; i < reviews.length; i++) {
    var rv = reviews[i];
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + rv.id + '</td>' +
      '<td>' + esc(rv.name) + '</td>' +
      '<td>' + '★'.repeat(rv.rating) + '</td>' +
      '<td>' + esc(rv.text) + '</td>' +
      '<td>' + (rv.status === 'approved' ? 'Опубликован' : 'На модерации') + '</td>' +
      '<td>' +
        (rv.status === 'new' ? '<button class="btn btn-small" data-ok="' + rv.id + '">Одобрить</button> ' : '') +
        '<button class="btn btn-outline btn-small" data-rdel="' + rv.id + '">Удалить</button>' +
      '</td>';
    body.appendChild(tr);
  }
  var okBtns = body.querySelectorAll('[data-ok]');
  for (var o = 0; o < okBtns.length; o++) {
    okBtns[o].addEventListener('click', function () {
      api('/api/admin/reviews/' + this.getAttribute('data-ok') + '/approve', { method: 'POST' })
        .then(function () { loadReviews(); });
    });
  }
  var delBtns = body.querySelectorAll('[data-rdel]');
  for (var d = 0; d < delBtns.length; d++) {
    delBtns[d].addEventListener('click', function () {
      if (!confirm('Удалить отзыв?')) return;
      api('/api/admin/reviews/' + this.getAttribute('data-rdel'), { method: 'DELETE' })
        .then(function () { loadReviews(); });
    });
  }
});
}

function loadUsers() {
api('/api/admin/users').then(function (users) {
  var body = document.getElementById('users-body');
  body.innerHTML = '';
  for (var i = 0; i < users.length; i++) {
    var u = users[i];
    var d = new Date(u.created_at);
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + u.id + '</td>' +
      '<td><b>' + esc(u.name) + '</b></td>' +
      '<td>' + esc(u.email) + '</td>' +
      '<td>' + (u.role === 'admin' ? 'Администратор' : 'Покупатель') + '</td>' +
      '<td>' + d.toLocaleDateString('ru-RU') + '</td>';
    body.appendChild(tr);
  }
});
}
