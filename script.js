'use strict';

// Paste your Google Apps Script Web App URL here (see README.md)
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbx1qnBJpizA9NCGigfBwXsIadABgqyP8eLc-3aTcnqihSItWC12ZmKNw0gI8Roa2ohF/exec';

const dialog = document.getElementById('order-dialog');
const form = document.getElementById('order-form');
const msg = document.getElementById('form-msg');
const submitBtn = document.getElementById('submit-btn');
const qty = document.getElementById('qty');
const delivery = document.getElementById('delivery');
const totalEl = document.getElementById('total');

document.getElementById('year').textContent = new Date().getFullYear();

const fmt = (n) => '৳ ' + n.toLocaleString('en-US');

function calcTotal() {
  const price = Number(form.unitPrice.value) || 0;
  const q = Math.max(1, Number(qty.value) || 1);
  const charge = Number(delivery.selectedOptions[0].dataset.charge) || 0;
  const total = price * q + charge;
  totalEl.textContent = fmt(total);
  return { total, charge };
}

document.querySelectorAll('.order-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    form.reset();
    msg.textContent = '';
    msg.className = 'msg';
    submitBtn.disabled = false;
    form.productId.value = btn.dataset.id;
    form.productName.value = btn.dataset.name;
    form.unitPrice.value = btn.dataset.price;
    document.getElementById('order-product').textContent =
      btn.dataset.name + ' – ' + fmt(Number(btn.dataset.price));
    calcTotal();
    dialog.showModal();
  });
});

document.getElementById('cancel-btn').addEventListener('click', () => dialog.close());
qty.addEventListener('input', calcTotal);
delivery.addEventListener('change', calcTotal);

// Accepts 01XXXXXXXXX or +8801XXXXXXXXX (operators 013-019)
function cleanPhone(v) {
  const p = v.replace(/[\s-]/g, '').replace(/^\+?88/, '');
  return /^01[3-9]\d{8}$/.test(p) ? p : null;
}

function showError(text) {
  msg.className = 'msg err';
  msg.textContent = text;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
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
    msg.className = 'msg ok';
    msg.textContent = 'ধন্যবাদ! আপনার অর্ডার গ্রহণ করা হয়েছে। শীঘ্রই ফোনে নিশ্চিত করা হবে।';
    setTimeout(() => dialog.close(), 3500);
  } catch (err) {
    submitBtn.disabled = false;
    showError('অর্ডার পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।');
  }
});
