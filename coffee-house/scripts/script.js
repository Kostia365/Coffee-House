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

	const btnPrev = slider.querySelector(".slide-left");
	const btnNext = slider.querySelector(".slide-right");
	const mainPart = slider.querySelector(".main-part");
	if (!btnPrev || !btnNext || !mainPart) return;

	const imgEl = mainPart.querySelector("img");
	const titleEl = mainPart.querySelector(".title");
	const descEl = mainPart.querySelector(".drink-desc");
	const costEl = mainPart.querySelector(".cost");
	if (!imgEl || !titleEl || !descEl || !costEl) return;

	(function injectStyles() {
		const css = `
      .slider-dots {
        display: flex;
        gap: 12px;
        justify-content: center;
        align-items: center;
        margin-top: 16px;
      }
      .slider-dot {
        width: 40px;
        height: 4px;
        border-radius: 999px;
        background: #c1b6ad;
        cursor: pointer;
        position: relative;
        overflow: hidden;
        border: none;
        outline: none;
      }
      .slider-dot.is-active { background: #403f3d; }
    `;
		const style = document.createElement("style");
		style.textContent = css;
		document.head.appendChild(style);
	})();

	mainPart.style.transition = "opacity 320ms ease";
	mainPart.style.opacity = "0";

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
	let elapsed = 0;
	let paused = false;
	let holding = false;
	const DURATION = 6000;

	function render(idx) {
		const it = items[idx];
		mainPart.style.opacity = "0";
		setTimeout(() => {
			imgEl.src = it.img;
			imgEl.alt = it.title;
			titleEl.textContent = it.title;
			descEl.textContent = it.desc;
			costEl.textContent = `$${it.price.toFixed(2)}`;
			dots.forEach((d, k) => d.classList.toggle("is-active", k === idx));
			requestAnimationFrame(() => (mainPart.style.opacity = "1"));
		}, 160);
	}

	function go(n) {
		i = (n + items.length) % items.length;
		render(i);
		elapsed = 0;
		start = performance.now();
	}

	const next = () => go(i + 1);
	const prev = () => go(i - 1);

	function loop(t) {
		if (!paused) {
			elapsed = t - start;
			if (elapsed >= DURATION) {
				next();
				return requestAnimationFrame(loop);
			}
		} else {
			start = t - elapsed;
		}
		requestAnimationFrame(loop);
	}

	btnPrev.addEventListener("click", prev);
	btnNext.addEventListener("click", next);

	document.addEventListener("keydown", (e) => {
		if (e.key === "ArrowLeft") prev();
		if (e.key === "ArrowRight") next();
	});

	slider.addEventListener("mouseenter", () => {
		if (!holding) paused = true;
	});
	slider.addEventListener("mouseleave", () => {
		if (!holding) paused = false;
	});

	let sx = 0,
		sy = 0;
	let dragging = false;
	let swiped = false;

	function down(e) {
		dragging = true;
		holding = true;
		paused = true;
		swiped = false;
		const p = e.touches ? e.touches[0] : e;
		sx = p.clientX || 0;
		sy = p.clientY || 0;
	}
	function move(e) {
		if (!dragging) return;
		const p = e.touches ? e.touches[0] : e;
		const dx = (p.clientX || 0) - sx;
		const dy = (p.clientY || 0) - sy;
		if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
			swiped = true;
			if (e.cancelable && Math.abs(dx) > Math.abs(dy)) e.preventDefault();
		}
	}
	function up(e) {
		if (!dragging) return;
		dragging = false;
		holding = false;
		paused = false;
		const p = e.changedTouches ? e.changedTouches[0] : e;
		const dx = (p.clientX || 0) - sx;
		const dy = (p.clientY || 0) - sy;
		if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy))
			(dx < 0 ? next : prev)();
		swiped = false;
	}

	slider.addEventListener("pointerdown", down);
	slider.addEventListener("pointermove", move);
	slider.addEventListener("pointerup", up);
	slider.addEventListener("pointercancel", up);

	slider.addEventListener("touchstart", down, { passive: true });
	slider.addEventListener("touchmove", move, { passive: false });
	slider.addEventListener("touchend", up, { passive: true });

	slider.addEventListener(
		"click",
		(e) => {
			if (swiped) {
				e.preventDefault();
				e.stopPropagation();
				swiped = false;
			}
		},
		true
	);

	go(0);
	requestAnimationFrame((ts) => {
		start = ts;
		setTimeout(() => (mainPart.style.opacity = "1"), 60);
		requestAnimationFrame(loop);
	});
});

(function () {
	const mq = window.matchMedia("(max-width: 1400px)");
	const burger = document.getElementById("burger");
	const menu = document.getElementById("mobile-menu");
	if (!burger || !menu) return;

	function openMenu() {
		if (!mq.matches) return; 
		menu.hidden = false;
		requestAnimationFrame(() => menu.classList.add("is-open"));
		burger.setAttribute("aria-expanded", "true");
		document.body.style.overflow = "hidden";
	}
	function closeMenu() {
		menu.classList.remove("is-open");
		burger.setAttribute("aria-expanded", "false");
		document.body.style.overflow = "";
		setTimeout(() => {
			menu.hidden = true;
		}, 280);
	}

	burger.addEventListener("click", () => {
		if (!mq.matches) return; 
		menu.classList.contains("is-open") ? closeMenu() : openMenu();
	});

	// закрытие по клику на любую ссылку или элемент с data-close
	menu.addEventListener("click", (e) => {
		if (e.target.matches("[data-close]") || e.target.closest("a")) closeMenu();
	});

	// ESC
	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape" && menu.classList.contains("is-open")) closeMenu();
	});

	// автозакрытие при расширении окна > 1400px
	const onChange = () => {
		if (!mq.matches) closeMenu();
	};
	mq.addEventListener
		? mq.addEventListener("change", onChange)
		: window.addEventListener("resize", onChange);
})();
