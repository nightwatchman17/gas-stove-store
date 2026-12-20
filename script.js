'use strict';

// Google Apps Script Web App URL (see README.md)
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbx1qnBJpizA9NCGigfBwXsIadABgqyP8eLc-3aTcnqihSItWC12ZmKNw0gI8Roa2ohF/exec';

// Single source of truth for prices used by the order page
const PRODUCTS = {
  'GS-2B-SS': { id: 'GS-2B-SS', name: '২ বার্নার অটো ইগনিশন (স্টেইনলেস স্টিল)', price: 2450, image: 'images/stove.svg' },
  'GS-2B-GL': { id: 'GS-2B-GL', name: '২ বার্নার গ্লাস টপ', price: 3200, image: 'images/stove-glass.svg' },
  'GS-1B': { id: 'GS-1B', name: '১ বার্নার সিঙ্গেল', price: 1150, image: 'images/stove-single.svg' }
};

const fmt = (n) => '৳ ' + Number(n).toLocaleString('en-US');

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Mobile navigation
const navToggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('primary-nav');
if (navToggle && nav) {
  navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন');
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      nav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

// Order page
const form = document.getElementById('order-form');
if (form) {
  const msg = document.getElementById('form-msg');
  const submitBtn = document.getElementById('submit-btn');
  const qty = document.getElementById('qty');
  const delivery = document.getElementById('delivery');
  const totalEl = document.getElementById('total');
  const productSelect = document.getElementById('product-select');
  const orderImage = document.getElementById('order-image');
  const orderName = document.getElementById('order-name');
  const orderPrice = document.getElementById('order-price');
  const successPanel = document.getElementById('order-success');
  const successDetail = document.getElementById('success-detail');

  const currentProduct = () => PRODUCTS[productSelect.value] || PRODUCTS['GS-2B-SS'];

  function calcTotal() {
    const price = Number(form.unitPrice.value) || 0;
    const q = Math.max(1, Number(qty.value) || 1);
    const charge = Number(delivery.selectedOptions[0].dataset.charge) || 0;
    const total = price * q + charge;
    totalEl.textContent = fmt(total);
    return { total, charge };
  }

  function renderProduct() {
    const product = currentProduct();
    form.productId.value = product.id;
    form.productName.value = product.name;
    form.unitPrice.value = product.price;
    orderName.textContent = product.name;
    orderPrice.textContent = fmt(product.price);
    orderImage.src = product.image;
    orderImage.alt = product.name;
    calcTotal();
  }

  // Pick up the product chosen on a card: order.html?product=GS-2B-SS
  const requested = new URLSearchParams(window.location.search).get('product');
  if (requested && PRODUCTS[requested]) productSelect.value = requested;
  renderProduct();

  productSelect.addEventListener('change', renderProduct);
  qty.addEventListener('input', calcTotal);
  delivery.addEventListener('change', calcTotal);

  // Accepts 01XXXXXXXXX or +8801XXXXXXXXX (operators 013-019)
  function cleanPhone(value) {
    const phone = value.replace(/[\s-]/g, '').replace(/^\+?88/, '');
    return /^01[3-9]\d{8}$/.test(phone) ? phone : null;
  }

  function showError(text) {
    msg.className = 'msg err';
    msg.textContent = text;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (form.website.value) return; // honeypot: bots only

    const phone = cleanPhone(form.phone.value);
    if (!form.name.value.trim() || !form.district.value.trim() || form.address.value.trim().length < 10) {
      return showError('নাম, জেলা ও পূর্ণ ঠিকানা সঠিকভাবে লিখুন।');
    }
    if (!phone) return showError('সঠিক মোবাইল নম্বর দিন (যেমন: 01712345678)।');
    if (SHEET_URL.startsWith('PASTE_')) return showError('script.js-এ SHEET_URL বসানো হয়নি।');

    const { total, charge } = calcTotal();
    const data = new URLSearchParams({
      productId: form.productId.value,
      productName: form.productName.value,
      unitPrice: form.unitPrice.value,
      qty: qty.value,
      deliveryCharge: charge,
      total: total,
      name: form.name.value.trim(),
      phone: phone,
      district: form.district.value.trim(),
      address: form.address.value.trim(),
      gasType: form.gasType.value,
      deliveryArea: delivery.value
    });

    submitBtn.disabled = true;
    msg.className = 'msg';
    msg.textContent = 'অর্ডার পাঠানো হচ্ছে...';

    try {
      // no-cors: Apps Script does not send CORS headers; the request still reaches the sheet
      await fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', body: data });
      form.hidden = true;
      if (successDetail) successDetail.textContent = currentProduct().name + ' – ' + fmt(total) + '। শীঘ্রই ফোনে নিশ্চিত করা হবে।';
      if (successPanel) {
        successPanel.hidden = false;
        successPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } catch (err) {
      submitBtn.disabled = false;
      showError('অর্ডার পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।');
    }
  });
}
