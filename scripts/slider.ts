document.addEventListener("DOMContentLoaded", () => {
	const items = [
		{
			img: "./assets/coffee-slider-1.png",
			title: "S’mores Frappuccino",
			desc: "This new drink takes an espresso and mixes it with brown sugar and cinnamon before being topped with oat milk.",
			price: 5.5,
		},
		{
			img: "./assets/coffee-slider-2.png",
			title: "Caramel Macchiato",
			desc: "Fragrant and unique classic espresso with rich caramel-peanut syrup, with cream and whipped thick foam.",
			price: 5.0,
		},
		{
			img: "./assets/coffee-slider-3.png",
			title: "Ice coffee",
			desc: "A popular summer drink that tones and invigorates. Prepared from coffee, milk and ice.",
			price: 4.5,
		},
	];

	const slider = document.getElementById("slider");
	if (!slider) return;

	const btnPrev = slider.querySelector<HTMLButtonElement>(".slide-left");
	const btnNext = slider.querySelector<HTMLButtonElement>(".slide-right");
	const mainPart = slider.querySelector<HTMLElement>(".main-part");
	if (!btnPrev || !btnNext || !mainPart) return;

	const imgEl = mainPart.querySelector<HTMLImageElement>("img");
	const titleEl = mainPart.querySelector<HTMLElement>(".title");
	const descEl = mainPart.querySelector<HTMLElement>(".drink-desc");
	const costEl = mainPart.querySelector<HTMLElement>(".cost");
	if (!imgEl || !titleEl || !descEl || !costEl) return;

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

	let i = 0;
	let start = 0;
	let paused = false;
	let holding = false;
	const DURATION = 6000;

	function render(idx: number): void {
		const it = items[idx];
		if (!it) return;
		mainPart!.style.opacity = "0";
		window.setTimeout(() => {
			imgEl!.src = it.img;
			imgEl!.alt = it.title;
			titleEl!.textContent = it.title;
			descEl!.textContent = it.desc;
			costEl!.textContent = `$${it.price.toFixed(2)}`;
			dots.forEach((d, k) => d.classList.toggle("is-active", k === idx));
			requestAnimationFrame(() => (mainPart!.style.opacity = "1"));
		}, 160);
	}
	function go(n: number): void {
		i = (n + items.length) % items.length;
		render(i);
		start = performance.now();
	}
	const next = (): void => go(i + 1);
	const prev = (): void => go(i - 1);

	function loop(t: number): void {
		if (!paused && t - start >= DURATION) next();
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

	let sx = 0,
		sy = 0,
		dragging = false,
		swiped = false;
	function down(e: PointerEvent | TouchEvent): void {
		dragging = true;
		holding = true;
		paused = true;
		swiped = false;
		const p = (e as TouchEvent).touches
			? (e as TouchEvent).touches[0]
			: (e as PointerEvent);
		sx = p?.clientX || 0;
		sy = p?.clientY || 0;
	}
	function move(e: PointerEvent | TouchEvent): void {
		if (!dragging) return;
		const p = (e as TouchEvent).touches
			? (e as TouchEvent).touches[0]
			: (e as PointerEvent);
		const dx = (p?.clientX || 0) - sx,
			dy = (p?.clientY || 0) - sy;
		if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
			swiped = true;
			if ((e as TouchEvent).cancelable && Math.abs(dx) > Math.abs(dy))
				e.preventDefault();
		}
	}
	function up(e: PointerEvent | TouchEvent): void {
		if (!dragging) return;
		dragging = false;
		holding = false;
		paused = false;
		const p = (e as TouchEvent).changedTouches
			? (e as TouchEvent).changedTouches[0]
			: (e as PointerEvent);
		const dx = (p?.clientX || 0) - sx,
			dy = (p?.clientY || 0) - sy;
		if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy))
			(dx < 0 ? next : prev)();
		swiped = false;
	}

	slider.addEventListener("pointerdown", down);
	slider.addEventListener("pointermove", move);
	slider.addEventListener("pointerup", up);
	slider.addEventListener("pointercancel", up);

	go(0);
	requestAnimationFrame((ts) => {
		start = ts;
		requestAnimationFrame(loop);
	});
});
