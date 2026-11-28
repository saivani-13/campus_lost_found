import { request, getUser } from "./api.js";

const loginForm = document.querySelector("#loginForm");
const registerForm = document.querySelector("#registerForm");
const adminRegisterForm = document.querySelector("#adminRegisterForm");
const form = loginForm || registerForm || adminRegisterForm;

if (form) {
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const message = document.querySelector("#formMessage");
    const payload = Object.fromEntries(new FormData(form).entries());
    const endpoint = loginForm ? "/auth/login" : adminRegisterForm ? "/auth/register/admin" : "/auth/register/student";

    try {
      const result = await request(endpoint, {
        method: "POST",
        body: JSON.stringify(payload)
      });

      localStorage.setItem("cc_token", result.token);
      localStorage.setItem("cc_user", JSON.stringify(result.user));
      message.textContent = "Success! Redirecting...";
      location.href = result.user.role === "admin" ? "/admin.html" : "/dashboard.html";
    } catch (error) {
      message.textContent = error.message;
    }
  });
}

const currentUser = getUser();
if (currentUser?.role === "admin" && ["/dashboard.html", "/register.html"].includes(location.pathname)) {
  location.replace("/admin.html");
}
if (currentUser?.role === "student" && location.pathname === "/admin.html") {
  location.replace("/dashboard.html");
}
