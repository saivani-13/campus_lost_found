import { request, requireLogin, escapeHTML } from "./api.js";
const itemsBox = document.querySelector("#myItems");
const claimsBox = document.querySelector("#myClaims");
const receivedBox = document.querySelector("#receivedClaims");
if (requireLogin()) load();

async function load() {
  const user = JSON.parse(localStorage.getItem("cc_user") || "null");
  document.querySelector("#welcomeText").textContent = `Welcome, ${user?.name || "student"}. Here are your reports and claim updates.`;
  try {
    const [items, claims, received] = await Promise.all([
      request("/items/mine"), request("/claims/mine"), request("/claims/received")
    ]);
    itemsBox.innerHTML = items.map(item => `<div class="list-row"><div><h3>${escapeHTML(item.name)} <span class="pill ${item.type}">${item.type}</span></h3><p>${escapeHTML(item.location)} · ${item.status}</p></div><button class="btn btn-ghost delete-item" data-id="${item._id}">Delete</button></div>`).join("") || '<p class="empty">You have not submitted any reports.</p>';
    claimsBox.innerHTML = claims.map(c => `<div class="list-row"><div><h3>${escapeHTML(c.item?.name || "Removed item")}</h3><p>Your claim · ${c.status}</p></div></div>`).join("") || '<p class="empty">You have not submitted any claims.</p>';
    receivedBox.innerHTML = received.map(c => `<div class="list-row"><div><h3>${escapeHTML(c.item?.name || "Item")} · ${escapeHTML(c.claimant?.name || "Student")}</h3><p>${escapeHTML(c.message)} · ${c.status}</p></div><div class="small-actions">${c.status === "pending" ? `<button class="btn btn-primary review" data-id="${c._id}" data-status="approved">Approve</button><button class="btn danger review" data-id="${c._id}" data-status="rejected">Reject</button>` : ""}</div></div>`).join("") || '<p class="empty">No one has claimed your reports yet.</p>';
    document.querySelectorAll(".delete-item").forEach(btn => btn.addEventListener("click", async () => {
      if (confirm("Delete this report and its claims?")) { await request(`/items/${btn.dataset.id}`, { method: "DELETE" }); load(); }
    }));
    document.querySelectorAll(".review").forEach(btn => btn.addEventListener("click", async () => {
      try { await request(`/claims/${btn.dataset.id}/status`, { method: "PATCH", body: JSON.stringify({ status: btn.dataset.status }) }); load(); }
      catch (e) { alert(e.message); }
    }));
  } catch (error) { itemsBox.innerHTML = `<p class="empty">${error.message}</p>`; }
}
