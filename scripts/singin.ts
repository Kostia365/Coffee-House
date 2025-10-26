interface SignInResponse {
	token: string;
	user: { id: number; login: string };
}

const API_URL = "https://6kt29kkeub.execute-api.eu-central-1.amazonaws.com/api";

const form = document.getElementById("signin-form") as HTMLFormElement | null;
const loginInput = document.getElementById("login") as HTMLInputElement | null;
const passwordInput = document.getElementById(
	"password"
) as HTMLInputElement | null;
const btn = document.getElementById("signin-btn") as HTMLButtonElement | null;
const loginError = document.getElementById("login-error") as HTMLElement | null;
const passwordError = document.getElementById(
	"password-error"
) as HTMLElement | null;
const serverError = document.getElementById(
	"server-error"
) as HTMLElement | null;

if (
	form &&
	loginInput &&
	passwordInput &&
	btn &&
	loginError &&
	passwordError &&
	serverError
) {
	let okLogin = false;
	let okPass = false;

	const validateLogin = (v: string): boolean =>
		/^[A-Za-z][A-Za-z]{2,}$/.test(v);
	const validatePassword = (v: string): boolean =>
		/^(?=.*[!@#$%^&*()_+\-={}[\]:;"'<>,.?/]).{6,}$/.test(v);

	const show = (
		el: HTMLInputElement,
		msgEl: HTMLElement,
		msg: string
	): void => {
		el.classList.add("invalid");
		msgEl.textContent = msg;
	};
	const clear = (el: HTMLInputElement, msgEl: HTMLElement): void => {
		el.classList.remove("invalid");
		msgEl.textContent = "";
	};
	const updateBtn = (): void => {
		btn.disabled = !(okLogin && okPass);
	};

	loginInput.addEventListener("blur", () => {
		okLogin = validateLogin(loginInput.value.trim());
		okLogin
			? clear(loginInput, loginError)
			: show(
					loginInput,
					loginError,
					"Login must start with a letter and be ≥3 letters (A-Z)."
			  );
		updateBtn();
	});
	passwordInput.addEventListener("blur", () => {
		okPass = validatePassword(passwordInput.value);
		okPass
			? clear(passwordInput, passwordError)
			: show(
					passwordInput,
					passwordError,
					"Password must be ≥6 chars and include a special symbol."
			  );
		updateBtn();
	});
	loginInput.addEventListener("focus", () => clear(loginInput, loginError));
	passwordInput.addEventListener("focus", () =>
		clear(passwordInput, passwordError)
	);

	form.addEventListener("submit", async (e) => {
		e.preventDefault();
		if (btn.disabled) return;
		btn.disabled = true;
		serverError.textContent = "Loading...";

		try {
			const res = await fetch(`${API_URL}/auth/login`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					login: loginInput.value.trim(),
					password: passwordInput.value,
				}),
			});
			if (!res.ok) {
				serverError.textContent = "Incorrect login or password";
				btn.disabled = false;
				return;
			}
			const data: SignInResponse = await res.json();
			localStorage.setItem("auth", JSON.stringify(data));
			serverError.textContent = "";
			window.location.href = "/drinks.html";
		} catch {
			serverError.textContent = "Something went wrong. Please, try again";
		} finally {
			btn.disabled = false;
		}
	});
}
