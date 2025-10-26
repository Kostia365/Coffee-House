import { apiRegister, saveAuth, type RegisterPayload } from "./api";

// Get modal and form elements
const modal = document.getElementById("register-modal") as HTMLElement | null;
const form = document.getElementById("signup-form") as HTMLFormElement | null;

// Input elements
const loginInput = document.getElementById(
	"r-login"
) as HTMLInputElement | null;
const passwordInput = document.getElementById(
	"r-password"
) as HTMLInputElement | null;
const confirmInput = document.getElementById(
	"r-confirm"
) as HTMLInputElement | null;
const citySelect = document.getElementById(
	"r-city"
) as HTMLSelectElement | null;
const streetSelect = document.getElementById(
	"r-street"
) as HTMLSelectElement | null;
const houseInput = document.getElementById(
	"r-house"
) as HTMLInputElement | null;

// Error elements
const loginError = document.getElementById(
	"r-login-error"
) as HTMLElement | null;
const passwordError = document.getElementById(
	"r-password-error"
) as HTMLElement | null;
const confirmError = document.getElementById(
	"r-confirm-error"
) as HTMLElement | null;
const cityError = document.getElementById("r-city-error") as HTMLElement | null;
const streetError = document.getElementById(
	"r-street-error"
) as HTMLElement | null;
const houseError = document.getElementById(
	"r-house-error"
) as HTMLElement | null;
const payError = document.getElementById("r-pay-error") as HTMLElement | null;
const serverError = document.getElementById(
	"r-server-error"
) as HTMLElement | null;

// Submit button
const submitBtn = document.getElementById(
	"signup-btn"
) as HTMLButtonElement | null;

// Validation regex
const reLogin = /^[A-Za-z][A-Za-z0-9]{2,}$/;
const rePass = /^(?=.*[!@#$%^&*()_+\-={}[\]:;"'<>,.?/]).{6,}$/;

// Validation state
interface ValidationState {
	login: boolean;
	password: boolean;
	confirm: boolean;
	city: boolean;
	street: boolean;
	house: boolean;
	payment: boolean;
}

const validationState: ValidationState = {
	login: false,
	password: false,
	confirm: false,
	city: false,
	street: false,
	house: false,
	payment: false,
};

// City and street data
const cities = [
	{ value: "", label: "Select a city" },
	{ value: "new-york", label: "New York" },
	{ value: "los-angeles", label: "Los Angeles" },
	{ value: "chicago", label: "Chicago" },
];

const streetsByCity: Record<string, Array<{ value: string; label: string }>> = {
	"new-york": [
		{ value: "", label: "Select a street" },
		{ value: "broadway", label: "Broadway" },
		{ value: "5th-ave", label: "5th Avenue" },
		{ value: "wall-st", label: "Wall Street" },
		{ value: "park-ave", label: "Park Avenue" },
		{ value: "madison-ave", label: "Madison Avenue" },
		{ value: "lexington-ave", label: "Lexington Avenue" },
		{ value: "7th-ave", label: "7th Avenue" },
		{ value: "8th-ave", label: "8th Avenue" },
		{ value: "houston-st", label: "Houston Street" },
		{ value: "spring-st", label: "Spring Street" },
	],
	"los-angeles": [
		{ value: "", label: "Select a street" },
		{ value: "sunset-blvd", label: "Sunset Boulevard" },
		{ value: "hollywood-blvd", label: "Hollywood Boulevard" },
		{ value: "rodeo-dr", label: "Rodeo Drive" },
		{ value: "wilshire-blvd", label: "Wilshire Boulevard" },
		{ value: "santa-monica-blvd", label: "Santa Monica Boulevard" },
		{ value: "melrose-ave", label: "Melrose Avenue" },
		{ value: "ventura-blvd", label: "Ventura Boulevard" },
		{ value: "la-brea-ave", label: "La Brea Avenue" },
		{ value: "fairfax-ave", label: "Fairfax Avenue" },
		{ value: "vine-st", label: "Vine Street" },
	],
	chicago: [
		{ value: "", label: "Select a street" },
		{ value: "michigan-ave", label: "Michigan Avenue" },
		{ value: "state-st", label: "State Street" },
		{ value: "lakeshore-dr", label: "Lakeshore Drive" },
		{ value: "clark-st", label: "Clark Street" },
		{ value: "wacker-dr", label: "Wacker Drive" },
		{ value: "rush-st", label: "Rush Street" },
		{ value: "dearborn-st", label: "Dearborn Street" },
		{ value: "lasalle-st", label: "LaSalle Street" },
		{ value: "milwaukee-ave", label: "Milwaukee Avenue" },
		{ value: "ashland-ave", label: "Ashland Avenue" },
	],
};

// Initialize selects
function initializeSelects(): void {
	if (!citySelect || !streetSelect) return;

	citySelect.innerHTML = cities
		.map((city) => `<option value="${city.value}">${city.label}</option>`)
		.join("");

	streetSelect.innerHTML = '<option value="">Select a city first</option>';
	streetSelect.disabled = true;
}

// Update streets when city changes
function updateStreets(): void {
	if (!citySelect || !streetSelect) return;

	const selectedCity = citySelect.value;
	if (!selectedCity) {
		streetSelect.innerHTML = '<option value="">Select a city first</option>';
		streetSelect.disabled = true;
		validationState.street = false;
		if (streetError) streetError.textContent = "";
		return;
	}

	const streets = streetsByCity[selectedCity] || [];
	streetSelect.innerHTML = streets
		.map((street) => `<option value="${street.value}">${street.label}</option>`)
		.join("");
	streetSelect.disabled = false;
	streetSelect.value = "";
	validationState.street = false;
	updateSubmitButton();
}

// Validation functions
function validateLogin(): boolean {
	if (!loginInput || !loginError) return false;
	const value = loginInput.value.trim();
	const isValid = reLogin.test(value);

	if (value.length === 0) {
		loginError.textContent = "";
	} else if (!isValid) {
		loginError.textContent =
			"Min 3 chars, start with letter, only letters/numbers";
	} else {
		loginError.textContent = "";
	}

	validationState.login = isValid;
	updateSubmitButton();
	return isValid;
}

function validatePassword(): boolean {
	if (!passwordInput || !passwordError) return false;
	const value = passwordInput.value;
	const isValid = rePass.test(value);

	if (value.length === 0) {
		passwordError.textContent = "";
	} else if (!isValid) {
		passwordError.textContent = "Min 6 chars, must include special character";
	} else {
		passwordError.textContent = "";
	}

	validationState.password = isValid;

	if (confirmInput && confirmInput.value) {
		validateConfirm();
	}

	updateSubmitButton();
	return isValid;
}

function validateConfirm(): boolean {
	if (!confirmInput || !confirmError || !passwordInput) return false;
	const value = confirmInput.value;
	const isValid = value.length > 0 && value === passwordInput.value;

	if (value.length === 0) {
		confirmError.textContent = "";
	} else if (!isValid) {
		confirmError.textContent = "Passwords do not match";
	} else {
		confirmError.textContent = "";
	}

	validationState.confirm = isValid;
	updateSubmitButton();
	return isValid;
}

function validateCity(): boolean {
	if (!citySelect || !cityError) return false;
	const isValid = citySelect.value.length > 0;

	cityError.textContent = isValid ? "" : "";
	validationState.city = isValid;
	updateSubmitButton();
	return isValid;
}

function validateStreet(): boolean {
	if (!streetSelect || !streetError) return false;
	const isValid = streetSelect.value.length > 0;

	streetError.textContent = isValid ? "" : "";
	validationState.street = isValid;
	updateSubmitButton();
	return isValid;
}

function validateHouse(): boolean {
	if (!houseInput || !houseError) return false;
	const value = parseInt(houseInput.value);
	const isValid = !isNaN(value) && value >= 1;

	if (houseInput.value.length === 0) {
		houseError.textContent = "";
	} else if (!isValid) {
		houseError.textContent = "Must be at least 1";
	} else {
		houseError.textContent = "";
	}

	validationState.house = isValid;
	updateSubmitButton();
	return isValid;
}

function validatePayment(): boolean {
	if (!payError) return false;
	const selectedPayment = document.querySelector<HTMLInputElement>(
		'input[name="r-pay"]:checked'
	);
	const isValid = selectedPayment !== null;

	payError.textContent = "";
	validationState.payment = isValid;
	updateSubmitButton();
	return isValid;
}

function updateSubmitButton(): void {
	if (!submitBtn) return;
	const allValid = Object.values(validationState).every((v) => v);
	submitBtn.disabled = !allValid;
}

// Setup event listeners
function setupEventListeners(): void {
	loginInput?.addEventListener("blur", validateLogin);
	loginInput?.addEventListener("input", () => {
		if (loginError?.textContent) validateLogin();
	});

	passwordInput?.addEventListener("blur", validatePassword);
	passwordInput?.addEventListener("input", () => {
		if (passwordError?.textContent) validatePassword();
	});

	confirmInput?.addEventListener("blur", validateConfirm);
	confirmInput?.addEventListener("input", () => {
		if (confirmError?.textContent) validateConfirm();
	});

	citySelect?.addEventListener("change", () => {
		updateStreets();
		validateCity();
	});

	streetSelect?.addEventListener("change", validateStreet);

	houseInput?.addEventListener("blur", validateHouse);
	houseInput?.addEventListener("input", () => {
		if (houseError?.textContent) validateHouse();
	});

	document.querySelectorAll('input[name="r-pay"]').forEach((radio) => {
		radio.addEventListener("change", validatePayment);
	});

	form?.addEventListener("submit", async (e) => {
		e.preventDefault();
		await handleSubmit();
	});

	modal?.querySelectorAll("[data-close]").forEach((btn) => {
		btn.addEventListener("click", closeRegisterModal);
	});

	modal
		?.querySelector(".login-modal_backdrop")
		?.addEventListener("click", closeRegisterModal);
}

async function handleSubmit(): Promise<void> {
	if (
		!loginInput ||
		!passwordInput ||
		!confirmInput ||
		!citySelect ||
		!streetSelect ||
		!houseInput
	) {
		return;
	}

	const isValid =
		validateLogin() &&
		validatePassword() &&
		validateConfirm() &&
		validateCity() &&
		validateStreet() &&
		validateHouse() &&
		validatePayment();

	if (!isValid) {
		return;
	}

	const selectedPayment = document.querySelector<HTMLInputElement>(
		'input[name="r-pay"]:checked'
	);
	if (!selectedPayment) return;

	// API expects these specific field names
	const payload = {
		login: loginInput.value.trim(),
		password: passwordInput.value,
		confirmPassword: confirmInput.value, // API requires this
		city: citySelect.value,
		street: streetSelect.value,
		houseNumber: parseInt(houseInput.value), // API expects houseNumber, not house
		paymentMethod: selectedPayment.value as "cash" | "card", // API expects paymentMethod, not payment
	};

	try {
		if (serverError) serverError.textContent = "";
		if (submitBtn) {
			submitBtn.disabled = true;
			submitBtn.textContent = "Registering...";
		}

		console.log("Registration payload:", payload);

		const response = await apiRegister(payload);

		console.log("Registration successful:", response);
		saveAuth(response);
		closeRegisterModal();

		// Reload page to update UI
		window.location.reload();
	} catch (error) {
		console.error("Registration failed:", error);
		if (serverError) {
			const message =
				error instanceof Error ? error.message : "Registration failed";
			serverError.textContent = message;
		}
	} finally {
		if (submitBtn) {
			submitBtn.disabled = false;
			submitBtn.textContent = "Sign Up";
		}
		updateSubmitButton();
	}
}

export function openRegisterModal(): void {
	if (!modal) return;

	modal.classList.add("is-open");
	modal.setAttribute("aria-hidden", "false");
	document.body.style.overflow = "hidden";

	// Reset form
	if (form) form.reset();
	Object.keys(validationState).forEach((key) => {
		validationState[key as keyof ValidationState] = false;
	});

	// Clear all error messages
	[
		loginError,
		passwordError,
		confirmError,
		cityError,
		streetError,
		houseError,
		payError,
		serverError,
	].forEach((el) => {
		if (el) el.textContent = "";
	});

	// Reset street select
	if (streetSelect) {
		streetSelect.innerHTML = '<option value="">Select a city first</option>';
		streetSelect.disabled = true;
	}

	updateSubmitButton();
}

export function closeRegisterModal(): void {
	if (!modal) return;

	modal.classList.remove("is-open");
	modal.setAttribute("aria-hidden", "true");
	document.body.style.overflow = "";
}

export function mountRegisterModalGlobalHandlers(): void {
	initializeSelects();
	setupEventListeners();

	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape" && modal?.classList.contains("is-open")) {
			closeRegisterModal();
		}
	});
}

// Initialize on DOM load
document.addEventListener("DOMContentLoaded", () => {
	mountRegisterModalGlobalHandlers();
});
