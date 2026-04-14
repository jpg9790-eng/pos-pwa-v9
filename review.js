const cart = JSON.parse(localStorage.getItem("cart") || "[]");

const GST = { food:5, electronics:18, other:12 };
const UPI_ID = "yourupi@bank";

let total = 0;
let gstTotal = 0;
let html = "";

cart.forEach(i => {
  const rate = GST[i.category] || 12;
  const base = i.price / (1 + rate/100);
  const gst = i.price - base;

  total += i.price * i.qty;
  gstTotal += gst * i.qty;

  html += `<div>${i.name} x ${i.qty} - ₹${i.price*i.qty}</div>`;
});

html += `<hr>
<div>GST: ₹${gstTotal.toFixed(2)}</div>
<div><b>Total: ₹${total.toFixed(2)}</b></div>`;

document.getElementById("bill").innerHTML = html;

function goBack() {
  window.location.href = "index.html";
}

function showQR(){
  const pay = document.getElementById("payment").value;

  if(pay !== "upi"){
    document.getElementById("qrcode").innerHTML = "";
    return;
  }

  const url = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=${9743559252@ybl}&pn=Store&am=${total}&cu=INR`;

  document.getElementById("qrcode").innerHTML =
    `<img src="${url}" />`;
}

function completePayment() {
  document.body.innerHTML = `
    <div class="success">
      ✅ Payment Successful <br><br>
      Thank You!
    </div>
  `;

  localStorage.removeItem("cart");
}