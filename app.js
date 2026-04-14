let cart = JSON.parse(localStorage.getItem("cart") || "[]");
let products = JSON.parse(localStorage.getItem("products") || "{}");

let scanner = null;
let scannedCode = null;
let lastScan = 0;

const beep = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");

/* INIT */
function initScanner() {
  if (!scanner) scanner = new Html5Qrcode("scanner");
}

window.onload = () => {
  render();
  startScan();

  // unlock audio on first tap
  document.body.addEventListener("click", () => {
    beep.play().then(() => beep.pause()).catch(() => {});
  }, { once: true });
};

/* SCANNER */
async function startScan() {
  initScanner();

  try {
    await scanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: 250 },
      (code) => {

        const now = Date.now();
        if (now - lastScan < 1000) return; // ✅ cooldown
        lastScan = now;

        // 🔊 SOUND
        beep.currentTime = 0;
        beep.play();

        // 📳 VIBRATE
        if (navigator.vibrate) navigator.vibrate(80);

        // ✨ FLASH EFFECT
        document.body.style.background = "#dcfce7";
        setTimeout(() => {
          document.body.style.background = "#f1f5f9";
        }, 150);

        handleScan(code);
      }
    );
  } catch (e) {
    console.error("Scanner error:", e);
  }
}

/* HANDLE SCAN */
function handleScan(code) {
  if (products[code]) {
    addToCart(products[code]);
  } else {
    scannedCode = code;
    modal.style.display = "flex";

    setTimeout(() => {
      mname.focus();
    }, 100);
  }
}

/* CART */
function addToCart(p) {
  let item = cart.find(i => i.code === p.code);

  if (item) item.qty++;
  else cart.push({ ...p, qty: 1 });

  saveCart();
  render();
}

function changeQty(code, delta) {
  let item = cart.find(i => i.code === code);
  if (!item) return;

  item.qty += delta;

  if (item.qty <= 0) {
    cart = cart.filter(i => i.code !== code);
  }

  saveCart();
  render();
}

/* STORAGE */
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

/* UI RENDER */
function render() {
  cartDiv.innerHTML = "";
  let total = 0;

  cart.forEach(i => {
    total += i.price * i.qty;

    cartDiv.innerHTML += `
      <div class="card">
        <div class="row">
          <span>${i.name}</span>
          <span>₹${(i.price * i.qty).toFixed(2)}</span>
        </div>

        <div class="qty">
          <button onclick="changeQty('${i.code}',-1)">-</button>
          <span>${i.qty}</span>
          <button onclick="changeQty('${i.code}',1)">+</button>
          <button onclick="changeQty('${i.code}',-999)">🗑</button>
        </div>
      </div>
    `;
  });

  totalDiv.innerText = "₹" + total.toFixed(2);
}

/* ADD PRODUCT */
function saveNewProduct() {
  const name = mname.value.trim();
  const price = Number(mprice.value);
  const category = mcat.value;

  if (!name || isNaN(price)) return alert("Invalid data");

  const p = { code: scannedCode, name, price, category };

  products[scannedCode] = p;
  localStorage.setItem("products", JSON.stringify(products));

  modal.style.display = "none";
  addToCart(p);

  // reset fields
  mname.value = "";
  mprice.value = "";
}

/* NAVIGATION */
function reviewOrder() {
  location.href = "review.html";
}

function resetApp() {
  if (confirm("Clear cart?")) {
    cart = [];
    saveCart();
    render();
  }
}

/* ELEMENTS */
const cartDiv = document.getElementById("cart");
const totalDiv = document.getElementById("total");
const modal = document.getElementById("modal");
const mname = document.getElementById("mname");
const mprice = document.getElementById("mprice");
const mcat = document.getElementById("mcat");