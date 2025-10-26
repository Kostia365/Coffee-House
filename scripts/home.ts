import { apiFavorites } from "./api";
import type { FavoriteItem } from "./types";

function $(sel: string, root: ParentNode = document): HTMLElement {
	const el = root.querySelector(sel) as HTMLElement | null;
	if (!el) throw new Error(`Missing ${sel}`);
	return el;
}

export async function initHome(): Promise<void> {
	const slider = document.getElementById("slider") as HTMLElement | null;
	if (!slider) return;
	const mainPart = slider.querySelector(".main-part") as HTMLElement;
	const imgEl = mainPart.querySelector("img") as HTMLImageElement;
	const titleEl = mainPart.querySelector(".title") as HTMLElement;
	const descEl = mainPart.querySelector(".drink-desc") as HTMLElement;
	const costEl = mainPart.querySelector(".cost") as HTMLElement;
	const btnPrev = slider.querySelector(".slide-left") as HTMLButtonElement;
	const btnNext = slider.querySelector(".slide-right") as HTMLButtonElement;
	const favLoader = document.getElementById("fav-loader");

	try {
		favLoader?.classList.remove("hidden");
		let items: FavoriteItem[];
		try {
			const apiItems = await apiFavorites();
			console.log("API succeeded for slider, got items:", apiItems.length);
			// Use API data but replace image URLs with local ones
			items = apiItems.map((item, index) => ({
				...item,
				imageUrl: `./assets/coffee-slider-${(index % 3) + 1}.png`,
			}));
			console.log("Using local slider images for all items");
		} catch {
			// Fallback to local images if API fails
			console.log("API failed, using fallback images for slider");
			items = [
				{
					id: 1,
					title: "S'mores Frappuccino",
					description:
						"This new drink takes an espresso and mixes it with brown sugar and cinnamon before being topped with oat milk.",
					imageUrl: "./assets/coffee-slider-1.png",
					price: 5.5,
				},
				{
					id: 2,
					title: "Caramel Macchiato",
					description:
						"Fragrant and unique classic espresso with rich caramel-peanut syrup, with cream and whipped thick foam.",
					imageUrl: "./assets/coffee-slider-2.png",
					price: 5.0,
				},
				{
					id: 3,
					title: "Ice coffee",
					description:
						"A popular summer drink that tones and invigorates. Prepared from coffee, milk and ice.",
					imageUrl: "./assets/coffee-slider-3.png",
					price: 4.5,
				},
			];
		}
		favLoader?.remove();

		const dotsWrap = document.createElement("div");
		dotsWrap.className = "slider-dots";
		slider.insertAdjacentElement("afterend", dotsWrap);
		const dots = items.map((_, idx) => {
			const d = document.createElement("button");
			d.type = "button";
			d.className = "slider-dot";
			d.setAttribute("aria-label", `Go to slide ${idx + 1}`);
			d.addEventListener("click", () => go(idx));
			dotsWrap.appendChild(d);
			return d;
		});

		let i = 0,
			start = 0,
			paused = false,
			holding = false;
		const DUR = 6000;

		function render(idx: number): void {
			const it = items[idx];
			if (!it) return;
			mainPart.style.opacity = "0";
			setTimeout(() => {
				imgEl.src = it.imageUrl;
				imgEl.alt = it.title;
				// Add error handling for broken images
				imgEl.onerror = () => {
					imgEl.src = "./assets/coffee-slider-1.png"; // Fallback image
					imgEl.onerror = null; // Prevent infinite loop
				};
				titleEl.textContent = it.title;
				descEl.textContent = it.description;
				costEl.textContent = `$${it.price.toFixed(2)}`;
				dots.forEach((d, k) => d.classList.toggle("is-active", k === idx));
				requestAnimationFrame(() => (mainPart.style.opacity = "1"));
			}, 120);
		}
		function go(n: number): void {
			i = (n + items.length) % items.length;
			render(i);
			start = performance.now();
		}
		const next = (): void => go(i + 1);
		const prev = (): void => go(i - 1);

		function loop(t: number): void {
			if (!paused && t - start >= DUR) next();
			requestAnimationFrame(loop);
		}

		btnPrev.addEventListener("click", prev);
		btnNext.addEventListener("click", next);
		slider.addEventListener("mouseenter", () => {
			if (!holding) paused = true;
		});
		slider.addEventListener("mouseleave", () => {
			if (!holding) paused = false;
		});

		go(0);
		requestAnimationFrame((ts) => {
			start = ts;
			requestAnimationFrame(loop);
		});
	} catch {
		favLoader?.remove();
		const n = document.createElement("div");
		n.className = "notice";
		n.textContent = "Something went wrong. Please, refresh the page";
		slider.replaceWith(n);
	}
}

document.addEventListener("DOMContentLoaded", () => {
	void initHome();
});
