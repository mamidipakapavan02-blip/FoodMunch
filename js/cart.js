/**
 * Food Munch - Shopping Cart, Wishlist, Recently Viewed & Toast Notifications
 * Persists user data in browser localStorage.
 */

(function (window) {
    "use strict";

    var CART_KEY = "fm_cart";
    var WISHLIST_KEY = "fm_wishlist";
    var RECENT_KEY = "fm_recently_viewed";

    function readStorage(key, fallback) {
        try {
            var raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            // Ignore storage quota errors cleanly
        }
    }

    function getCart() {
        var items = readStorage(CART_KEY, []);
        if (!Array.isArray(items)) return [];
        if (window.FoodMunchMenu) {
            return items.map(function (item) {
                var live = item && item.id ? window.FoodMunchMenu.getById(item.id) : null;
                if (live && live.image && item.image !== live.image) {
                    return Object.assign({}, item, { image: live.image });
                }
                return item;
            });
        }
        return items;
    }

    function saveCart(items) {
        writeStorage(CART_KEY, items);
        updateCartUI();
        document.dispatchEvent(new CustomEvent("fm:cartUpdated", { detail: getCartSummary() }));
    }

    function resolveDish(dishOrId) {
        if (!dishOrId) return null;
        if (typeof dishOrId === "string" && window.FoodMunchMenu) {
            return window.FoodMunchMenu.getById(dishOrId) || window.FoodMunchMenu.getByName(dishOrId);
        }
        if (typeof dishOrId === "object") {
            return dishOrId;
        }
        return null;
    }

    function addToCart(dishOrId, quantity) {
        var qty = Math.max(1, parseInt(quantity || 1, 10));
        var dish = resolveDish(dishOrId);
        if (!dish) return;

        var cart = getCart();
        var existing = cart.find(function (c) { return c.id === dish.id; });

        if (existing) {
            existing.qty += qty;
        } else {
            cart.push({
                id: dish.id,
                name: dish.name,
                price: Number(dish.price),
                image: dish.image,
                isVeg: Boolean(dish.isVeg),
                category: dish.category || "Food",
                qty: qty
            });
        }

        saveCart(cart);
        showToast("Added <strong>" + escapeHtml(dish.name) + "</strong> to cart", "success");
    }

    function updateCartQty(id, delta) {
        var cart = getCart();
        var idx = cart.findIndex(function (c) { return c.id === id; });
        if (idx === -1) return;

        var itemName = cart[idx].name;
        cart[idx].qty += delta;

        if (cart[idx].qty <= 0) {
            cart.splice(idx, 1);
            showToast("Removed <strong>" + escapeHtml(itemName) + "</strong> from cart", "danger");
        }
        saveCart(cart);
    }

    function removeFromCart(id) {
        var cart = getCart();
        var target = cart.find(function (c) { return c.id === id; });
        var next = cart.filter(function (c) { return c.id !== id; });
        saveCart(next);
        if (target) {
            showToast("Removed <strong>" + escapeHtml(target.name) + "</strong> from cart", "danger");
        }
    }

    function clearCart() {
        saveCart([]);
    }

    function getItemQty(id) {
        var found = getCart().find(function (c) { return c.id === id; });
        return found ? found.qty : 0;
    }

    function getCartSummary(discountAmount) {
        var cart = getCart();
        var subtotal = cart.reduce(function (sum, item) {
            return sum + Number(item.price) * Number(item.qty);
        }, 0);
        var itemCount = cart.reduce(function (sum, item) {
            return sum + Number(item.qty);
        }, 0);

        var discount = Math.min(subtotal, Math.max(0, Number(discountAmount || 0)));
        var discountedSubtotal = Math.max(0, subtotal - discount);
        var deliveryFee = subtotal === 0 ? 0 : (subtotal >= 499 ? 0 : 40);
        var taxes = Math.round(discountedSubtotal * 0.05);
        var total = discountedSubtotal + deliveryFee + taxes;

        return {
            items: cart,
            itemCount: itemCount,
            subtotal: subtotal,
            discount: discount,
            deliveryFee: deliveryFee,
            taxes: taxes,
            total: total
        };
    }

    // ==================== WISHLIST ====================
    function getWishlist() {
        var list = readStorage(WISHLIST_KEY, []);
        return Array.isArray(list) ? list : [];
    }

    function isWishlisted(id) {
        return getWishlist().indexOf(id) !== -1;
    }

    function toggleWishlist(id) {
        var list = getWishlist();
        var idx = list.indexOf(id);
        var dish = window.FoodMunchMenu ? window.FoodMunchMenu.getById(id) : null;
        var label = dish ? dish.name : "Dish";

        if (idx === -1) {
            list.push(id);
            showToast("Saved <strong>" + escapeHtml(label) + "</strong> to favourites", "info");
        } else {
            list.splice(idx, 1);
            showToast("Removed <strong>" + escapeHtml(label) + "</strong> from favourites", "danger");
        }

        writeStorage(WISHLIST_KEY, list);
        updateWishlistUI();
        document.dispatchEvent(new CustomEvent("fm:wishlistUpdated", { detail: list }));
        return idx === -1;
    }

    // ==================== RECENTLY VIEWED ====================
    function addRecentlyViewed(id) {
        if (!id) return;
        var list = readStorage(RECENT_KEY, []);
        if (!Array.isArray(list)) list = [];
        list = list.filter(function (itemId) { return itemId !== id; });
        list.unshift(id);
        list = list.slice(0, 8);
        writeStorage(RECENT_KEY, list);
    }

    function getRecentlyViewed() {
        var ids = readStorage(RECENT_KEY, []);
        if (!Array.isArray(ids) || !window.FoodMunchMenu) return [];
        return ids
            .map(function (id) { return window.FoodMunchMenu.getById(id); })
            .filter(Boolean);
    }

    // ==================== TOASTS ====================
    function showToast(htmlMessage, type) {
        var container = document.getElementById("fmToastContainer");
        if (!container) return;

        var iconMap = {
            success: "fa-check-circle text-success",
            danger: "fa-trash-alt text-danger",
            info: "fa-heart text-warning"
        };
        var iconClass = iconMap[type] || "fa-bell text-warning";

        var toast = document.createElement("div");
        toast.className = "fm-toast " + (type || "success");
        toast.innerHTML =
            '<i class="fas ' + iconClass + '"></i>' +
            '<div class="flex-grow-1">' + htmlMessage + "</div>";

        container.appendChild(toast);
        setTimeout(function () {
            toast.style.opacity = "0";
            toast.style.transform = "translateY(10px)";
            toast.style.transition = "all 0.25s ease";
            setTimeout(function () {
                if (toast.parentNode) toast.parentNode.removeChild(toast);
            }, 260);
        }, 2800);
    }

    // ==================== UI SYNC ====================
    function updateCartUI() {
        var summary = getCartSummary();
        var badges = document.querySelectorAll(".js-cart-count");
        badges.forEach(function (el) {
            el.textContent = summary.itemCount;
        });

        var drawerBody = document.getElementById("fmCartDrawerBody");
        var drawerFooter = document.getElementById("fmCartDrawerFooter");
        if (!drawerBody || !drawerFooter) return;

        var fallback = window.FOOD_MUNCH_FALLBACK_IMG || "assets/images/food-fallback.svg";

        if (summary.items.length === 0) {
            drawerBody.innerHTML =
                '<div class="text-center py-5">' +
                '  <svg width="120" height="100" viewBox="0 0 120 100" fill="none" class="mb-3" aria-hidden="true">' +
                '    <rect x="18" y="28" width="84" height="58" rx="12" fill="#FFF1EB" stroke="#FF5A1F" stroke-width="2.5"/>' +
                '    <path d="M40 28V22C40 14 48 8 60 8C72 8 80 14 80 22V28" stroke="#FF5A1F" stroke-width="2.5" stroke-linecap="round"/>' +
                '    <circle cx="48" cy="54" r="4" fill="#FF5A1F"/><circle cx="72" cy="54" r="4" fill="#FF5A1F"/>' +
                '    <path d="M50 68C55 64 65 64 70 68" stroke="#D9381E" stroke-width="2.5" stroke-linecap="round"/>' +
                "  </svg>" +
                '  <h6 class="font-weight-bold mb-1">Your cart is empty</h6>' +
                '  <p class="text-muted small mb-3">Add delicious dishes from our menu to start your order.</p>' +
                '  <a href="explore.html" class="fm-btn-primary btn-sm">Browse Menu</a>' +
                "</div>";
            drawerFooter.style.display = "none";
        } else {
            drawerFooter.style.display = "block";
            drawerBody.innerHTML = summary.items.map(function (item) {
                var dietClass = item.isVeg ? "veg" : "nonveg";
                return (
                    '<div class="fm-cart-item">' +
                    '  <img src="' + escapeAttr(item.image) + '" alt="' + escapeAttr(item.name) + '" width="68" height="68" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'' + fallback + '\'">' +
                    '  <div class="flex-grow-1">' +
                    '    <div class="d-flex justify-content-between align-items-start">' +
                    '      <div class="d-flex align-items-center gap-1">' +
                    '        <span class="fm-diet-badge ' + dietClass + ' mr-1"><span class="fm-diet-box"></span></span>' +
                    '        <strong class="small">' + escapeHtml(item.name) + "</strong>" +
                    "      </div>" +
                    '      <button type="button" class="btn btn-link btn-sm text-danger p-0 ml-2 js-cart-remove" data-id="' + escapeAttr(item.id) + '" aria-label="Remove item"><i class="fas fa-times"></i></button>' +
                    "    </div>" +
                    '    <div class="text-muted small mb-2">&#8377;' + item.price + " each</div>" +
                    '    <div class="d-flex justify-content-between align-items-center">' +
                    '      <div class="fm-qty-stepper">' +
                    '        <button type="button" class="js-cart-dec" data-id="' + escapeAttr(item.id) + '" aria-label="Decrease quantity">-</button>' +
                    "        <span>" + item.qty + "</span>" +
                    '        <button type="button" class="js-cart-inc" data-id="' + escapeAttr(item.id) + '" aria-label="Increase quantity">+</button>' +
                    "      </div>" +
                    '      <strong class="small">&#8377;' + (item.price * item.qty) + "</strong>" +
                    "    </div>" +
                    "  </div>" +
                    "</div>"
                );
            }).join("");

            var freeMsg = summary.subtotal >= 499
                ? '<span class="text-success font-weight-bold">FREE</span>'
                : '&#8377;' + summary.deliveryFee + ' <small class="text-muted">(Free above &#8377;499)</small>';

            drawerFooter.innerHTML =
                '<div class="d-flex justify-content-between small mb-1"><span>Subtotal (' + summary.itemCount + ' items)</span><strong>&#8377;' + summary.subtotal + "</strong></div>" +
                '<div class="d-flex justify-content-between small mb-1"><span>Delivery Fee</span><span>' + freeMsg + "</span></div>" +
                '<div class="d-flex justify-content-between small mb-2"><span>Est. Taxes (5% GST)</span><span>&#8377;' + summary.taxes + "</span></div>" +
                '<div class="d-flex justify-content-between font-weight-bold border-top pt-2 mb-3"><span>Total Payable</span><span class="text-dark">&#8377;' + summary.total + "</span></div>" +
                '<div class="d-flex gap-2">' +
                '  <a href="payment.html" class="fm-btn-primary w-100 text-center">Proceed to Checkout <i class="fas fa-arrow-right ml-1"></i></a>' +
                "</div>";
        }
    }

    function updateWishlistUI() {
        var list = getWishlist();
        document.querySelectorAll(".js-wishlist-count").forEach(function (el) {
            el.textContent = list.length;
        });

        document.querySelectorAll(".js-wishlist-toggle").forEach(function (btn) {
            var id = btn.getAttribute("data-id");
            var active = list.indexOf(id) !== -1;
            btn.classList.toggle("active", active);
            var icon = btn.querySelector("i");
            if (icon) {
                icon.className = active ? "fas fa-heart" : "far fa-heart";
            }
        });

        var modalBody = document.getElementById("fmWishlistBody");
        if (!modalBody || !window.FoodMunchMenu) return;

        var fallback = window.FOOD_MUNCH_FALLBACK_IMG || "assets/images/food-fallback.svg";
        if (list.length === 0) {
            modalBody.innerHTML =
                '<div class="text-center py-4">' +
                '  <i class="far fa-heart fa-3x text-muted mb-3"></i>' +
                '  <h6>No favourites saved yet</h6>' +
                '  <p class="text-muted small mb-0">Tap the heart icon on any dish to save it for quick ordering.</p>' +
                "</div>";
        } else {
            var dishes = list.map(function (id) { return window.FoodMunchMenu.getById(id); }).filter(Boolean);
            modalBody.innerHTML = dishes.map(function (dish) {
                return (
                    '<div class="d-flex align-items-center justify-content-between border-bottom py-2">' +
                    '  <div class="d-flex align-items-center">' +
                    '    <img src="' + escapeAttr(dish.image) + '" alt="' + escapeAttr(dish.name) + '" width="56" height="56" loading="lazy" decoding="async" style="width:56px;height:56px;object-fit:cover;border-radius:10px;" class="mr-3" onerror="this.onerror=null;this.src=\'' + fallback + '\'">' +
                    "    <div>" +
                    '      <div class="font-weight-bold small">' + escapeHtml(dish.name) + "</div>" +
                    '      <div class="text-muted small">&#8377;' + dish.price + " &bull; " + escapeHtml(dish.category) + "</div>" +
                    "    </div>" +
                    "  </div>" +
                    '  <div class="d-flex align-items-center">' +
                    '    <button type="button" class="fm-add-btn mr-2 js-wishlist-add" data-id="' + escapeAttr(dish.id) + '">Add</button>' +
                    '    <button type="button" class="btn btn-sm btn-outline-danger js-wishlist-toggle" data-id="' + escapeAttr(dish.id) + '" aria-label="Remove favourite"><i class="fas fa-trash-alt"></i></button>' +
                    "  </div>" +
                    "</div>"
                );
            }).join("");
        }
    }

    function openCartDrawer() {
        updateCartUI();
        var drawer = document.getElementById("fmCartDrawer");
        var backdrop = document.getElementById("fmCartBackdrop");
        if (drawer) drawer.classList.add("open");
        if (backdrop) backdrop.classList.add("open");
    }

    function closeCartDrawer() {
        var drawer = document.getElementById("fmCartDrawer");
        var backdrop = document.getElementById("fmCartBackdrop");
        if (drawer) drawer.classList.remove("open");
        if (backdrop) backdrop.classList.remove("open");
    }

    function escapeHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function escapeAttr(str) {
        return escapeHtml(str).replace(/'/g, "&#39;");
    }

    // Legacy compatibility wrapper for old inline calls
    window.cartMe = function (itemName, price, imageUrl) {
        var existing = window.FoodMunchMenu ? window.FoodMunchMenu.getByName(itemName) : null;
        if (existing) {
            addToCart(existing, 1);
            return;
        }
        addToCart({
            id: "legacy-" + String(itemName).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            name: itemName,
            price: price,
            image: imageUrl || window.FOOD_MUNCH_FALLBACK_IMG,
            isVeg: true,
            category: "Menu"
        }, 1);
    };

    window.FoodMunchCart = {
        getCart: getCart,
        addToCart: addToCart,
        updateCartQty: updateCartQty,
        removeFromCart: removeFromCart,
        clearCart: clearCart,
        getItemQty: getItemQty,
        getCartSummary: getCartSummary,
        getWishlist: getWishlist,
        isWishlisted: isWishlisted,
        toggleWishlist: toggleWishlist,
        addRecentlyViewed: addRecentlyViewed,
        getRecentlyViewed: getRecentlyViewed,
        showToast: showToast,
        updateCartUI: updateCartUI,
        updateWishlistUI: updateWishlistUI,
        openCartDrawer: openCartDrawer,
        closeCartDrawer: closeCartDrawer,
        escapeHtml: escapeHtml
    };
})(window);
