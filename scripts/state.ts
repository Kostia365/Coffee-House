import type { AuthResponse, CartItem } from "./types";

const AUTH_KEY = "auth";
const CART_KEY = "cart";

export function getAuth(): AuthResponse | null {
	const s = localStorage.getItem(AUTH_KEY);
	return s ? (JSON.parse(s) as AuthResponse) : null;
}
export function setAuth(a: AuthResponse): void {
	localStorage.setItem(AUTH_KEY, JSON.stringify(a));
}
export function clearAuth(): void {
	localStorage.removeItem(AUTH_KEY);
}

export function isLogged(): boolean {
	return Boolean(getAuth()?.token);
}

export function getCart(): CartItem[] {
	const s = localStorage.getItem(CART_KEY);
	return s ? (JSON.parse(s) as CartItem[]) : [];
}
export function setCart(items: CartItem[]): void {
	localStorage.setItem(CART_KEY, JSON.stringify(items));
}
export function addToCart(item: CartItem): void {
	const cart = getCart();
	cart.push(item);
	setCart(cart);
}
export function removeFromCart(idx: number): void {
	const cart = getCart();
	cart.splice(idx, 1);
	setCart(cart);
}
export function clearCart(): void {
	localStorage.removeItem(CART_KEY);
}
export function countCart(): number {
	return getCart().reduce((s, it) => s + it.qty, 0);
}
