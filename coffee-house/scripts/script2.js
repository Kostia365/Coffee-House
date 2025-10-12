// ===== Вторая страница (menu): весь контент создаётся из JS =====
document.addEventListener("DOMContentLoaded", () => {
	// инициализируем бургер/шторку как на первой
	initBurgerSheetOnlyTo1400();

	// рендерим контент меню
	renderMenuContent();
});

/* =========================
   Контент страницы
   ========================= */
function renderMenuContent() {
	// ищем <main id="page-root">, если нет — создаём перед footer
	let root = document.getElementById("page-root");
	if (!root) {
		root = document.createElement("main");
		root.id = "page-root";
		const footer = document.querySelector("footer");
		document.body.insertBefore(root, footer || null);
	}
	root.innerHTML = "";

	// секция
	const wrap = document.createElement("section");
	wrap.className = "menu-wrap";
	root.appendChild(wrap);

	// шапка
	wrap.insertAdjacentHTML(
		"beforeend",
		`
    <div class="menu-head">
      <h1 class="menu-title">Menu</h1>
      <p class="menu-sub text">
        Choose a category, open a drink or dessert and customize it with size & additives.
      </p>
      <div class="menu-tabs" id="menu-tabs">
        <button class="menu-chip is-active" data-filter="coffee">Coffee</button>
        <button class="menu-chip" data-filter="tea">Tea</button>
        <button class="menu-chip" data-filter="dessert">Dessert</button>
      </div>
    </div>
  `
	);

	// сетка + Load more
	wrap.insertAdjacentHTML(
		"beforeend",
		`
    <div class="menu-grid" id="menu-grid"></div>
    <div class="menu-more">
      <button class="menu-more_btn" id="menu-more-btn">Load more</button>
    </div>
  `
	);

	// модалка в конец body
	ensureMenuModal();

	// данные
	const DATA = getMenuData();

	const tabs = wrap.querySelector("#menu-tabs");
	const grid = wrap.querySelector("#menu-grid");
	const moreBtn = wrap.querySelector("#menu-more-btn");

	let current = "coffee";
	let cursor = 0;
	const PAGE = 8;

	const fmt = (n) => `$${n.toFixed(2)}`;

	const card = (it, idx) => `
    <article class="menu-card" data-idx="${idx}">
      <img class="menu-card_img" src="${it.img}" alt="${it.title}">
      <div class="menu-card_body">
        <h3 class="menu-card_title">${it.title}</h3>
        <p class="menu-card_desc">${it.desc}</p>
        <div class="menu-card_row">
          <span class="menu-card_price">${fmt(it.price)}</span>
          <button class="menu-card_btn" data-id="${it.id}">Choose</button>
        </div>
      </div>
    </article>
  `;

	function renderBatch(reset = false) {
		const arr = DATA[current];
		if (reset) {
			grid.innerHTML = "";
			cursor = 0;
		}
		const slice = arr.slice(cursor, cursor + PAGE);
		grid.insertAdjacentHTML(
			"beforeend",
			slice.map((it, k) => card(it, cursor + k)).join("")
		);
		cursor += slice.length;
		moreBtn.style.display = cursor < arr.length ? "inline-flex" : "none";
	}

	function setActive(name) {
		tabs
			.querySelectorAll(".menu-chip")
			.forEach((b) =>
				b.classList.toggle("is-active", b.dataset.filter === name)
			);
	}

	// табы
	tabs.addEventListener("click", (e) => {
		const btn = e.target.closest(".menu-chip");
		if (!btn) return;
		const name = btn.dataset.filter;
		if (name === current) return;
		current = name;
		setActive(current);
		renderBatch(true);
	});

	// load more
	moreBtn.addEventListener("click", () => renderBatch(false));

	// открыть модалку по карточке
	grid.addEventListener("click", (e) => {
		const btn = e.target.closest(".menu-card_btn");
		const cardEl = e.target.closest(".menu-card");
		if (!cardEl) return;
		const idx = Number(cardEl.dataset.idx);
		const item = DATA[current][idx];
		if (btn && item) openMenuModal(item);
	});

	// init
	setActive(current);
	renderBatch(true);
}

/* =========================
   Модалка (size + additives)
   ========================= */
const SIZES = [
	{ key: "s", label: "S", extra: 0.0 },
	{ key: "m", label: "M", extra: 0.5 },
	{ key: "l", label: "L", extra: 1.0 },
];
const ADDS = [
	{ key: "syrup", label: "Syrup", extra: 0.5 },
	{ key: "whip", label: "Whipped cream", extra: 0.4 },
	{ key: "oat", label: "Oat milk", extra: 0.6 },
];

function ensureMenuModal() {
	if (document.getElementById("menu-modal")) return;
	document.body.insertAdjacentHTML(
		"beforeend",
		`
    <div class="menu-modal" id="menu-modal" aria-hidden="true">
      <div class="menu-modal_backdrop" data-close></div>
      <div class="menu-modal_dialog" role="dialog" aria-modal="true">
        <div class="menu-modal_body">
          <img id="modal-img" class="menu-modal_img" src="" alt="">
          <div class="menu-modal_info">
            <h3 id="modal-title" class="menu-modal_title"></h3>
            <p id="modal-desc" class="menu-modal_desc"></p>

            <div>
              <div class="menu-group_title">Size</div>
              <div id="modal-sizes" class="menu-seg"></div>
            </div>

            <div>
              <div class="menu-group_title">Additives</div>
              <div id="modal-adds" class="menu-chips"></div>
            </div>

            <div class="menu-total_row">
              <span>Total:</span>
              <strong id="modal-total">$0.00</strong>
            </div>

            <div class="menu-modal_footer">
              <div class="menu-note">
                <img src="./assets/control.svg" alt="" aria-hidden="true">
                <p>
                  The cost is not final. Download our mobile app to see the final price and place your order.
                  Earn loyalty points and enjoy your favorite coffee with up to 20% discount.
                </p>
              </div>
              <button class="menu-close_btn" data-close type="button">Close</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
	);

	const modal = document.getElementById("menu-modal");
	modal.addEventListener("click", (e) => {
		if (e.target.matches("[data-close]") || e.target === modal)
			closeMenuModal();
	});
	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape" && modal.classList.contains("is-open"))
			closeMenuModal();
	});
}

let basePrice = 0;
function openMenuModal(item) {
	const modal = document.getElementById("menu-modal");
	const img = document.getElementById("modal-img");
	const title = document.getElementById("modal-title");
	const desc = document.getElementById("modal-desc");
	const sizes = document.getElementById("modal-sizes");
	const adds = document.getElementById("modal-adds");

	img.src = item.img;
	img.alt = item.title;
	title.textContent = item.title;
	desc.textContent = item.desc;
	basePrice = item.price;

	sizes.innerHTML = SIZES.map(
		(s, i) => `
    <label>
      <input type="radio" name="size" value="${s.key}" ${
			i === 0 ? "checked" : ""
		}>
      <span>${s.label}</span>
    </label>
  `
	).join("");

	adds.innerHTML = ADDS.map(
		(a) => `
    <label>
      <input type="checkbox" name="add" value="${a.key}">
      <span>${a.label}</span>
    </label>
  `
	).join("");

	sizes.onchange = recalcModalPrice;
	adds.onchange = recalcModalPrice;

	recalcModalPrice();
	modal.classList.add("is-open");
	modal.setAttribute("aria-hidden", "false");
	document.body.style.overflow = "hidden";
}
function closeMenuModal() {
	const modal = document.getElementById("menu-modal");
	modal.classList.remove("is-open");
	modal.setAttribute("aria-hidden", "true");
	document.body.style.overflow = "";
}
function recalcModalPrice() {
	const sizes = document.getElementById("modal-sizes");
	const adds = document.getElementById("modal-adds");
	const total = document.getElementById("modal-total");

	const sizeKey = sizes.querySelector('input[name="size"]:checked')?.value;
	const sizeExtra = SIZES.find((s) => s.key === sizeKey)?.extra ?? 0;

	let addsExtra = 0;
	adds.querySelectorAll('input[name="add"]:checked').forEach((ch) => {
		const a = ADDS.find((x) => x.key === ch.value);
		if (a) addsExtra += a.extra;
	});

	const sum = basePrice + sizeExtra + addsExtra;
	total.textContent = `$${sum.toFixed(2)}`;
}

/* =========================
   Данные (как в репо), пути под твой /assets
   ========================= */
function getMenuData() {
	let id = 1;
	const coffee = [
		{
			img: "./assets/coffee-1.jpg",
			title: "Irish coffee",
			desc: "Classic blend of hot coffee, Irish whiskey and whipped cream.",
			price: 4.5,
		},
		{
			img: "./assets/coffee-2.jpg",
			title: "Kahlua coffee",
			desc: "Aromatic coffee with Kahlua liqueur and a touch of cream.",
			price: 4.5,
		},
		{
			img: "./assets/coffee-3.jpg",
			title: "Cappuccino",
			desc: "Espresso with hot milk and dense milk foam.",
			price: 4.0,
		},
		{
			img: "./assets/coffee-4.jpg",
			title: "Caramel Macchiato",
			desc: "Espresso with caramel, milk and velvety foam.",
			price: 5.0,
		},
		{
			img: "./assets/coffee-5.jpg",
			title: "Espresso",
			desc: "Strong classic shot with a rich crema.",
			price: 3.5,
		},
		{
			img: "./assets/coffee-6.jpg",
			title: "Latte",
			desc: "Soft espresso drink with lots of milk.",
			price: 4.0,
		},
		{
			img: "./assets/coffee-7.jpg",
			title: "Mocha",
			desc: "Chocolate, milk and espresso — gentle and sweet.",
			price: 4.8,
		},
		{
			img: "./assets/coffee-8.jpg",
			title: "S’mores Frappuccino",
			desc: "Espresso with brown sugar and cinnamon, finished with oat milk.",
			price: 5.5,
		},
	].map((x) => ({ id: id++, ...x }));

	const tea = [
		{
			img: "./assets/tea-1.jpg",
			title: "Black tea",
			desc: "Strong and brisk, served plain or with lemon.",
			price: 3.0,
		},
		{
			img: "./assets/tea-2.jpg",
			title: "Green tea",
			desc: "Light and grassy notes, refreshing and smooth.",
			price: 3.2,
		},
		{
			img: "./assets/tea-3.jpg",
			title: "Herbal tea",
			desc: "Caffeine-free blend of herbs and flowers.",
			price: 3.2,
		},
		{
			img: "./assets/tea-4.jpg",
			title: "Matcha latte",
			desc: "Creamy milk drink with premium matcha.",
			price: 4.2,
		},
	].map((x) => ({ id: id++, ...x }));

	const dessert = [
		{
			img: "./assets/dessert-1.jpg",
			title: "Cheesecake",
			desc: "Classic creamy cheesecake with delicate texture.",
			price: 4.5,
		},
		{
			img: "./assets/dessert-2.jpg",
			title: "Chocolate muffin",
			desc: "Rich cocoa muffin with soft center.",
			price: 3.2,
		},
		{
			img: "./assets/dessert-3.jpg",
			title: "Croissant",
			desc: "Flaky butter pastry baked fresh daily.",
			price: 2.8,
		},
		{
			img: "./assets/dessert-4.jpg",
			title: "Lemon pie",
			desc: "Tangy lemon curd in a crisp crust.",
			price: 4.0,
		},
		{
			img: "./assets/dessert-5.jpg",
			title: "Tiramisu",
			desc: "Coffee-soaked ladyfingers with mascarpone cream.",
			price: 4.8,
		},
		{
			img: "./assets/dessert-6.jpg",
			title: "Macarons set",
			desc: "Assorted almond cookies with airy ganache.",
			price: 5.2,
		},
		{
			img: "./assets/dessert-7.jpg",
			title: "Cinnamon roll",
			desc: "Soft roll with cinnamon swirl and glaze.",
			price: 3.6,
		},
		{
			img: "./assets/dessert-8.jpg",
			title: "Blueberry cake",
			desc: "Vanilla sponge with berries and cream.",
			price: 4.4,
		},
	].map((x) => ({ id: id++, ...x }));

	return { coffee, tea, dessert };
}

/* =========================
   Бургер/шторка (как на первой), триггер справа, лого слева
   ========================= */
function initBurgerSheetOnlyTo1400() {
	const mq = window.matchMedia("(max-width: 1400px)");
	const burger = document.getElementById("burger");
	const sheet = document.getElementById("mobile-menu");
	if (!burger || !sheet) return;

	function open() {
		if (!mq.matches) return;
		sheet.hidden = false;
		requestAnimationFrame(() => sheet.classList.add("is-open"));
		burger.setAttribute("aria-expanded", "true");
		document.body.style.overflow = "hidden";
	}
	function close() {
		sheet.classList.remove("is-open");
		burger.setAttribute("aria-expanded", "false");
		document.body.style.overflow = "";
		setTimeout(() => {
			sheet.hidden = true;
		}, 220);
	}

	burger.addEventListener("click", () => {
		if (!mq.matches) return;
		sheet.classList.contains("is-open") ? close() : open();
	});

	sheet.addEventListener("click", (e) => {
		if (e.target.matches("[data-close]") || e.target.closest("a")) close();
	});

	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape" && sheet.classList.contains("is-open")) close();
	});

	const onChange = () => {
		if (!mq.matches) close();
	};
	mq.addEventListener
		? mq.addEventListener("change", onChange)
		: window.addEventListener("resize", onChange);
}
