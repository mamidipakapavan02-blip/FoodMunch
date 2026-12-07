/**
 * Food Munch - Main UI Controller
 * Injects shared drawers/modals, renders reusable dish cards, powers search,
 * category filters, quick-view modal, recently viewed dishes, and animations.
 */

(function (window, document) {
    "use strict";

    function injectSharedUI() {
        if (document.getElementById("fmCartDrawer")) return;

        var wrapper = document.createElement("div");
        wrapper.innerHTML =
            '<!-- Cart Backdrop & Slide-Over Drawer -->' +
            '<div id="fmCartBackdrop" class="fm-cart-backdrop"></div>' +
            '<aside id="fmCartDrawer" class="fm-cart-drawer" aria-label="Shopping Cart">' +
            '  <div class="fm-cart-header">' +
            '    <div class="d-flex align-items-center">' +
            '      <i class="fas fa-shopping-bag text-warning mr-2" style="color: var(--fm-primary) !important;"></i>' +
            '      <h5 class="mb-0 font-weight-bold">Your Food Cart</h5>' +
            "    </div>" +
            '    <button type="button" class="btn btn-sm btn-light rounded-circle" id="fmCloseCartBtn" aria-label="Close Cart"><i class="fas fa-times"></i></button>' +
            "  </div>" +
            '  <div id="fmCartDrawerBody" class="fm-cart-body"></div>' +
            '  <div id="fmCartDrawerFooter" class="fm-cart-footer"></div>' +
            "</aside>" +

            '<!-- Wishlist Modal -->' +
            '<div class="modal fade" id="fmWishlistModal" tabindex="-1" role="dialog" aria-labelledby="fmWishlistTitle" aria-hidden="true">' +
            '  <div class="modal-dialog modal-dialog-centered" role="document">' +
            '    <div class="modal-content border-0 shadow-lg" style="border-radius:16px;">' +
            '      <div class="modal-header border-bottom">' +
            '        <h5 class="modal-title font-weight-bold" id="fmWishlistTitle"><i class="fas fa-heart text-danger mr-2"></i>Your Saved Favourites</h5>' +
            '        <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>' +
            "      </div>" +
            '      <div class="modal-body" id="fmWishlistBody"></div>' +
            '      <div class="modal-footer border-top">' +
            '        <button type="button" class="btn btn-light" data-dismiss="modal">Close</button>' +
            '        <a href="explore.html" class="fm-btn-primary btn-sm">Explore More</a>' +
            "      </div>" +
            "    </div>" +
            "  </div>" +
            "</div>" +

            '<!-- Dish Quick View Modal -->' +
            '<div class="modal fade" id="fmQuickViewModal" tabindex="-1" role="dialog" aria-labelledby="fmQuickViewTitle" aria-hidden="true">' +
            '  <div class="modal-dialog modal-dialog-centered modal-lg" role="document">' +
            '    <div class="modal-content border-0 overflow-hidden shadow-lg" style="border-radius:18px;">' +
            '      <div class="modal-body p-0" id="fmQuickViewBody"></div>' +
            "    </div>" +
            "  </div>" +
            "</div>" +

            '<!-- Toast Notifications & Back to Top -->' +
            '<div id="fmToastContainer" class="fm-toast-container" aria-live="polite"></div>' +
            '<button type="button" id="fmBackToTop" class="fm-back-to-top" aria-label="Back to top"><i class="fas fa-arrow-up"></i></button>';

        document.body.appendChild(wrapper);
    }

    function createFoodCardHTML(dish) {
        var Cart = window.FoodMunchCart;
        var esc = Cart.escapeHtml;
        var fallback = window.FOOD_MUNCH_FALLBACK_IMG || "assets/images/food-fallback.svg";
        var qty = Cart.getItemQty(dish.id);
        var wishlisted = Cart.isWishlisted(dish.id);

        var badgeHTML = "";
        if (dish.isSpecial) {
            badgeHTML = '<span class="fm-badge-tag special">Today\'s Special</span>';
        } else if (dish.isPopular) {
            badgeHTML = '<span class="fm-badge-tag">Bestseller</span>';
        }

        var dietClass = dish.isVeg ? "veg" : "nonveg";
        var dietLabel = dish.isVeg ? "Veg" : "Non-Veg";

        var actionHTML = qty > 0
            ? '<div class="fm-qty-stepper">' +
              '  <button type="button" class="js-card-dec" data-id="' + esc(dish.id) + '" aria-label="Decrease quantity">-</button>' +
              '  <span>' + qty + "</span>" +
              '  <button type="button" class="js-card-inc" data-id="' + esc(dish.id) + '" aria-label="Increase quantity">+</button>' +
              "</div>"
            : '<button type="button" class="fm-add-btn js-card-add" data-id="' + esc(dish.id) + '"><i class="fas fa-plus mr-1"></i>Add</button>';

        return (
            '<div class="col-12 col-sm-6 col-lg-4 col-xl-3 mb-4">' +
            '  <article class="fm-food-card" data-dish-id="' + esc(dish.id) + '">' +
            '    <div class="fm-food-img-wrap js-quick-view" data-id="' + esc(dish.id) + '">' +
            '      <img src="' + esc(dish.image) + '" alt="' + esc(dish.name) + ' - ' + esc(dish.category) + '" width="700" height="466" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'' + fallback + '\'">' +
                   badgeHTML +
            '      <button type="button" class="fm-wishlist-btn js-wishlist-toggle ' + (wishlisted ? "active" : "") + '" data-id="' + esc(dish.id) + '" aria-label="Toggle wishlist">' +
            '        <i class="' + (wishlisted ? "fas" : "far") + ' fa-heart"></i>' +
            "      </button>" +
            "    </div>" +
            '    <div class="fm-food-body">' +
            '      <div class="fm-food-meta">' +
            '        <span class="fm-diet-badge ' + dietClass + '"><span class="fm-diet-box"></span>' + dietLabel + "</span>" +
            '        <span class="fm-rating-pill"><i class="fas fa-star"></i> ' + dish.rating.toFixed(1) + "</span>" +
            "      </div>" +
            '      <h3 class="fm-food-title js-quick-view" data-id="' + esc(dish.id) + '">' + esc(dish.name) + "</h3>" +
            '      <p class="fm-food-desc">' + esc(dish.description) + "</p>" +
            '      <div class="fm-food-footer">' +
            '        <div>' +
            '          <div class="fm-price">&#8377;' + dish.price + "</div>" +
            '          <small class="text-muted"><i class="far fa-clock mr-1"></i>' + esc(dish.prepTime) + "</small>" +
            "        </div>" +
                     actionHTML +
            "      </div>" +
            "    </div>" +
            "  </article>" +
            "</div>"
        );
    }

    function openQuickView(id) {
        var dish = window.FoodMunchMenu ? window.FoodMunchMenu.getById(id) : null;
        if (!dish) return;

        window.FoodMunchCart.addRecentlyViewed(id);
        renderRecentlyViewed();

        var body = document.getElementById("fmQuickViewBody");
        if (!body) return;

        var esc = window.FoodMunchCart.escapeHtml;
        var fallback = window.FOOD_MUNCH_FALLBACK_IMG || "assets/images/food-fallback.svg";
        var dietClass = dish.isVeg ? "veg" : "nonveg";
        var dietLabel = dish.isVeg ? "Pure Vegetarian" : "Non-Vegetarian";
        var wishlisted = window.FoodMunchCart.isWishlisted(dish.id);

        body.innerHTML =
            '<div class="row no-gutters">' +
            '  <div class="col-md-5">' +
            '    <img src="' + esc(dish.image) + '" alt="' + esc(dish.name) + ' - ' + esc(dish.category) + '" width="700" height="520" decoding="async" class="fm-qv-img" onerror="this.onerror=null;this.src=\'' + fallback + '\'">' +
            "  </div>" +
            '  <div class="col-md-7 p-4 d-flex flex-column">' +
            '    <div class="d-flex justify-content-between align-items-start mb-2">' +
            '      <span class="fm-diet-badge ' + dietClass + '"><span class="fm-diet-box"></span>' + dietLabel + "</span>" +
            '      <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>' +
            "    </div>" +
            '    <h4 class="font-weight-bold mb-1" id="fmQuickViewTitle">' + esc(dish.name) + "</h4>" +
            '    <div class="d-flex align-items-center gap-2 mb-3">' +
            '      <span class="fm-rating-pill mr-2"><i class="fas fa-star"></i> ' + dish.rating.toFixed(1) + " (" + dish.reviews + " reviews)</span>" +
            '      <span class="text-muted small"><i class="far fa-clock mr-1"></i>' + esc(dish.prepTime) + " &bull; " + esc(dish.category) + "</span>" +
            "    </div>" +
            '    <p class="text-muted mb-4">' + esc(dish.description) + "</p>" +
            '    <div class="mt-auto d-flex flex-wrap align-items-center justify-content-between pt-3 border-top">' +
            '      <div>' +
            '        <small class="text-muted d-block">Price</small>' +
            '        <span class="h4 font-weight-bold mb-0">&#8377;' + dish.price + "</span>" +
            "      </div>" +
            '      <div class="d-flex align-items-center">' +
            '        <button type="button" class="btn btn-outline-danger mr-2 js-wishlist-toggle" data-id="' + esc(dish.id) + '" title="Save to Wishlist">' +
            '          <i class="' + (wishlisted ? "fas" : "far") + ' fa-heart"></i>' +
            "        </button>" +
            '        <button type="button" class="fm-btn-primary js-qv-add" data-id="' + esc(dish.id) + '">' +
            '          <i class="fas fa-shopping-bag mr-1"></i> Add to Cart' +
            "        </button>" +
            "      </div>" +
            "    </div>" +
            "  </div>" +
            "</div>";

        if (window.jQuery) {
            window.jQuery("#fmQuickViewModal").modal("show");
        }
    }

    function renderRecentlyViewed() {
        var container = document.getElementById("recentlyViewedGrid");
        var section = document.getElementById("recentlyViewedSection");
        if (!container || !section) return;

        var items = window.FoodMunchCart.getRecentlyViewed().slice(0, 4);
        if (items.length === 0) {
            section.style.display = "none";
            return;
        }
        section.style.display = "block";
        container.innerHTML = items.map(createFoodCardHTML).join("");
    }

    // ==================== HOMEPAGE FEATURES ====================
    function initHomepage() {
        var catGrid = document.getElementById("homeCategoriesGrid");
        var bestGrid = document.getElementById("homeBestsellersGrid");
        var specGrid = document.getElementById("homeSpecialsGrid");
        var heroForm = document.getElementById("heroSearchForm");
        var heroInput = document.getElementById("heroSearchInput");
        var searchResultsWrap = document.getElementById("homeSearchResultsSection");
        var searchResultsGrid = document.getElementById("homeSearchResultsGrid");
        var searchQueryLabel = document.getElementById("homeSearchQueryLabel");
        var clearSearchBtn = document.getElementById("clearHeroSearchBtn");

        if (catGrid && window.FOOD_MUNCH_CATEGORIES) {
            var esc = window.FoodMunchCart.escapeHtml;
            catGrid.innerHTML = window.FOOD_MUNCH_CATEGORIES.map(function (cat) {
                return (
                    '<div class="col-12 col-sm-6 col-lg-3 mb-4">' +
                    '  <div class="fm-category-card">' +
                    '    <a href="' + esc(cat.page) + '" class="fm-category-img-wrap d-block">' +
                    '      <img src="' + esc(cat.image) + '" alt="' + esc(cat.title) + ' category dishes" width="700" height="466" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'assets/images/food-fallback.svg\'">' +
                    '      <span class="fm-category-count">' + cat.count + ' Dishes</span>' +
                    "    </a>" +
                    '    <div class="fm-category-body">' +
                    '      <h3 class="fm-category-title">' + esc(cat.title) + "</h3>" +
                    '      <p class="fm-category-desc">' + esc(cat.description) + "</p>" +
                    '      <a href="' + esc(cat.page) + '" class="fm-category-link">View Dishes <i class="fas fa-arrow-right"></i></a>' +
                    "    </div>" +
                    "  </div>" +
                    "</div>"
                );
            }).join("");
        }

        if (bestGrid && window.FoodMunchMenu) {
            bestGrid.innerHTML = window.FoodMunchMenu.getBestsellers(8).map(createFoodCardHTML).join("");
        }

        if (specGrid && window.FoodMunchMenu) {
            specGrid.innerHTML = window.FoodMunchMenu.getSpecials(4).map(createFoodCardHTML).join("");
        }

        function runHeroSearch() {
            if (!heroInput || !searchResultsWrap || !searchResultsGrid) return;
            var q = heroInput.value.trim();
            if (!q) {
                searchResultsWrap.style.display = "none";
                return;
            }
            var matches = window.FoodMunchMenu.search(q);
            searchResultsWrap.style.display = "block";
            if (searchQueryLabel) {
                searchQueryLabel.textContent = '"' + q + '" (' + matches.length + " found)";
            }

            if (matches.length === 0) {
                searchResultsGrid.innerHTML =
                    '<div class="col-12 text-center py-5">' +
                    '  <i class="fas fa-search fa-3x text-muted mb-3"></i>' +
                    '  <h5>No dishes found for "' + window.FoodMunchCart.escapeHtml(q) + '"</h5>' +
                    '  <p class="text-muted">Try searching for Biryani, Paneer, Noodles, Soup, Salad, or Sundae.</p>' +
                    "</div>";
            } else {
                searchResultsGrid.innerHTML = matches.slice(0, 12).map(createFoodCardHTML).join("");
            }
            searchResultsWrap.scrollIntoView({ behavior: "smooth", block: "start" });
        }

        if (heroForm) {
            heroForm.addEventListener("submit", function (e) {
                e.preventDefault();
                runHeroSearch();
            });
        }

        if (clearSearchBtn && heroInput && searchResultsWrap) {
            clearSearchBtn.addEventListener("click", function () {
                heroInput.value = "";
                searchResultsWrap.style.display = "none";
            });
        }

        // Newsletter Form
        var newsletterForm = document.getElementById("newsletterForm");
        if (newsletterForm) {
            newsletterForm.addEventListener("submit", function (e) {
                e.preventDefault();
                var emailInput = document.getElementById("newsletterEmail");
                var email = emailInput ? emailInput.value.trim() : "";
                if (!email || email.indexOf("@") === -1) {
                    window.FoodMunchCart.showToast("Please enter a valid email address.", "danger");
                    return;
                }
                window.FoodMunchCart.showToast("Subscribed! Check your inbox for <strong>WELCOME10</strong>.", "success");
                newsletterForm.reset();
            });
        }
    }

    // ==================== CATEGORY & EXPLORE MENU FILTERING ====================
    function initMenuFiltering() {
        var grid = document.getElementById("menuItemsGrid");
        if (!grid || !window.FoodMunchMenu) return;

        var fixedCategory = grid.getAttribute("data-category") || "ALL";
        var searchInput = document.getElementById("menuSearchInput");
        var sortSelect = document.getElementById("menuSortSelect");
        var filterBtns = document.querySelectorAll(".js-menu-filter");
        var countLabel = document.getElementById("menuCountLabel");

        var state = {
            filter: "all",
            search: "",
            sort: "recommended"
        };

        // Support query string search (?q=biryani) from Explore/Home
        var params = new URLSearchParams(window.location.search);
        if (params.get("q") && searchInput) {
            state.search = params.get("q");
            searchInput.value = state.search;
        }

        function renderFiltered() {
            var baseList = fixedCategory === "ALL"
                ? window.FoodMunchMenu.getAll()
                : window.FoodMunchMenu.getByCategory(fixedCategory);

            var filtered = baseList.filter(function (dish) {
                if (state.filter === "veg" && !dish.isVeg) return false;
                if (state.filter === "nonveg" && dish.isVeg) return false;
                if (state.filter === "popular" && !dish.isPopular) return false;
                if (state.filter === "budget" && dish.price > 250) return false;

                if (state.search.trim()) {
                    var q = state.search.trim().toLowerCase();
                    var match =
                        dish.name.toLowerCase().indexOf(q) !== -1 ||
                        dish.description.toLowerCase().indexOf(q) !== -1 ||
                        dish.category.toLowerCase().indexOf(q) !== -1;
                    if (!match) return false;
                }
                return true;
            });

            if (state.sort === "price-asc") {
                filtered.sort(function (a, b) { return a.price - b.price; });
            } else if (state.sort === "price-desc") {
                filtered.sort(function (a, b) { return b.price - a.price; });
            } else if (state.sort === "rating") {
                filtered.sort(function (a, b) { return b.rating - a.rating; });
            }

            if (countLabel) {
                countLabel.textContent = "Showing " + filtered.length + " " + (filtered.length === 1 ? "dish" : "dishes");
            }

            if (filtered.length === 0) {
                grid.innerHTML =
                    '<div class="col-12 text-center py-5">' +
                    '  <i class="fas fa-utensils fa-3x text-muted mb-3"></i>' +
                    '  <h5>No matching dishes found</h5>' +
                    '  <p class="text-muted mb-3">Try clearing your search or switching the dietary filter.</p>' +
                    '  <button type="button" class="fm-btn-outline btn-sm" id="resetMenuFiltersBtn">Reset Filters</button>' +
                    "</div>";
                var resetBtn = document.getElementById("resetMenuFiltersBtn");
                if (resetBtn) {
                    resetBtn.addEventListener("click", function () {
                        state.filter = "all";
                        state.search = "";
                        state.sort = "recommended";
                        if (searchInput) searchInput.value = "";
                        if (sortSelect) sortSelect.value = "recommended";
                        filterBtns.forEach(function (b) {
                            b.classList.toggle("active", b.getAttribute("data-filter") === "all");
                        });
                        renderFiltered();
                    });
                }
            } else {
                grid.innerHTML = filtered.map(createFoodCardHTML).join("");
            }
        }

        filterBtns.forEach(function (btn) {
            btn.addEventListener("click", function () {
                filterBtns.forEach(function (b) { b.classList.remove("active"); });
                btn.classList.add("active");
                state.filter = btn.getAttribute("data-filter") || "all";
                renderFiltered();
            });
        });

        if (searchInput) {
            searchInput.addEventListener("input", function () {
                state.search = searchInput.value;
                renderFiltered();
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener("change", function () {
                state.sort = sortSelect.value;
                renderFiltered();
            });
        }

        document.addEventListener("fm:cartUpdated", renderFiltered);
        renderFiltered();
    }

    // ==================== GLOBAL EVENT DELEGATION ====================
    function bindGlobalEvents() {
        document.addEventListener("click", function (e) {
            var target = e.target;

            // Open / Close Cart Drawer
            if (target.closest(".js-open-cart")) {
                window.FoodMunchCart.openCartDrawer();
                return;
            }
            if (target.closest("#fmCloseCartBtn") || target.id === "fmCartBackdrop") {
                window.FoodMunchCart.closeCartDrawer();
                return;
            }

            // Open Wishlist Modal
            if (target.closest(".js-open-wishlist")) {
                window.FoodMunchCart.updateWishlistUI();
                if (window.jQuery) {
                    window.jQuery("#fmWishlistModal").modal("show");
                }
                return;
            }

            // Card & QuickView Actions
            var addBtn = target.closest(".js-card-add, .js-qv-add, .js-wishlist-add");
            if (addBtn) {
                var id = addBtn.getAttribute("data-id");
                window.FoodMunchCart.addToCart(id, 1);
                if (addBtn.classList.contains("js-qv-add") && window.jQuery) {
                    window.jQuery("#fmQuickViewModal").modal("hide");
                }
                return;
            }

            var incBtn = target.closest(".js-card-inc, .js-cart-inc");
            if (incBtn) {
                window.FoodMunchCart.updateCartQty(incBtn.getAttribute("data-id"), 1);
                return;
            }

            var decBtn = target.closest(".js-card-dec, .js-cart-dec");
            if (decBtn) {
                window.FoodMunchCart.updateCartQty(decBtn.getAttribute("data-id"), -1);
                return;
            }

            var remBtn = target.closest(".js-cart-remove");
            if (remBtn) {
                window.FoodMunchCart.removeFromCart(remBtn.getAttribute("data-id"));
                return;
            }

            var wishBtn = target.closest(".js-wishlist-toggle");
            if (wishBtn) {
                e.stopPropagation();
                window.FoodMunchCart.toggleWishlist(wishBtn.getAttribute("data-id"));
                return;
            }

            var qvTrigger = target.closest(".js-quick-view");
            if (qvTrigger) {
                openQuickView(qvTrigger.getAttribute("data-id"));
                return;
            }

            // Copy coupon code badge
            var couponBtn = target.closest(".js-copy-coupon");
            if (couponBtn) {
                var code = couponBtn.getAttribute("data-code");
                if (navigator.clipboard && code) {
                    navigator.clipboard.writeText(code).catch(function () {});
                }
                window.FoodMunchCart.showToast("Coupon <strong>" + code + "</strong> copied! Apply at checkout.", "success");
            }
        });

        // Re-sync food cards on homepage / recently viewed when cart changes
        document.addEventListener("fm:cartUpdated", function () {
            var bestGrid = document.getElementById("homeBestsellersGrid");
            var specGrid = document.getElementById("homeSpecialsGrid");
            if (bestGrid && window.FoodMunchMenu) {
                bestGrid.innerHTML = window.FoodMunchMenu.getBestsellers(8).map(createFoodCardHTML).join("");
            }
            if (specGrid && window.FoodMunchMenu) {
                specGrid.innerHTML = window.FoodMunchMenu.getSpecials(4).map(createFoodCardHTML).join("");
            }
            renderRecentlyViewed();
        });
    }

    function initScrollAndAnimations() {
        var navbar = document.querySelector(".fm-navbar");
        var backBtn = document.getElementById("fmBackToTop");

        window.addEventListener("scroll", function () {
            if (navbar) {
                navbar.classList.toggle("scrolled", window.scrollY > 20);
            }
            if (backBtn) {
                backBtn.classList.toggle("show", window.scrollY > 320);
            }
        });

        if (backBtn) {
            backBtn.addEventListener("click", function () {
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }

        var reveals = document.querySelectorAll(".fm-reveal");
        if ("IntersectionObserver" in window && reveals.length > 0) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });
            reveals.forEach(function (el) { observer.observe(el); });
        } else {
            reveals.forEach(function (el) { el.classList.add("visible"); });
        }
    }

    function hideLoader() {
        var loader = document.getElementById("fmPageLoader");
        if (loader) {
            setTimeout(function () {
                loader.classList.add("hidden");
            }, 180);
        }
    }

    document.addEventListener("DOMContentLoaded", function () {
        injectSharedUI();
        bindGlobalEvents();
        initHomepage();
        initMenuFiltering();
        renderRecentlyViewed();
        window.FoodMunchCart.updateCartUI();
        window.FoodMunchCart.updateWishlistUI();
        initScrollAndAnimations();
        hideLoader();
    });

    window.FoodMunchUI = {
        createFoodCardHTML: createFoodCardHTML,
        openQuickView: openQuickView
    };
})(window, document);
