import { apiRegister, saveAuth, type RegisterPayload } from "./api";

// Get modal and form elements
const modal = document.getElementById(
	"register-modal"
) as HTMLDialogElement | null;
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
	{ value: "houston", label: "Houston" },
	{ value: "phoenix", label: "Phoenix" },
];

const streetsByCity: Record<string, Array<{ value: string; label: string }>> = {
	"new-york": [
		{ value: "", label: "Select a street" },
		{ value: "broadway", label: "Broadway" },
		{ value: "5th-ave", label: "5th Avenue" },
		{ value: "wall-st", label: "Wall Street" },
	],
	"los-angeles": [
		{ value: "", label: "Select a street" },
		{ value: "sunset-blvd", label: "Sunset Boulevard" },
		{ value: "hollywood-blvd", label: "Hollywood Boulevard" },
		{ value: "rodeo-dr", label: "Rodeo Drive" },
	],
	chicago: [
		{ value: "", label: "Select a street" },
		{ value: "michigan-ave", label: "Michigan Avenue" },
		{ value: "state-st", label: "State Street" },
		{ value: "lakeshore-dr", label: "Lakeshore Drive" },
	],
	houston: [
		{ value: "", label: "Select a street" },
		{ value: "westheimer-rd", label: "Westheimer Road" },
		{ value: "main-st", label: "Main Street" },
		{ value: "memorial-dr", label: "Memorial Drive" },
	],
	phoenix: [
		{ value: "", label: "Select a street" },
		{ value: "camelback-rd", label: "Camelback Road" },
		{ value: "central-ave", label: "Central Avenue" },
		{ value: "mcdowell-rd", label: "McDowell Road" },
	],
};

// Initialize selects
function initializeSelects(): void {
	if (!citySelect || !streetSelect) return;

	// Populate cities
	citySelect.innerHTML = cities
		.map((city) => `<option value="${city.value}">${city.label}</option>`)
		.join("");

	// Populate streets (initially empty)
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
}

// Validation functions
function validateLogin(): boolean {
	if (!loginInput || !loginError) return false;
	const value = loginInput.value.trim();
	const isValid = reLogin.test(value);

	if (isValid) {
		loginError.textContent = "";
	} else if (value.length === 0) {
		loginError.textContent = "Login is required";
	} else if (!/^[A-Za-z]/.test(value)) {
		loginError.textContent = "Login must start with a letter";
	} else if (value.length < 3) {
		loginError.textContent = "Login must be at least 3 characters";
	} else {
		loginError.textContent = "Only letters and numbers allowed";
	}

	validationState.login = isValid;
	return isValid;
}

function validatePassword(): boolean {
	if (!passwordInput || !passwordError) return false;
	const value = passwordInput.value;
	const isValid = rePass.test(value);

	if (isValid) {
		passwordError.textContent = "";
	} else if (value.length === 0) {
		passwordError.textContent = "Password is required";
	} else if (value.length < 6) {
		passwordError.textContent = "Password must be at least 6 characters";
	} else {
		passwordError.textContent =
			"Password must contain at least one special character";
	}

	validationState.password = isValid;

	// Revalidate confirm if it has a value
	if (confirmInput && confirmInput.value) {
		validateConfirm();
	}

	return isValid;
}

function validateConfirm(): boolean {
	if (!confirmInput || !confirmError || !passwordInput) return false;
	const value = confirmInput.value;
	const isValid = value.length > 0 && value === passwordInput.value;

	if (isValid) {
		confirmError.textContent = "";
	} else if (value.length === 0) {
		confirmError.textContent = "Please confirm your password";
	} else {
		confirmError.textContent = "Passwords do not match";
	}

	validationState.confirm = isValid;
	return isValid;
}

function validateCity(): boolean {
	if (!citySelect || !cityError) return false;
	const isValid = citySelect.value.length > 0;

	cityError.textContent = isValid ? "" : "Please select a city";
	validationState.city = isValid;
	return isValid;
}

function validateStreet(): boolean {
	if (!streetSelect || !streetError) return false;
	const isValid = streetSelect.value.length > 0;

	streetError.textContent = isValid ? "" : "Please select a street";
	validationState.street = isValid;
	return isValid;
}

function validateHouse(): boolean {
	if (!houseInput || !houseError) return false;
	const value = parseInt(houseInput.value);
	const isValid = !isNaN(value) && value >= 1;

	if (isValid) {
		houseError.textContent = "";
	} else if (houseInput.value.length === 0) {
		houseError.textContent = "House number is required";
	} else {
		houseError.textContent = "House number must be at least 1";
	}

	validationState.house = isValid;
	return isValid;
}

function validatePayment(): boolean {
	if (!payError) return false;
	const selectedPayment = document.querySelector<HTMLInputElement>(
		'input[name="r-pay"]:checked'
	);
	const isValid = selectedPayment !== null;

	payError.textContent = isValid ? "" : "Please select a payment method";
	validationState.payment = isValid;
	return isValid;
}

function updateSubmitButton(): void {
	if (!submitBtn) return;
	const allValid = Object.values(validationState).every((v) => v);
	submitBtn.disabled = !allValid;
}

// Setup event listeners
function setupEventListeners(): void {
	// Login validation
	loginInput?.addEventListener("blur", () => {
		validateLogin();
		updateSubmitButton();
	});
	loginInput?.addEventListener("input", () => {
		if (loginError?.textContent) {
			validateLogin();
			updateSubmitButton();
		}
	});

	// Password validation
	passwordInput?.addEventListener("blur", () => {
		validatePassword();
		updateSubmitButton();
	});
	passwordInput?.addEventListener("input", () => {
		if (passwordError?.textContent) {
			validatePassword();
			updateSubmitButton();
		}
	});

	// Confirm password validation
	confirmInput?.addEventListener("blur", () => {
		validateConfirm();
		updateSubmitButton();
	});
	confirmInput?.addEventListener("input", () => {
		if (confirmError?.textContent) {
			validateConfirm();
			updateSubmitButton();
		}
	});

	// City validation
	citySelect?.addEventListener("change", () => {
		updateStreets();
		validateCity();
		updateSubmitButton();
	});

	// Street validation
	streetSelect?.addEventListener("change", () => {
		validateStreet();
		updateSubmitButton();
	});

	// House validation
	houseInput?.addEventListener("blur", () => {
		validateHouse();
		updateSubmitButton();
	});
	houseInput?.addEventListener("input", () => {
		if (houseError?.textContent) {
			validateHouse();
			updateSubmitButton();
		}
	});

	// Payment validation
	document.querySelectorAll('input[name="r-pay"]').forEach((radio) => {
		radio.addEventListener("change", () => {
			validatePayment();
			updateSubmitButton();
		});
	});

	// Form submission
	form?.addEventListener("submit", async (e) => {
		e.preventDefault();
		await handleSubmit();
	});

	// Close modal handlers
	modal?.querySelectorAll("[data-close]").forEach((btn) => {
		btn.addEventListener("click", () => closeRegisterModal());
	});

	modal?.addEventListener("click", (e) => {
		if (e.target === modal) {
			closeRegisterModal();
		}
	});
}

async function handleSubmit(): Promise<void> {
	if (
		!loginInput ||
		!passwordInput ||
		!citySelect ||
		!streetSelect ||
		!houseInput
	) {
		return;
	}

	// Validate all fields
	const isValid =
		validateLogin() &&
		validatePassword() &&
		validateConfirm() &&
		validateCity() &&
		validateStreet() &&
		validateHouse() &&
		validatePayment();

	if (!isValid) {
		updateSubmitButton();
		return;
	}

	const selectedPayment = document.querySelector<HTMLInputElement>(
		'input[name="r-pay"]:checked'
	);
	if (!selectedPayment) return;

	const payload: RegisterPayload = {
		login: loginInput.value.trim(),
		password: passwordInput.value,
		city: citySelect.value,
		street: streetSelect.value,
		house: parseInt(houseInput.value),
		payment: selectedPayment.value as "cash" | "card",
	};

	try {
		if (serverError) serverError.textContent = "";
		if (submitBtn) submitBtn.disabled = true;

		const response = await apiRegister(payload);

		// Save auth token
		saveAuth(response);

		// Close modal and redirect or update UI
		closeRegisterModal();

		// Optionally redirect to drinks page or show success message
		window.location.href = "./drinks.html";
	} catch (error) {
		if (serverError) {
			const message =
				error instanceof Error ? error.message : "Registration failed";
			serverError.textContent = message.includes("404")
				? "Registration service temporarily unavailable"
				: message;
		}
	} finally {
		if (submitBtn) submitBtn.disabled = false;
		updateSubmitButton();
	}
}

// Modal control functions
export function openRegisterModal(): void {
	if (!modal) return;

	modal.classList.add("is-open");
	modal.setAttribute("aria-hidden", "false");
	document.body.style.overflow = "hidden";

	// Reset form
	form?.reset();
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
}

// Initialize on DOM load
document.addEventListener("DOMContentLoaded", () => {
	mountRegisterModalGlobalHandlers();
});
