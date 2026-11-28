import { request, requireLogin, escapeHTML, getUser } from "./api.js";

if (!requireLogin()) {
  // requireLogin handles the redirect.
} else if (getUser()?.role !== "admin") {
  // A student who manually enters /admin.html is immediately returned to their dashboard.
  location.replace("/dashboard.html");
} else {
  init();
}

async function init() {
  const statsBox = document.querySelector("#adminStats");
  try {
    const [stats, items, claims] = await Promise.all([
      request("/admin/stats"),
      request("/items/admin/all"),
      request("/claims/admin/all")
    ]);

    statsBox.innerHTML = Object.entries({
      Users: stats.users,
      "All reports": stats.items,
      Lost: stats.lost,
      Found: stats.found,
      Claims: stats.claims,
      Pending: stats.pending,
      Recovered: stats.recovered
    }).map(([label, value]) => `<div class="stat-card"><span>${label}</span><strong>${value}</strong></div>`).join("");

    document.querySelector("#adminItems").innerHTML = items.map(item =>
      `<div class="list-row"><div><h3>${escapeHTML(item.name)} · ${item.type}</h3><p>${escapeHTML(item.location)} · Reported by ${escapeHTML(item.reportedBy?.name || "Unknown")} · ${item.status}</p></div><div class="small-actions"><button class="btn btn-ghost mark-returned" data-id="${item._id}">Mark returned</button><button class="btn danger delete-item" data-id="${item._id}">Delete</button></div></div>`
    ).join("") || '<p class="empty">No item reports.</p>';

    document.querySelector("#adminClaims").innerHTML = claims.map(c =>
      `<div class="list-row"><div><h3>${escapeHTML(c.item?.name || "Item")} · ${escapeHTML(c.claimant?.name || "Student")}</h3><p>${escapeHTML(c.message)} · ${c.status}</p></div><span class="pill">${c.status}</span></div>`
    ).join("") || '<p class="empty">No claims.</p>';

    document.querySelectorAll(".mark-returned").forEach(btn => btn.addEventListener("click", async () => {
      await request(`/items/${btn.dataset.id}`, { method: "PUT", body: JSON.stringify({ status: "returned" }) });
      init();
    }));

    document.querySelectorAll(".delete-item").forEach(btn => btn.addEventListener("click", async () => {
      if (confirm("Delete this item?")) {
        await request(`/items/${btn.dataset.id}`, { method: "DELETE" });
        init();
      }
    }));
  } catch (error) {
    statsBox.innerHTML = `<p class="empty">${error.message}</p>`;
  }
}
