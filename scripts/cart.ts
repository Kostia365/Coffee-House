import { getCart, setCart, removeFromCart, clearCart, getAuth } from "./state";
import { apiPlaceOrder } from "./api";
import type { CartItem, OrderRequest } from "./types";

const cartItemsEl = document.getElementById("cart-items") as HTMLElement | null;
const cartEmptyEl = document.getElementById("cart-empty") as HTMLElement | null;
const cartTotalEl = document.getElementById("cart-total") as HTMLElement | null;
const cartAuthSection = document.getElementById(
	"cart-auth-section"
) as HTMLElement | null;
const successModal = document.getElementById(
	"success-modal"
) as HTMLElement | null;
const successOkBtn = document.getElementById(
	"success-ok-btn"
) as HTMLButtonElement | null;

function renderCartItem(item: CartItem, index: number): string {
	const totalPrice = (item.priceAtAdd * item.qty).toFixed(2);
	const sizeLabel = item.size.toUpperCase();
	const extrasText =
		item.extras.length > 0
			? item.extras.map((e) => e.label).join(", ")
			: "None";

	return `
		<div class="cart-item" data-index="${index}">
			<img src="${item.imageUrl}" alt="${item.title}" class="cart-item-image" />
			<div class="cart-item-details">
				<h3 class="cart-item-title">${item.title}</h3>
				<p class="cart-item-meta">Size: ${sizeLabel}</p>
				<p class="cart-item-meta">Additives: ${extrasText}</p>
				<p class="cart-item-meta">Quantity: ${item.qty}</p>
			</div>
			<div class="cart-item-actions">
				<span class="cart-item-price">$${totalPrice}</span>
				<button class="cart-item-remove" data-index="${index}" aria-label="Remove item">
					<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
						<path d="M6 2h8v2H6V2zm10 2V2a1 1 0 00-1-1H5a1 1 0 00-1 1v2H1v2h1v11a2 2 0 002 2h12a2 2 0 002-2V6h1V4h-3zm-2 13H6V6h8v11z"/>
					</svg>
				</button>
			</div>
		</div>
	`;
}

function calculateTotal(items: CartItem[]): number {
	return items.reduce((sum, item) => sum + item.priceAtAdd * item.qty, 0);
}

function renderCart(): void {
	const cart = getCart();
	const auth = getAuth();

	console.log("Rendering cart:", cart.length, "items");

	if (cart.length === 0) {
		if (cartItemsEl) cartItemsEl.innerHTML = "";
		if (cartEmptyEl) cartEmptyEl.hidden = false;
		if (cartTotalEl) cartTotalEl.textContent = "$0.00";
		if (cartAuthSection) cartAuthSection.innerHTML = "";
		return;
	}

	if (cartEmptyEl) cartEmptyEl.hidden = true;

	// Render cart items
	if (cartItemsEl) {
		cartItemsEl.innerHTML = cart
			.map((item, index) => renderCartItem(item, index))
			.join("");
	}

	// Update total
	const total = calculateTotal(cart);
	if (cartTotalEl) {
		cartTotalEl.textContent = `$${total.toFixed(2)}`;
	}

	// Render auth section
	if (cartAuthSection) {
		if (auth?.token) {
			// User is logged in - show confirm order button
			const userData = JSON.parse(
				localStorage.getItem(`user_${auth.user.id}`) || "{}"
			);
			const address =
				userData.city && userData.street && userData.house
					? `${userData.city}, ${userData.street}, ${userData.house}`
					: "Address not set";

			cartAuthSection.innerHTML = `
				<div class="cart-user-info">
					<p class="cart-user-name">Logged in as: <strong>${auth.user.login}</strong></p>
					<p class="cart-user-address">Delivery: ${address}</p>
				</div>
				<button class="btn-primary btn-confirm-order" id="confirm-order-btn">
					Confirm Order
				</button>
			`;
		} else {
			// User not logged in - show auth buttons
			cartAuthSection.innerHTML = `
				<div class="cart-auth-prompt">
					<p>Please sign in to complete your order</p>
					<div class="cart-auth-buttons">
						<button class="btn-secondary" id="cart-signin-btn">Sign In</button>
						<button class="btn-primary" id="cart-signup-btn">Sign Up</button>
					</div>
				</div>
			`;
		}
	}
}

function handleRemoveItem(index: number): void {
	removeFromCart(index);
	renderCart();
	updateCartBadge();
}

async function handleConfirmOrder(): Promise<void> {
	const auth = getAuth();
	if (!auth?.token) {
		alert("Please sign in to place an order");
		return;
	}

	const cart = getCart();
	if (cart.length === 0) return;

	const confirmBtn = document.getElementById(
		"confirm-order-btn"
	) as HTMLButtonElement | null;
	if (confirmBtn) {
		confirmBtn.disabled = true;
		confirmBtn.textContent = "Placing order...";
	}

	try {
		// Get user data for address
		const userData = JSON.parse(
			localStorage.getItem(`user_${auth.user.id}`) || "{}"
		);

		console.log("User data:", userData);
		console.log("Cart items:", cart);

		const orderRequest: OrderRequest = {
			items: cart.map((item) => ({
				productId: item.productId,
				size: item.size,
				extras: item.extras.map((e) => e.key),
				qty: item.qty,
			})),
		};

		// Only add address if we have complete data
		// Check for both old and new field names for backwards compatibility
		const houseNum = userData.houseNumber || userData.house;
		if (userData.city && userData.street && houseNum) {
			orderRequest.address = {
				city: userData.city,
				street: userData.street,
				house: houseNum,
			};
		}

		// Check for both old and new payment field names
		const paymentMethod = userData.paymentMethod || userData.payment;
		if (paymentMethod) {
			orderRequest.payment = paymentMethod;
		}

		console.log(
			"Order request being sent:",
			JSON.stringify(orderRequest, null, 2)
		);

		const response = await apiPlaceOrder(orderRequest);
		console.log("Order placed successfully:", response);

		// Clear cart
		clearCart();

		// Show success modal
		showSuccessModal();

		// Update cart badge
		updateCartBadge();
	} catch (error) {
		console.error("Failed to place order:", error);
		const errorMessage =
			error instanceof Error ? error.message : "Unknown error";
		console.error("Error details:", errorMessage);
		alert(`Something went wrong: ${errorMessage}\n\nPlease try again.`);
	} finally {
		if (confirmBtn) {
			confirmBtn.disabled = false;
			confirmBtn.textContent = "Confirm Order";
		}
	}
}

function showSuccessModal(): void {
	if (successModal) {
		successModal.classList.add("is-open");
		successModal.setAttribute("aria-hidden", "false");
		document.body.style.overflow = "hidden";
	}
}

function closeSuccessModal(): void {
	if (successModal) {
		successModal.classList.remove("is-open");
		successModal.setAttribute("aria-hidden", "true");
		document.body.style.overflow = "";
	}
	renderCart();
}

function updateCartBadge(): void {
	const cart = getCart();
	const count = cart.reduce((sum, item) => sum + item.qty, 0);

	const badges = document.querySelectorAll(".cart-badge");
	badges.forEach((badge) => {
		badge.textContent = String(count);
		(badge as HTMLElement).style.display = count > 0 ? "inline-flex" : "none";
	});
}

// Event delegation
document.addEventListener("click", (e) => {
	const target = e.target as HTMLElement;

	// Remove item
	if (target.closest(".cart-item-remove")) {
		const btn = target.closest(".cart-item-remove") as HTMLElement;
		const index = parseInt(btn.dataset.index || "0", 10);
		handleRemoveItem(index);
		return;
	}

	// Confirm order
	if (target.id === "confirm-order-btn") {
		void handleConfirmOrder();
		return;
	}

	// Auth buttons
	if (target.id === "cart-signin-btn") {
		window.location.href = "./index.html";
		// Trigger sign in modal after redirect
		setTimeout(() => {
			document.getElementById("sign-in-btn")?.click();
		}, 100);
		return;
	}

	if (target.id === "cart-signup-btn") {
		window.location.href = "./index.html";
		// Trigger sign up modal after redirect
		setTimeout(() => {
			document.getElementById("sign-up-btn")?.click();
		}, 100);
		return;
	}

	// Success modal OK button
	if (target.id === "success-ok-btn") {
		closeSuccessModal();
		return;
	}
});

// Listen for cart updates
window.addEventListener("cart:updated", () => {
	renderCart();
	updateCartBadge();
});

// Initialize
document.addEventListener("DOMContentLoaded", () => {
	console.log("Cart page loaded");
	renderCart();
	updateCartBadge();
});

successOkBtn?.addEventListener("click", closeSuccessModal);
successModal
	?.querySelector(".success-modal_backdrop")
	?.addEventListener("click", closeSuccessModal);
