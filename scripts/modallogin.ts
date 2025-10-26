import { apiLogin, saveAuth } from "./api";

const modal = document.getElementById("login-modal") as HTMLElement | null;
const form = document.getElementById("signin-form") as HTMLFormElement | null;
const loginInput = document.getElementById("login") as HTMLInputElement | null;
const passwordInput = document.getElementById(
	"password"
) as HTMLInputElement | null;
const loginError = document.getElementById("login-error") as HTMLElement | null;
const passwordError = document.getElementById(
	"password-error"
) as HTMLElement | null;
const serverError = document.getElementById(
	"server-error"
) as HTMLElement | null;
const submitBtn = document.getElementById(
	"signin-btn"
) as HTMLButtonElement | null;

const reLogin = /^[A-Za-z][A-Za-z0-9]{2,}$/;
const rePass = /^(?=.*[!@#$%^&*()_+\-={}[\]:;"'<>,.?/]).{6,}$/;

let isLoginValid = false;
let isPasswordValid = false;

function validateLogin(): boolean {
	if (!loginInput || !loginError) return false;
	const value = loginInput.value.trim();
	const isValid = reLogin.test(value);

	if (value.length === 0) {
		loginError.textContent = "";
		isLoginValid = false;
	} else if (!isValid) {
		loginError.textContent =
			"Min 3 chars, start with letter, only letters/numbers";
		isLoginValid = false;
	} else {
		loginError.textContent = "";
		isLoginValid = true;
	}

	updateSubmitButton();
	return isValid;
}

function validatePassword(): boolean {
	if (!passwordInput || !passwordError) return false;
	const value = passwordInput.value;
	const isValid = rePass.test(value);

	if (value.length === 0) {
		passwordError.textContent = "";
		isPasswordValid = false;
	} else if (!isValid) {
		passwordError.textContent = "Min 6 chars, must include special character";
		isPasswordValid = false;
	} else {
		passwordError.textContent = "";
		isPasswordValid = true;
	}

	updateSubmitButton();
	return isValid;
}

function updateSubmitButton(): void {
	if (submitBtn) {
		submitBtn.disabled = !(isLoginValid && isPasswordValid);
	}
}

export function openLoginModal(): void {
	if (!modal) return;
	modal.classList.add("is-open");
	modal.setAttribute("aria-hidden", "false");
	document.body.style.overflow = "hidden";

	// Reset form
	if (form) form.reset();
	if (loginError) loginError.textContent = "";
	if (passwordError) passwordError.textContent = "";
	if (serverError) serverError.textContent = "";
	isLoginValid = false;
	isPasswordValid = false;
	updateSubmitButton();
}

export function closeLoginModal(): void {
	if (!modal) return;
	modal.classList.remove("is-open");
	modal.setAttribute("aria-hidden", "true");
	document.body.style.overflow = "";
}

export function mountLoginModalGlobalHandlers(): void {
	// Input validation
	loginInput?.addEventListener("blur", validateLogin);
	loginInput?.addEventListener("input", () => {
		if (loginError?.textContent) validateLogin();
	});

	passwordInput?.addEventListener("blur", validatePassword);
	passwordInput?.addEventListener("input", () => {
		if (passwordError?.textContent) validatePassword();
	});

	// Form submission
	form?.addEventListener("submit", async (e) => {
		e.preventDefault();

		if (!validateLogin() || !validatePassword()) return;
		if (!loginInput || !passwordInput) return;

		try {
			if (serverError) serverError.textContent = "";
			if (submitBtn) {
				submitBtn.disabled = true;
				submitBtn.textContent = "Signing in...";
			}

			const response = await apiLogin({
				login: loginInput.value.trim(),
				password: passwordInput.value,
			});

			console.log("Login successful:", response);
			saveAuth(response);
			closeLoginModal();

			// Reload page to update UI
			window.location.reload();
		} catch (error) {
			console.error("Login failed:", error);
			if (serverError) {
				serverError.textContent = "Incorrect login or password";
			}
		} finally {
			if (submitBtn) {
				submitBtn.disabled = false;
				submitBtn.textContent = "Sign In";
			}
			updateSubmitButton();
		}
	});

	// Close modal handlers
	modal?.querySelectorAll("[data-close]").forEach((btn) => {
		btn.addEventListener("click", closeLoginModal);
	});

	modal
		?.querySelector(".login-modal_backdrop")
		?.addEventListener("click", closeLoginModal);

	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape" && modal?.classList.contains("is-open")) {
			closeLoginModal();
		}
	});
}
