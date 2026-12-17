/* Megha Boutique - shared cart and wishlist helpers.
   Load this file on every page, after products.js.
   Data is saved in the browser (localStorage), so no backend is needed. */

function readList(key) {
  try {
    var parsed = JSON.parse(localStorage.getItem(key));
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(Array.isArray(list) ? list : []));
  } catch (e) {}
}

function formatPrice(n) {
  var num = Number(n);
  if (Number.isNaN(num)) num = 0;
  return "\u20B9" + num.toLocaleString("en-IN");
}

/* Wishlist: a list of product ids */
function getWishlist() {
  return readList("mb_wishlist");
}

function toggleWishlist(id) {
  var list = getWishlist();
  var index = list.findIndex(function (itemId) {
    return String(itemId) === String(id);
  });
  var added = index === -1;
  if (added) {
    list.push(id);
  } else {
    list.splice(index, 1);
  }
  saveList("mb_wishlist", list);
  updateBadges();
  return added;
}

function clearWishlist() {
  saveList("mb_wishlist", []);
  updateBadges();
}

/* Cart: a list of { id, size, qty } */
function getCart() {
  return readList("mb_cart");
}

function addToCart(id, size, qty) {
  var cart = getCart();
  var addQty = Math.max(1, Number(qty) || 1);
  var found = cart.find(function (item) {
    return String(item.id) === String(id) && item.size === size;
  });
  if (found) {
    found.qty = (Number(found.qty) || 0) + addQty;
  } else {
    cart.push({ id: id, size: size, qty: addQty });
  }
  saveList("mb_cart", cart);
  updateBadges();
}

function updateCartQty(index, delta) {
  var cart = getCart();
  if (index < 0 || index >= cart.length) return;
  var nextQty = (Number(cart[index].qty) || 1) + delta;
  if (nextQty <= 0) {
    cart.splice(index, 1);
  } else {
    cart[index].qty = nextQty;
  }
  saveList("mb_cart", cart);
  updateBadges();
}

function removeFromCart(index) {
  var cart = getCart();
  if (index < 0 || index >= cart.length) return;
  cart.splice(index, 1);
  saveList("mb_cart", cart);
  updateBadges();
}

function clearCart() {
  saveList("mb_cart", []);
  updateBadges();
}

function updateBadges() {
  var wishCount = getWishlist().length;
  var cartCount = getCart().reduce(function (sum, item) {
    return sum + (Math.max(1, Number(item && item.qty) || 1));
  }, 0);

  document.querySelectorAll('[data-count="wishlist"]').forEach(function (el) {
    el.textContent = String(wishCount);
    el.classList.toggle("d-none", wishCount === 0);
  });
  document.querySelectorAll('[data-count="cart"]').forEach(function (el) {
    el.textContent = String(cartCount);
    el.classList.toggle("d-none", cartCount === 0);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", updateBadges);
} else {
  updateBadges();
}