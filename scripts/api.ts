// Add this to your api.ts file (after the apiProducts function)

export async function apiProductById(id: number): Promise<ProductDetail> {
	try {
		const response = await http<any>(`/products/${id}`);
		console.log("Raw product detail response:", response);

		// Transform API response to our format
		const product: ProductDetail = {
			id: response.id || id,
			title: response.title || response.name || "Product",
			description: response.description || response.desc || "",
			imageUrl:
				response.imageUrl ||
				response.image ||
				`./assets/coffee-${((id - 1) % 8) + 1}.jpg`,
			basePrice: parseFloat(response.basePrice || response.price) || 5.0,
			sizes: response.sizes || [
				{ key: "s", label: "Small (250ml)", extra: 0 },
				{ key: "m", label: "Medium (350ml)", extra: 0.5 },
				{ key: "l", label: "Large (450ml)", extra: 1.0 },
			],
			extras: response.extras || [
				{ key: "extra-shot", label: "Extra Shot", extra: 0.5 },
				{ key: "syrup", label: "Syrup", extra: 0.5 },
				{ key: "whipped-cream", label: "Whipped Cream", extra: 0.7 },
			],
		};

		console.log("✓ Product detail loaded:", product);
		return product;
	} catch (error) {
		console.log("ℹ Product detail API not available, using fallback");

		// Return fallback product detail
		return {
			id,
			title: `Product ${id}`,
			description: "Delicious coffee beverage made with premium ingredients",
			imageUrl: `./assets/coffee-${((id - 1) % 8) + 1}.jpg`,
			basePrice: 5.0,
			sizes: [
				{ key: "s", label: "Small (250ml)", extra: 0 },
				{ key: "m", label: "Medium (350ml)", extra: 0.5 },
				{ key: "l", label: "Large (450ml)", extra: 1.0 },
			],
			extras: [
				{ key: "extra-shot", label: "Extra Shot", extra: 0.5 },
				{ key: "syrup", label: "Syrup", extra: 0.5 },
				{ key: "whipped-cream", label: "Whipped Cream", extra: 0.7 },
			],
		};
	}
}

export async function apiProducts(): Promise<ProductListItem[]> {
	try {
		const response = await http<any>("/products");

		console.log("Raw API response:", response);

		// Handle array response
		let rawProducts: any[] = [];
		if (Array.isArray(response)) {
			rawProducts = response;
		} else if (
			response &&
			typeof response === "object" &&
			"data" in response &&
			Array.isArray(response.data)
		) {
			rawProducts = response.data;
		} else if (
			response &&
			typeof response === "object" &&
			"products" in response &&
			Array.isArray(response.products)
		) {
			rawProducts = response.products;
		} else {
			console.log("⚠ API products endpoint returned unexpected format");
			return [];
		}

		// Transform API data to match our interface
		const products: ProductListItem[] = rawProducts.map(
			(item: any, index: number) => ({
				id: item.id || index + 1,
				category: item.category || "coffee" || "tea",
				title: item.title || item.name || "Unknown Product",
				description: item.description || item.desc || "",
				imageUrl:
					item.imageUrl ||
					item.image ||
					item.img ||
					`./assets/coffee-${(index % 8) + 1}.jpg`,
				price: parseFloat(item.price) || parseFloat(item.basePrice) || 0,
				discountPrice: item.discountPrice
					? parseFloat(item.discountPrice)
					: undefined,
			})
		);

		console.log("✓ Products loaded and transformed from API:", products.length);
		console.log("Sample product:", products[0]);
		return products;
	} catch (error) {
		// Silently fail - fallback products will be used
		const message = error instanceof Error ? error.message : String(error);

		// Only log if it's not a known issue (404, 500)
		if (!message.includes("404") && !message.includes("500")) {
			console.error("Unexpected error fetching products:", error);
		} else {
			console.log("ℹ Products API not available, using local data");
		}

		return [];
	}
}
