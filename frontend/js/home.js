import { request, itemCard } from "./api.js";
const container = document.querySelector("#recentItems");
try {
  const items = await request("/items");
  container.innerHTML = items.slice(0, 4).map(itemCard).join("") || '<p class="empty">No reports yet. Be the first to add one.</p>';
} catch (error) { container.innerHTML = `<p class="empty">${error.message}. Check that the server and database are running.</p>`; }

document.querySelector("#homeSearch").addEventListener("submit", event => {
  event.preventDefault();
  const query = document.querySelector("#homeQuery").value.trim();
  location.href = `/browse.html?search=${encodeURIComponent(query)}`;
});
