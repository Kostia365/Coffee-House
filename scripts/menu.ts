import { apiProducts, apiProductById } from "./api";
import type { ProductListItem, ProductDetail } from "./types";
import { addToCart } from "./state";
import type { CartItem } from "./types";

// Get DOM elements
const grid = document.getElementById("menu-grid") as HTMLElement | null;
const tabsContainer = document.getElementById(
	"menu-tabs"
) as HTMLElement | null;
const moreBtn = document.getElementById(
	"menu-more-btn"
) as HTMLButtonElement | null;

let allProducts: ProductListItem[] = [];
let currentCategory: "coffee" | "tea" | "dessert" = "coffee";
let displayedCount = 4;
const ITEMS_PER_PAGE = 4;

let currentProductDetail: ProductDetail | null = null;

// Fallback products
function getFallbackProducts(): ProductListItem[] {
	return [
		{
			id: 1,
			category: "coffee",
			title: "Irish coffee",
			description:
				"Fragrant black coffee with Jameson Irish whiskey and whipped milk",
			imageUrl: "./assets/coffee-1.jpg",
			price: 7.0,
		},
		{
			id: 2,
			category: "coffee",
			title: "Kahlua coffee",
			description:
				"Classic coffee with milk and Kahlua liqueur under a cap of frothed milk",
			imageUrl: "./assets/coffee-2.jpg",
			price: 7.0,
		},
		{
			id: 3,
			category: "coffee",
			title: "Honey latte",
			description: "Espresso with frothed milk and honey syrup",
			imageUrl: "./assets/coffee-3.jpg",
			price: 5.5,
		},
		{
			id: 4,
			category: "coffee",
			title: "Ice cappuccino",
			description: "Cappuccino with soft thick foam served with ice",
			imageUrl: "./assets/coffee-4.jpg",
			price: 5.0,
		},
		{
			id: 5,
			category: "coffee",
			title: "Espresso",
			description: "Classic black coffee",
			imageUrl: "./assets/coffee-5.jpg",
			price: 4.0,
		},
		{
			id: 6,
			category: "coffee",
			title: "Latte",
			description:
				"Espresso coffee with the addition of steamed milk and dense milk foam",
			imageUrl: "./assets/coffee-6.jpg",
			price: 5.5,
		},
		{
			id: 7,
			category: "coffee",
			title: "Latte macchiato",
			description: "Espresso with frothed milk and chocolate",
			imageUrl: "./assets/coffee-7.jpg",
			price: 5.5,
		},
		{
			id: 8,
			category: "coffee",
			title: "Coffee with cognac",
			description: "Fragrant black coffee with cognac and whipped cream",
			imageUrl: "./assets/coffee-8.jpg",
			price: 6.5,
		},
		{
			id: 9,
			category: "tea",
			title: "Moroccan",
			description:
				"Fragrant black tea with the addition of tangerine, cinnamon, honey, lemon and mint",
			imageUrl: "./assets/tea-1.jpg",
			price: 4.5,
		},
		{
			id: 10,
			category: "tea",
			title: "Ginger",
			description: "Original black tea with fresh ginger, lemon and honey",
			imageUrl: "./assets/tea-2.jpg",
			price: 5.0,
		},
		{
			id: 11,
			category: "tea",
			title: "Cranberry",
			description: "Invigorating black tea with cranberry and honey",
			imageUrl: "./assets/tea-3.jpg",
			price: 5.0,
		},
		{
			id: 12,
			category: "tea",
			title: "Sea buckthorn",
			description:
				"Toning sweet black tea with sea buckthorn, fresh thyme and cinnamon",
			imageUrl: "./assets/tea-4.jpg",
			price: 5.5,
		},
		{
			id: 13,
			category: "dessert",
			title: "Marble cheesecake",
			description:
				"Philadelphia cheese with lemon zest on a light sponge cake and red currant jam",
			imageUrl: "./assets/dessert-1.jpg",
			price: 3.5,
		},
		{
			id: 14,
			category: "dessert",
			title: "Red velvet",
			description: "Layer cake with cream cheese frosting",
			imageUrl: "./assets/dessert-2.jpg",
			price: 4.0,
		},
		{
			id: 15,
			category: "dessert",
			title: "Cheesecakes",
			description:
				"Soft cottage cheese pancakes with sour cream and fresh berries",
			imageUrl: "./assets/dessert-3.jpg",
			price: 4.5,
		},
		{
			id: 16,
			category: "dessert",
			title: "Creme brulee",
			description:
				"Delicate creamy dessert in a caramel basket with wild berries",
			imageUrl: "./assets/dessert-4.jpg",
			price: 4.0,
		},
		{
			id: 17,
			category: "dessert",
			title: "Pancakes",
			description: "Tender pancakes with strawberry jam and fresh strawberries",
			imageUrl: "./assets/dessert-5.jpg",
			price: 4.5,
		},
		{
			id: 18,
			category: "dessert",
			title: "Honey cake",
			description: "Classic honey cake with delicate custard",
			imageUrl: "./assets/dessert-6.jpg",
			price: 4.5,
		},
		{
			id: 19,
			category: "dessert",
			title: "Chocolate cake",
			description: "Layered chocolate cake with chocolate mousse",
			imageUrl: "./assets/dessert-7.jpg",
			price: 5.5,
		},
		{
			id: 20,
			category: "dessert",
			title: "Black forest",
			description:
				"A combination of thin sponge cake with cherry jam and light chocolate mousse",
			imageUrl: "./assets/dessert-8.jpg",
			price: 6.5,
		},
	];
}

function createCard(product: ProductListItem): string {
	const hasDiscount =
		product.discountPrice && product.discountPrice < product.price;
	const displayPrice = hasDiscount ? product.discountPrice! : product.price;
	const priceStr =
		typeof displayPrice === "number" ? displayPrice.toFixed(2) : "0.00";

	let priceHTML = "";
	if (hasDiscount) {
		const originalPriceStr = product.price.toFixed(2);
		priceHTML = `
			<span class="menu-card_price-group">
				<span class="menu-card_price-original">${originalPriceStr}</span>
				<span class="menu-card_price-discount">${priceStr}</span>
			</span>
		`;
	} else {
		priceHTML = `<span class="menu-card_price">${priceStr}</span>`;
	}

	return `
		<article class="menu-card" data-product-id="${product.id}">
			<img src="${product.imageUrl}" alt="${product.title}" class="menu-card_img" />
			<div class="menu-card_body">
				<h3 class="menu-card_title">${product.title}</h3>
				<p class="menu-card_desc">${product.description}</p>
				<div class="menu-card_row">
					${priceHTML}
					<button class="menu-card_btn" data-product="${product.id}">Choose</button>
				</div>
			</div>
		</article>
	`;
}

function renderProducts(): void {
	if (!grid) return;
	if (!Array.isArray(allProducts)) allProducts = getFallbackProducts();
	if (allProducts.length === 0) allProducts = getFallbackProducts();

	const filtered = allProducts.filter((p) => p.category === currentCategory);
	const toShow = filtered.slice(0, displayedCount);

	if (toShow.length > 0) {
		grid.innerHTML = toShow.map(createCard).join("");
	} else {
		grid.innerHTML =
			'<p style="text-align: center; padding: 40px;">No products available.</p>';
	}

	if (moreBtn) {
		moreBtn.style.display = filtered.length > displayedCount ? "block" : "none";
	}
}

function setActiveCategory(category: "coffee" | "tea" | "dessert"): void {
	currentCategory = category;
	displayedCount = ITEMS_PER_PAGE;

	const tabs = tabsContainer?.querySelectorAll<HTMLButtonElement>(".menu-chip");
	tabs?.forEach((tab) => {
		const isActive = tab.dataset.filter === category;
		tab.classList.toggle("is-active", isActive);
	});

	renderProducts();
}

function loadMore(): void {
	const filtered = allProducts.filter((p) => p.category === currentCategory);
	displayedCount = Math.min(displayedCount + ITEMS_PER_PAGE, filtered.length);
	renderProducts();
}

// === PRODUCT MODAL ===

function openProductModal(productId: number): void {
	console.log("Opening modal for product:", productId);
	const modal = document.getElementById("product-modal");
	if (!modal) {
		console.error("Modal element not found!");
		return;
	}

	const content = modal.querySelector(".product-modal_content") as HTMLElement;
	if (!content) {
		console.error("Modal content element not found!");
		return;
	}

	// Show modal with loader
	modal.classList.add("is-open");
	modal.setAttribute("aria-hidden", "false");
	document.body.style.overflow = "hidden";
	content.innerHTML = '<div class="loader"></div>';

	// Fetch product details
	apiProductById(productId)
		.then((product) => {
			currentProductDetail = product;
			renderProductModal(product, modal, content);
		})
		.catch((err) => {
			console.error("Failed to load product:", err);
			closeProductModal();
		});
}

function renderProductModal(
	product: ProductDetail,
	modal: HTMLElement,
	content: HTMLElement
): void {
	content.innerHTML = `
		<div class="modal-grid">
			<div class="modal-image-section">
				<img src="${product.imageUrl}" alt="${
		product.title
	}" class="modal-product-image" />
			</div>
			<div class="modal-info-section">
				<h2 class="modal-product-title">${product.title}</h2>
				<p class="modal-product-desc">${product.description}</p>
				
				<div class="modal-group">
					<h3 class="modal-group-title">Size</h3>
					<div class="modal-size-chips">
						${product.sizes
							.map(
								(size, idx) => `
							<label class="size-chip">
								<input type="radio" name="size" value="${size.key}" ${
									idx === 0 ? "checked" : ""
								} />
								<span class="size-chip-label">
									<span class="size-letter">${size.key.toUpperCase()}</span>
									<span class="size-volume">${size.label.match(/\d+ml/)?.[0] || size.label}</span>
								</span>
							</label>
						`
							)
							.join("")}
					</div>
				</div>

				<div class="modal-group">
					<h3 class="modal-group-title">Additives</h3>
					<div class="modal-additive-chips">
						${product.extras
							.map(
								(extra, idx) => `
							<label class="additive-chip">
								<input type="checkbox" name="extras" value="${extra.key}" />
								<span class="additive-chip-label">
									<span class="additive-number">${idx + 1}</span>
									<span class="additive-name">${extra.label}</span>
								</span>
							</label>
						`
							)
							.join("")}
					</div>
				</div>

				<div class="modal-total-section">
					<span class="modal-total-label">Total:</span>
					<span class="modal-total-price">${product.basePrice.toFixed(2)}</span>
				</div>

				<button type="button" class="modal-add-to-cart-btn" id="add-to-cart-btn">
					Add to cart
				</button>
			</div>
		</div>
	`;

	setupModalEvents(modal, product);
}

function setupModalEvents(modal: HTMLElement, product: ProductDetail): void {
	const sizeInputs =
		modal.querySelectorAll<HTMLInputElement>('input[name="size"]');
	const extraInputs = modal.querySelectorAll<HTMLInputElement>(
		'input[name="extras"]'
	);
	const addToCartBtn =
		modal.querySelector<HTMLButtonElement>("#add-to-cart-btn");
	const totalPrice = modal.querySelector<HTMLElement>(".modal-total-price");

	if (!addToCartBtn || !totalPrice) return;

	function updateTotal(): void {
		const selectedSize = Array.from(sizeInputs).find((i) => i.checked);
		const selectedExtras = Array.from(extraInputs).filter((i) => i.checked);

		if (!selectedSize) return;

		const sizeData = product.sizes.find((s) => s.key === selectedSize.value);
		if (!sizeData) return;

		let total = product.basePrice + sizeData.extra;

		selectedExtras.forEach((extraInput) => {
			const extraData = product.extras.find((e) => e.key === extraInput.value);
			if (extraData) total += extraData.extra;
		});

		totalPrice.textContent = `${total.toFixed(2)}`;
	}

	sizeInputs.forEach((i) => i.addEventListener("change", updateTotal));
	extraInputs.forEach((i) => i.addEventListener("change", updateTotal));

	addToCartBtn.addEventListener("click", () => {
		const selectedSize = Array.from(sizeInputs).find((i) => i.checked);
		const selectedExtras = Array.from(extraInputs).filter((i) => i.checked);

		if (!selectedSize) return;

		const sizeData = product.sizes.find((s) => s.key === selectedSize.value);
		if (!sizeData) return;

		const extras = selectedExtras.map((input) => {
			const extraData = product.extras.find((e) => e.key === input.value);
			return {
				key: input.value,
				label: extraData?.label || input.value,
				extra: extraData?.extra || 0,
			};
		});

		const cartItem: CartItem = {
			productId: product.id,
			title: product.title,
			imageUrl: product.imageUrl,
			basePrice: product.basePrice,
			size: selectedSize.value as "s" | "m" | "l",
			sizeExtra: sizeData.extra,
			extras,
			qty: 1,
			priceAtAdd:
				product.basePrice +
				sizeData.extra +
				extras.reduce((s, e) => s + e.extra, 0),
		};

		addToCart(cartItem);
		closeProductModal();
		window.dispatchEvent(new CustomEvent("cart:updated"));
	});

	modal
		.querySelector(".product-modal_backdrop")
		?.addEventListener("click", closeProductModal);

	updateTotal();
}

function closeProductModal(): void {
	const modal = document.getElementById("product-modal");
	if (!modal) return;
	modal.classList.remove("is-open");
	modal.setAttribute("aria-hidden", "true");
	document.body.style.overflow = "";
	currentProductDetail = null;
}

// === INITIALIZATION ===

async function initMenu(): Promise<void> {
	allProducts = getFallbackProducts();

	try {
		const products = await apiProducts();
		if (Array.isArray(products) && products.length > 0) {
			allProducts = products;
			console.log("✓ Using API products:", allProducts.length);
		} else {
			console.log("ℹ Using local fallback products");
		}
	} catch {
		console.log("ℹ Using local fallback products");
	}

	setActiveCategory("coffee");
}

// Listen for auth changes to reload products with discounts
window.addEventListener("storage", (e) => {
	if (e.key === "auth") {
		console.log("Auth state changed, reloading products for discounts");
		void initMenu();
	}
});

// === EVENT LISTENERS ===

document.addEventListener("click", (e) => {
	const target = e.target as HTMLElement;

	if (target.matches(".menu-chip")) {
		const category = (target as HTMLButtonElement).dataset.filter as
			| "coffee"
			| "tea"
			| "dessert";
		if (category) setActiveCategory(category);
		return;
	}

	if (target.matches(".menu-card_btn")) {
		const productId = (target as HTMLButtonElement).dataset.product;
		if (productId) openProductModal(parseInt(productId, 10));
		return;
	}

	if (target === moreBtn) {
		loadMore();
	}
});

document.addEventListener("keydown", (e) => {
	if (e.key === "Escape") {
		const modal = document.getElementById("product-modal");
		if (modal?.classList.contains("is-open")) closeProductModal();
	}
});

document.addEventListener("DOMContentLoaded", () => {
	console.log("Menu page initializing...");
	void initMenu();
});

export { initMenu, setActiveCategory };
