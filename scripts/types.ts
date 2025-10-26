export interface User {
	id: number;
	login: string;
}

export interface AuthPayload {
	login: string;
	password: string;
}
export interface AuthResponse {
	token: string;
	user: User;
}

export interface FavoriteItem {
	id: number;
	title: string;
	description: string;
	imageUrl: string;
	price: number;
}

export type Category = "coffee" | "tea" | "dessert";

export interface ProductListItem {
	id: number;
	category: Category;
	title: string;
	description: string;
	imageUrl: string;
	price: number;
	discountPrice?: number;
}

export interface ProductDetail {
	id: number;
	title: string;
	description: string;
	imageUrl: string;
	basePrice: number;
	sizes: Array<{
		key: "s" | "m" | "l";
		label: string;
		extra: number;
		price?: number;
		discountPrice?: number;
	}>;
	extras: Array<{
		key: string;
		label: string;
		extra: number;
		price?: number;
		discountPrice?: number;
	}>;
}

export interface CartItem {
	productId: number;
	title: string;
	imageUrl: string;
	basePrice: number;
	size: "s" | "m" | "l";
	sizeExtra: number;
	extras: Array<{ key: string; label: string; extra: number }>;
	qty: number;
	priceAtAdd: number;
	discountPriceAtAdd?: number;
}

export interface OrderRequest {
	items: Array<{
		productId: number;
		size: "s" | "m" | "l";
		extras: string[];
		qty: number;
	}>;
	address?: { city: string; street: string; house: number };
	payment?: "cash" | "card";
}

export interface OrderResponse {
	orderId: string;
}
