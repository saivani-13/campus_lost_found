import { request, itemCard } from "./api.js";
const form = document.querySelector("#filterForm");
const container = document.querySelector("#browseItems");
const params = new URLSearchParams(location.search);
if (params.get("search")) form.elements.search.value = params.get("search");

async function loadItems() {
  const query = new URLSearchParams(new FormData(form));
  try {
    const items = await request(`/items?${query.toString()}`);
    container.innerHTML = items.map(itemCard).join("") || '<p class="empty">No matching items found. Try changing your filters.</p>';
  } catch (error) { container.innerHTML = `<p class="empty">${error.message}</p>`; }
}
form.addEventListener("submit", event => { event.preventDefault(); loadItems(); });
loadItems();
