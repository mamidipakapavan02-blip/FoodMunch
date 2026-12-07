/**
 * Food Munch - Checkout Demonstration & Table Booking Logic
 * Handles payment.html order summary, promo codes, validation, and demo confirmation,
 * plus table.html reservation validation and confirmation.
 */

(function (window, document) {
    "use strict";

    var PROMO_CODES = {
        FOODMUNCH50: { type: "flat", value: 50, minOrder: 299, label: "Flat ₹50 OFF" },
        WELCOME10: { type: "percent", value: 10, minOrder: 199, label: "10% OFF" }
    };

    var activePromo = null;

    function calculateDiscount(subtotal) {
        if (!activePromo || subtotal < activePromo.minOrder) return 0;
        if (activePromo.type === "flat") return activePromo.value;
        if (activePromo.type === "percent") return Math.round((subtotal * activePromo.value) / 100);
        return 0;
    }

    function renderCheckoutSummary() {
        var itemsWrap = document.getElementById("checkoutCartItems");
        var summaryWrap = document.getElementById("checkoutPriceBreakdown");
        var placeOrderBtn = document.getElementById("placeOrderBtn");
        if (!itemsWrap || !summaryWrap || !window.FoodMunchCart) return;

        var rawSummary = window.FoodMunchCart.getCartSummary(0);
        var discount = calculateDiscount(rawSummary.subtotal);
        var summary = window.FoodMunchCart.getCartSummary(discount);
        var esc = window.FoodMunchCart.escapeHtml;
        var fallback = window.FOOD_MUNCH_FALLBACK_IMG || "assets/images/food-fallback.svg";

        if (summary.items.length === 0) {
            itemsWrap.innerHTML =
                '<div class="text-center py-4">' +
                '  <i class="fas fa-shopping-basket fa-3x text-muted mb-3"></i>' +
                '  <h6 class="font-weight-bold">Your cart is currently empty</h6>' +
                '  <p class="text-muted small mb-3">Add dishes from our menu before placing a demo order.</p>' +
                '  <a href="explore.html" class="fm-btn-primary btn-sm">Explore Menu</a>' +
                "</div>";
            summaryWrap.innerHTML = "";
            if (placeOrderBtn) placeOrderBtn.disabled = true;
            return;
        }

        if (placeOrderBtn) placeOrderBtn.disabled = false;

        itemsWrap.innerHTML = summary.items.map(function (item) {
            return (
                '<div class="d-flex align-items-center justify-content-between py-2 border-bottom">' +
                '  <div class="d-flex align-items-center">' +
                '    <img src="' + esc(item.image) + '" alt="' + esc(item.name) + '" width="52" height="52" loading="lazy" decoding="async" style="width:52px;height:52px;border-radius:10px;object-fit:cover;" class="mr-3" onerror="this.onerror=null;this.src=\'' + fallback + '\'">' +
                "    <div>" +
                '      <div class="font-weight-bold small">' + esc(item.name) + "</div>" +
                '      <div class="text-muted small">&#8377;' + item.price + " &times; " + item.qty + "</div>" +
                "    </div>" +
                "  </div>" +
                '  <div class="d-flex align-items-center">' +
                '    <div class="fm-qty-stepper mr-3">' +
                '      <button type="button" class="js-cart-dec" data-id="' + esc(item.id) + '">-</button>' +
                "      <span>" + item.qty + "</span>" +
                '      <button type="button" class="js-cart-inc" data-id="' + esc(item.id) + '">+</button>' +
                "    </div>" +
                '    <strong class="small" style="min-width:56px;text-align:right;">&#8377;' + (item.price * item.qty) + "</strong>" +
                "  </div>" +
                "</div>"
            );
        }).join("");

        var deliveryLabel = summary.deliveryFee === 0
            ? '<span class="text-success font-weight-bold">FREE</span>'
            : "&#8377;" + summary.deliveryFee;

        var discountRow = summary.discount > 0
            ? '<div class="d-flex justify-content-between text-success small mb-2"><span>Promo Discount (' + esc(activePromo.code) + ')</span><strong>-&#8377;' + summary.discount + "</strong></div>"
            : "";

        summaryWrap.innerHTML =
            '<div class="d-flex justify-content-between small mb-2"><span>Items Subtotal</span><span>&#8377;' + summary.subtotal + "</span></div>" +
            discountRow +
            '<div class="d-flex justify-content-between small mb-2"><span>Delivery Charges</span><span>' + deliveryLabel + "</span></div>" +
            '<div class="d-flex justify-content-between small mb-3"><span>Taxes & Charges (5% GST)</span><span>&#8377;' + summary.taxes + "</span></div>" +
            '<div class="d-flex justify-content-between h5 font-weight-bold border-top pt-3 mb-0"><span>Total Amount</span><span style="color:var(--fm-primary);">&#8377;' + summary.total + "</span></div>";
    }

    function initCheckoutPage() {
        var checkoutForm = document.getElementById("checkoutForm");
        if (!checkoutForm) return;

        renderCheckoutSummary();
        document.addEventListener("fm:cartUpdated", renderCheckoutSummary);

        // Payment method selection UI
        var paymentCards = document.querySelectorAll(".fm-payment-option");
        var paymentMethodInput = document.getElementById("selectedPaymentMethod");
        var upiDemoBox = document.getElementById("upiDemoNote");

        paymentCards.forEach(function (card) {
            card.addEventListener("click", function () {
                paymentCards.forEach(function (c) { c.classList.remove("selected"); });
                card.classList.add("selected");
                var method = card.getAttribute("data-method");
                var radio = card.querySelector("input[type='radio']");
                if (radio) radio.checked = true;
                if (paymentMethodInput) paymentMethodInput.value = method;
                if (upiDemoBox) {
                    upiDemoBox.style.display = method === "UPI (Demo)" ? "block" : "none";
                }
            });
        });

        // Promo code handler
        var applyPromoBtn = document.getElementById("applyPromoBtn");
        var promoInput = document.getElementById("promoCodeInput");
        var promoStatus = document.getElementById("promoStatusMsg");

        if (applyPromoBtn && promoInput) {
            applyPromoBtn.addEventListener("click", function () {
                var code = promoInput.value.trim().toUpperCase();
                var summary = window.FoodMunchCart.getCartSummary(0);

                if (!code) {
                    activePromo = null;
                    if (promoStatus) promoStatus.innerHTML = '<span class="text-danger">Please enter a promo code.</span>';
                    renderCheckoutSummary();
                    return;
                }

                var rule = PROMO_CODES[code];
                if (!rule) {
                    activePromo = null;
                    if (promoStatus) promoStatus.innerHTML = '<span class="text-danger">Invalid code. Try FOODMUNCH50 or WELCOME10.</span>';
                    renderCheckoutSummary();
                    return;
                }

                if (summary.subtotal < rule.minOrder) {
                    activePromo = null;
                    if (promoStatus) promoStatus.innerHTML = '<span class="text-warning">Minimum order &#8377;' + rule.minOrder + " required for " + code + ".</span>";
                    renderCheckoutSummary();
                    return;
                }

                activePromo = Object.assign({ code: code }, rule);
                if (promoStatus) promoStatus.innerHTML = '<span class="text-success font-weight-bold"><i class="fas fa-check-circle mr-1"></i>' + code + " applied (" + rule.label + ")</span>";
                window.FoodMunchCart.showToast("Promo code <strong>" + code + "</strong> applied!", "success");
                renderCheckoutSummary();
            });
        }

        // Order Submission & Validation
        checkoutForm.addEventListener("submit", function (e) {
            e.preventDefault();
            var raw = window.FoodMunchCart.getCartSummary(0);
            if (raw.items.length === 0) {
                window.FoodMunchCart.showToast("Your cart is empty! Please add items first.", "danger");
                return;
            }

            var nameEl = document.getElementById("custName");
            var phoneEl = document.getElementById("custPhone");
            var addressEl = document.getElementById("custAddress");
            var cityEl = document.getElementById("custCity");
            var pinEl = document.getElementById("custPincode");

            var name = nameEl.value.trim();
            var phone = phoneEl.value.trim();
            var address = addressEl.value.trim();
            var city = cityEl.value.trim();
            var pincode = pinEl.value.trim();

            if (name.length < 2) {
                window.FoodMunchCart.showToast("Please enter your full name.", "danger");
                nameEl.focus();
                return;
            }
            if (!/^[6-9]\d{9}$/.test(phone)) {
                window.FoodMunchCart.showToast("Please enter a valid 10-digit Indian mobile number.", "danger");
                phoneEl.focus();
                return;
            }
            if (address.length < 8 || !city) {
                window.FoodMunchCart.showToast("Please enter a complete delivery address and city.", "danger");
                addressEl.focus();
                return;
            }
            if (!/^\d{6}$/.test(pincode)) {
                window.FoodMunchCart.showToast("Please enter a valid 6-digit pincode.", "danger");
                pinEl.focus();
                return;
            }

            var discount = calculateDiscount(raw.subtotal);
            var finalSummary = window.FoodMunchCart.getCartSummary(discount);
            var method = paymentMethodInput ? paymentMethodInput.value : "Cash on Delivery (Demo)";
            var orderId = "FM-" + Math.floor(100000 + Math.random() * 900000);

            var orderRecord = {
                orderId: orderId,
                customerName: name,
                phone: phone,
                address: address + ", " + city + " - " + pincode,
                paymentMethod: method,
                summary: finalSummary,
                placedAt: new Date().toLocaleString()
            };

            try {
                localStorage.setItem("fm_last_order", JSON.stringify(orderRecord));
            } catch (err) {
                // Ignore
            }

            window.FoodMunchCart.clearCart();
            activePromo = null;
            showOrderConfirmation(orderRecord);
            window.FoodMunchCart.showToast("Demo order <strong>" + orderId + "</strong> confirmed!", "success");
        });
    }

    function showOrderConfirmation(order) {
        var checkoutSection = document.getElementById("checkoutMainArea");
        var confirmSection = document.getElementById("orderConfirmationArea");
        if (!checkoutSection || !confirmSection) return;

        var esc = window.FoodMunchCart.escapeHtml;
        checkoutSection.style.display = "none";
        confirmSection.style.display = "block";

        var itemsHtml = order.summary.items.map(function (it) {
            return (
                '<li class="list-group-item d-flex justify-content-between align-items-center px-0">' +
                "  <span>" + esc(it.name) + " &times; " + it.qty + "</span>" +
                "  <strong>&#8377;" + (it.price * it.qty) + "</strong>" +
                "</li>"
            );
        }).join("");

        confirmSection.innerHTML =
            '<div class="fm-checkout-card text-center py-5 mx-auto" style="max-width:680px;">' +
            '  <div class="mb-3">' +
            '    <span class="d-inline-flex align-items-center justify-content-center rounded-circle bg-success text-white" style="width:74px;height:74px;font-size:2rem;">' +
            '      <i class="fas fa-check"></i>' +
            "    </span>" +
            "  </div>" +
            '  <span class="fm-section-eyebrow">Frontend Demo Order Confirmed</span>' +
            '  <h2 class="mb-2">Thank You, ' + esc(order.customerName) + "!</h2>" +
            '  <p class="text-muted mb-4">Your demonstration order <strong>' + esc(order.orderId) + "</strong> has been placed. Estimated delivery: <strong>30 - 35 mins</strong>.</p>" +
            '  <div class="text-left bg-light rounded p-3 mb-4">' +
            '    <div class="row small mb-2">' +
            '      <div class="col-sm-6 mb-2"><strong>Payment Method:</strong><br>' + esc(order.paymentMethod) + "</div>" +
            '      <div class="col-sm-6 mb-2"><strong>Delivery Address:</strong><br>' + esc(order.address) + "</div>" +
            "    </div>" +
            '    <ul class="list-group list-group-flush bg-transparent mb-2">' + itemsHtml + "</ul>" +
            '    <div class="d-flex justify-content-between border-top pt-2 font-weight-bold">' +
            "      <span>Total Amount (Demo)</span>" +
            '      <span style="color:var(--fm-primary);">&#8377;' + order.summary.total + "</span>" +
            "    </div>" +
            "  </div>" +
            '  <p class="small text-muted mb-4"><i class="fas fa-info-circle mr-1"></i>Note: This is a college frontend demonstration. No real payment or dispatch was triggered.</p>' +
            '  <div class="d-flex justify-content-center flex-wrap" style="gap:0.75rem;">' +
            '    <a href="explore.html" class="fm-btn-primary">Order More Food</a>' +
            '    <a href="home.html" class="fm-btn-outline">Back to Home</a>' +
            "  </div>" +
            "</div>";

        confirmSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    // ==================== TABLE BOOKING PAGE ====================
    function initTableBooking() {
        var form = document.getElementById("tableBookingForm");
        var dateInput = document.getElementById("bookingDate");
        var resultBox = document.getElementById("bookingConfirmationBox");
        if (!form) return;

        if (dateInput) {
            var today = new Date().toISOString().split("T")[0];
            dateInput.setAttribute("min", today);
            if (!dateInput.value) dateInput.value = today;
        }

        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var name = document.getElementById("bookingName").value.trim();
            var email = document.getElementById("bookingEmail").value.trim();
            var phone = document.getElementById("bookingPhone").value.trim();
            var date = dateInput ? dateInput.value : "";
            var time = document.getElementById("bookingTime").value;
            var guests = document.getElementById("bookingGuests").value;
            var seating = document.getElementById("bookingSeating") ? document.getElementById("bookingSeating").value : "Indoor";

            if (name.length < 2 || !/^[6-9]\d{9}$/.test(phone) || !email || !date || !time) {
                window.FoodMunchCart.showToast("Please fill all fields with valid contact & date details.", "danger");
                return;
            }

            var bookingCode = "TBL-" + Math.floor(1000 + Math.random() * 9000);
            try {
                localStorage.setItem("fm_last_booking", JSON.stringify({
                    bookingCode: bookingCode,
                    name: name,
                    email: email,
                    phone: phone,
                    date: date,
                    time: time,
                    guests: guests,
                    seating: seating
                }));
            } catch (err) {
                // Ignore
            }

            if (resultBox) {
                var esc = window.FoodMunchCart.escapeHtml;
                resultBox.style.display = "block";
                resultBox.innerHTML =
                    '<div class="alert alert-success border-0 shadow-sm p-4" style="border-radius:14px;">' +
                    '  <h5 class="font-weight-bold mb-2"><i class="fas fa-calendar-check mr-2"></i>Table Reserved (Demo)!</h5>' +
                    '  <p class="mb-2">Reservation ID: <strong>' + esc(bookingCode) + "</strong> for <strong>" + esc(guests) + " guests</strong> (" + esc(seating) + ")</p>" +
                    '  <p class="mb-0 small">Date &amp; Time: <strong>' + esc(date) + " at " + esc(time) + "</strong> &bull; Confirmation sent to " + esc(email) + ".</p>" +
                    "</div>";
                resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }

            window.FoodMunchCart.showToast("Table reservation <strong>" + bookingCode + "</strong> confirmed!", "success");
            form.reset();
            if (dateInput) dateInput.value = new Date().toISOString().split("T")[0];
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        initCheckoutPage();
        initTableBooking();
    });
})(window, document);
