export const API = "/api";
export const getToken = () => localStorage.getItem("cc_token");
export const getUser = () => {
  try { return JSON.parse(localStorage.getItem("cc_user") || "null"); } catch { return null; }
};

export async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData) && options.body) headers["Content-Type"] = "application/json";
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`;
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

export function isAdmin() {
  return getUser()?.role === "admin";
}

export function requireLogin() {
  if (!getToken()) {
    location.href = "/login.html";
    return false;
  }
  return true;
}

export function setupLogout() {
  const button = document.querySelector("#logoutBtn");
  if (!button) return;
  if (getToken()) button.classList.remove("hidden");
  button.addEventListener("click", () => {
    localStorage.removeItem("cc_token");
    localStorage.removeItem("cc_user");
    location.href = "/";
  });
}

export function itemCard(item) {
  const icons = {Bags:"🎒",Bottles:"🧴",Watches:"⌚",Electronics:"🎧","Books & Stationery":"📚",Accessories:"🔑",Clothing:"🧥",Other:"📦"};
  const image = item.image ? `<img src="${item.image}" alt="${escapeHTML(item.name)}">` : (icons[item.category] || "📦");
  return `<article class="item-card"><div class="item-image">${image}</div><div class="item-content"><span class="pill ${item.type}">${item.type}</span><h3>${escapeHTML(item.name)}</h3><p>⌖ ${escapeHTML(item.location)}</p><p>${escapeHTML(item.category)} · ${new Date(item.date).toLocaleDateString()}</p><p>${escapeHTML((item.description || "").slice(0,85))}</p><div class="card-actions"><a class="text-link" href="/browse.html#${item._id}">View report →</a><button class="btn btn-ghost claim-item" data-id="${item._id}" type="button">Claim item</button></div></div></article>`;
}

export function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
export function setupRoleBasedNavigation() {
  const adminLink = document.querySelector("#adminNavLink");
  if (adminLink) {
    if (isAdmin()) adminLink.classList.remove("hidden");
    else adminLink.classList.add("hidden");
  }
}

export function setupClaimButtons() {
  document.addEventListener("click", async event => {
    const button = event.target.closest(".claim-item");
    if (!button) return;

    if (!getToken()) {
      location.href = "/login.html";
      return;
    }

    const message = prompt("Why do you believe this item belongs to you?");
    if (!message?.trim()) return;

    button.disabled = true;
    try {
      await request("/claims", {
        method: "POST",
        body: JSON.stringify({ itemId: button.dataset.id, message: message.trim() })
      });
      alert("Claim submitted. You can track it under My Claims.");
      button.textContent = "Claim submitted";
    } catch (error) {
      alert(error.message);
      button.disabled = false;
    }
  });
}

setupLogout();
setupRoleBasedNavigation();
setupClaimButtons();
