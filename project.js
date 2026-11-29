// Variables and Constants
let cart = [];
let discountPercent = 0;
const TAX_RATE = 0.05;

// Simple Limits
const MAX_PRODUCTS = 20;
const MAX_QTY = 50;
const MAX_PRICE = 10000;

// Show Today's Date
const now = new Date();
document.getElementById("date-display").innerText = now.toLocaleDateString();

// Load saved cart if available
const savedCart = localStorage.getItem("supermarketActiveCart");
if (savedCart) {
    cart = JSON.parse(savedCart);
    renderCart();
}

// Button Click Events
document.getElementById("add-preset-btn").addEventListener("click", addPresetItem);
document.getElementById("add-custom-btn").addEventListener("click", addCustomItem);
document.getElementById("apply-coupon-btn").addEventListener("click", applyCoupon);
document.getElementById("pay-btn").addEventListener("click", checkoutAndDownloadReceipt);
document.getElementById("pdf-btn").addEventListener("click", printReceiptPDF);
document.getElementById("clear-btn").addEventListener("click", clearCurrentCart);

// Check if phone number is 10 digits and starts with 6, 7, 8, or 9
function isValidPhone(phone) {
    const phonePattern = /^[6-9][0-9]{9}$/;
    return phonePattern.test(phone);
}

// 1. Add Preset Item
function addPresetItem() {
    const phone = document.getElementById("customer-phone").value.trim();
    const errorMsg = document.getElementById("error-msg");

    if (!isValidPhone(phone)) {
        errorMsg.innerText = "Please enter a valid 10-digit phone number (starting with 6-9).";
        return;
    }

    if (cart.length >= MAX_PRODUCTS) {
        errorMsg.innerText = "Cart is full! Maximum 20 products allowed.";
        return;
    }

    const select = document.getElementById("item-select");
    const name = select.value;
    const price = Number(select.options[select.selectedIndex].getAttribute("data-price"));
    const qty = Number(document.getElementById("preset-qty").value);

    if (qty < 1 || qty > MAX_QTY) {
        errorMsg.innerText = "Quantity must be between 1 and 50.";
        return;
    }

    errorMsg.innerText = "";
    cart.push({ name: name, price: price, qty: qty, total: price * qty });
    saveActiveCart();
    renderCart();
}

// 2. Add Custom Item
function addCustomItem() {
    const phone = document.getElementById("customer-phone").value.trim();
    const errorMsg = document.getElementById("error-msg");

    if (!isValidPhone(phone)) {
        errorMsg.innerText = "Please enter a valid 10-digit phone number (starting with 6-9).";
        return;
    }

    if (cart.length >= MAX_PRODUCTS) {
        errorMsg.innerText = "Cart is full! Maximum 20 products allowed.";
        return;
    }

    const customName = document.getElementById("custom-name").value.trim();
    const customPrice = Number(document.getElementById("custom-price").value);
    const customQty = Number(document.getElementById("custom-qty").value);

    if (customName === "") {
        errorMsg.innerText = "Please enter the item name.";
        return;
    }
    if (customPrice < 1 || customPrice > MAX_PRICE) {
        errorMsg.innerText = "Price must be between Rs. 1 and Rs. 10,000.";
        return;
    }
    if (customQty < 1 || customQty > MAX_QTY) {
        errorMsg.innerText = "Quantity must be between 1 and 50.";
        return;
    }

    errorMsg.innerText = "";

    cart.push({
        name: customName + " (Custom)",
        price: customPrice,
        qty: customQty,
        total: customPrice * customQty
    });

    // Clear inputs
    document.getElementById("custom-name").value = "";
    document.getElementById("custom-price").value = "";
    document.getElementById("custom-qty").value = "1";

    saveActiveCart();
    renderCart();
}

// Show Cart Items in Table
function renderCart() {
    const cartBody = document.getElementById("cart-body");
    cartBody.innerHTML = "";

    let subTotal = 0;

    for (let i = 0; i < cart.length; i++) {
        subTotal += cart[i].total;
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${cart[i].name}</td>
            <td>Rs. ${cart[i].price}</td>
            <td>${cart[i].qty}</td>
            <td>Rs. ${cart[i].total}</td>
            <td><button class="btn-small clear-btn" onclick="removeItem(${i})">X</button></td>
        `;
        cartBody.appendChild(row);
    }

    const tax = subTotal * TAX_RATE;
    const discount = (subTotal * discountPercent) / 100;
    const grand = subTotal + tax - discount;

    document.getElementById("sub-total").innerText = subTotal.toFixed(2);
    document.getElementById("tax-amount").innerText = tax.toFixed(2);
    document.getElementById("discount-amount").innerText = discount.toFixed(2);
    document.getElementById("grand-total").innerText = grand.toFixed(2);
}

function removeItem(index) {
    cart.splice(index, 1);
    saveActiveCart();
    renderCart();
}

function applyCoupon() {
    const code = document.getElementById("coupon-code").value.trim().toUpperCase();
    const msg = document.getElementById("receipt-msg");

    if (code === "SAVE10") {
        discountPercent = 10;
        msg.innerText = "10% Coupon Applied Successfully!";
    } else {
        discountPercent = 0;
        msg.innerText = "Invalid Promo Code.";
    }
    renderCart();
}

// 3. Save History & Download Receipt
function checkoutAndDownloadReceipt() {
    const msg = document.getElementById("receipt-msg");
    const errorMsg = document.getElementById("error-msg");
    const phone = document.getElementById("customer-phone").value.trim();

    if (!isValidPhone(phone)) {
        errorMsg.innerText = "Please enter a valid 10-digit phone number before checkout.";
        return;
    }

    if (cart.length === 0) {
        msg.innerText = "Cart is empty. Add items first!";
        return;
    }

    const subTotal = document.getElementById("sub-total").innerText;
    const tax = document.getElementById("tax-amount").innerText;
    const discount = document.getElementById("discount-amount").innerText;
    const grand = document.getElementById("grand-total").innerText;
    const receiptDate = new Date().toLocaleString();
    const receiptId = "REC-" + Date.now();

    const receiptRecord = {
        id: receiptId,
        date: receiptDate,
        phone: phone,
        items: cart,
        subTotal: subTotal,
        tax: tax,
        discount: discount,
        grandTotal: grand
    };

    let history = localStorage.getItem("supermarketPurchaseHistory");
    if (history) {
        history = JSON.parse(history);
    } else {
        history = [];
    }
    history.push(receiptRecord);
    localStorage.setItem("supermarketPurchaseHistory", JSON.stringify(history));

    let receiptText = "========================================\n";
    receiptText += "        SUPERMARKET RECEIPT             \n";
    receiptText += "========================================\n";
    receiptText += "Receipt ID : " + receiptId + "\n";
    receiptText += "Date       : " + receiptDate + "\n";
    receiptText += "Customer   : " + phone + "\n";
    receiptText += "----------------------------------------\n";
    receiptText += "Item                 Qty   Price   Total\n";
    receiptText += "----------------------------------------\n";

    for (let i = 0; i < cart.length; i++) {
        const itemLine = `${cart[i].name.padEnd(20)} ${String(cart[i].qty).padEnd(5)} ${String(cart[i].price).padEnd(7)} ${cart[i].total}\n`;
        receiptText += itemLine;
    }

    receiptText += "----------------------------------------\n";
    receiptText += "Subtotal   : Rs. " + subTotal + "\n";
    receiptText += "GST (5%)   : Rs. " + tax + "\n";
    receiptText += "Discount   : Rs. -" + discount + "\n";
    receiptText += "GRAND TOTAL: Rs. " + grand + "\n";
    receiptText += "========================================\n";
    receiptText += "     Thank You! Visit Again!           \n";
    receiptText += "========================================\n";

    const blob = new Blob([receiptText], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${receiptId}.txt`;
    link.click();

    msg.innerText = "Receipt saved to history and downloaded!";
    clearCurrentCart();
}

// 4. Print / Save as PDF
function printReceiptPDF() {
    if (cart.length === 0) {
        alert("Cart is empty! Add items before printing.");
        return;
    }
    window.print();
}

function clearCurrentCart() {
    cart = [];
    discountPercent = 0;
    document.getElementById("coupon-code").value = "";
    document.getElementById("error-msg").innerText = "";
    localStorage.removeItem("supermarketActiveCart");
    renderCart();
}

function saveActiveCart() {
    localStorage.setItem("supermarketActiveCart", JSON.stringify(cart));
}
