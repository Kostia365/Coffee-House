import { getCart, getAuth } from "./state";

export function updateCartBadge(): void {
	const cart = getCart();
	const count = cart.reduce((sum, item) => sum + item.qty, 0);

	const badges = document.querySelectorAll(".cart-badge");
	badges.forEach((badge) => {
		badge.textContent = String(count);
		(badge as HTMLElement).style.display = count > 0 ? "inline-flex" : "none";
	});

	// Show/hide cart link based on auth and cart state
	const cartLinks = document.querySelectorAll(".cart-link");
	const auth = getAuth();

	cartLinks.forEach((link) => {
		// Show cart link if user is logged in OR cart has items
		if (auth?.token || count > 0) {
			(link as HTMLElement).style.display = "flex";
		} else {
			(link as HTMLElement).style.display = "none";
		}
	});
}

// Update on page load
document.addEventListener("DOMContentLoaded", () => {
	updateCartBadge();
});

// Listen for cart updates
window.addEventListener("cart:updated", () => {
	updateCartBadge();
});

// Listen for storage changes (for cross-tab updates)
window.addEventListener("storage", (e) => {
	if (e.key === "cart") {
		updateCartBadge();
	}
});
