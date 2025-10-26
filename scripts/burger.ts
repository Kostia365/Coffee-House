const btn = document.getElementById("burgerBtn") as HTMLButtonElement | null;
const nav = document.getElementById("mobileNav") as HTMLElement | null;

function toggle(open: boolean): void {
	if (!btn || !nav) return;
	btn.setAttribute("aria-expanded", String(open));
	nav.hidden = !open;
	document.body.style.overflow = open ? "hidden" : "";
}

btn?.addEventListener("click", () => {
	const open = btn.getAttribute("aria-expanded") !== "true";
	toggle(open);
});

nav?.addEventListener("click", (e) => {
	const t = e.target as HTMLElement;
	if (t.tagName === "A" || t.closest("a")) toggle(false);
});

matchMedia("(min-width: 768px)").addEventListener("change", (e) => {
	if (e.matches) toggle(false);
});
