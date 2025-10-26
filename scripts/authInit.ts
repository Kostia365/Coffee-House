import { openLoginModal, mountLoginModalGlobalHandlers } from "./modallogin";
import {
	openRegisterModal,
	mountRegisterModalGlobalHandlers,
} from "./registerModal";
import { testApiConnection } from "./api";

document.addEventListener("DOMContentLoaded", () => {
	// Test API connection
	testApiConnection();

	mountLoginModalGlobalHandlers();
	mountRegisterModalGlobalHandlers();

	const btnInMobile = document.getElementById("sign-in-btn");
	const btnInDesk = document.getElementById("sign-in-btn");
	const btnUpMobile = document.getElementById("sign-up-btn");
	const btnUpDesk = document.getElementById("sign-up-btn");

	btnInMobile?.addEventListener("click", (e) => {
		e.preventDefault();
		openLoginModal();
	});
	btnInDesk?.addEventListener("click", (e) => {
		e.preventDefault();
		openLoginModal();
	});
	btnUpMobile?.addEventListener("click", (e) => {
		e.preventDefault();
		openRegisterModal();
	});
	btnUpDesk?.addEventListener("click", (e) => {
		e.preventDefault();
		openRegisterModal();
	});
});
