import { request, requireLogin } from "./api.js";

const form = document.querySelector("#reportForm");

if (form) {
  if (!requireLogin()) form.querySelector("button").disabled = true;
  form.elements.date.valueAsDate = new Date();

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit], button");
    const message = document.querySelector("#formMessage");

    try {
      button.disabled = true;
      const result = await request("/items", {
        method: "POST",
        body: new FormData(form)
      });

      let note = result.message;
      if (result.possibleDuplicates?.length) {
        note += " Similar reports already exist; please check Browse Items.";
      }
      message.textContent = `${note} Redirecting to your dashboard...`;

      form.reset();
      form.elements.date.valueAsDate = new Date();

      // The new lost/found report is now automatically visible under My lost & found reports.
      setTimeout(() => location.href = "/dashboard.html", 700);
    } catch (error) {
      message.textContent = error.message;
      button.disabled = false;
    }
  });
}
