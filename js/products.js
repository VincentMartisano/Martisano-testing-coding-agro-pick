const products = [
  {
    name: "Mais",
    category: "Grains",
    price: 20,
    unit: "kg",
    emoji: "🌽",
    image:
      "https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=700&q=85",
    description: "Fresh yellow corn harvested by local farmers.",
  },
  {
    name: "Humay",
    category: "Grains",
    price: 42,
    unit: "kg",
    emoji: "🌾",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=85",
    description: "Locally grown rice, ready for household cooking.",
  },
  {
    name: "Kamatis",
    category: "Vegetables",
    price: 35,
    unit: "kg",
    emoji: "🍅",
    image:
      "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=700&q=85",
    description: "Fresh ripe tomatoes for everyday meals.",
  },
  {
    name: "Saging",
    category: "Fruits",
    price: 40,
    unit: "kg",
    emoji: "🍌",
    image:
      "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=700&q=85",
    description: "Sweet bananas from Bukidnon farms.",
  },
  {
    name: "Pinya",
    category: "Fruits",
    price: 45,
    unit: "kg",
    emoji: "🍍",
    image:
      "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=700&q=85",
    description: "Fresh pineapple with naturally sweet flavor.",
  },
  {
    name: "Kangkong",
    category: "Vegetables",
    price: 25,
    unit: "kg",
    emoji: "🥬",
    image:
      "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=700&q=85",
    description: "Fresh leafy kangkong, ideal for local dishes.",
  },
  {
    name: "Patatas",
    category: "Root Crops",
    price: 30,
    unit: "kg",
    emoji: "🥔",
    image:
      "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=700&q=85",
    description: "Fresh potatoes for cooking and food preparation.",
  },
  {
    name: "Karot",
    category: "Vegetables",
    price: 28,
    unit: "kg",
    emoji: "🥕",
    image:
      "https://images.unsplash.com/photo-1445282768818-728615cc910a?auto=format&fit=crop&w=700&q=85",
    description: "Crunchy carrots freshly harvested.",
  },
  {
    name: "Talong",
    category: "Vegetables",
    price: 30,
    unit: "kg",
    emoji: "🍆",
    image:
      "https://i.pinimg.com/736x/b5/06/37/b50637f6c2e6ced2d46d2a0a4b1c7dcd.jpg",
    description: "Fresh eggplant for grilling and home cooking.",
  },
  {
    name: "Sitaw",
    category: "Vegetables",
    price: 20,
    unit: "kg",
    emoji: "🫛",
    image:
      "https://images.unsplash.com/photo-1567375698348-5d9d5ae99de0?auto=format&fit=crop&w=700&q=85",
    description: "Fresh long beans harvested from local farms.",
  },
  {
    name: "Kamote",
    category: "Root Crops",
    price: 25,
    unit: "kg",
    emoji: "🍠",
    image:
      "https://i.pinimg.com/236x/01/c3/2d/01c32df7dd9c19b29c09f3b400b4d7fa.jpg",
    description: "Sweet potato suitable for snacks and meals.",
  },
  {
    name: "ampalaya",
    category: "Vegetables",
    price: 80,
    unit: "kg",
    emoji: "🥒",
    image:
      "https://i.pinimg.com/736x/fa/1c/09/fa1c09fe7e99fbe8cf66d4858cc07f78.jpg",
    description: "Fresh ampalayaroots from local growers.",
  },
  {
    name: "Gabi",
    category: "Root Crops",
    price: 32,
    unit: "kg",
    emoji: "🌱",
    image:
      "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=700&q=85",
    description: "Taro root for soups and traditional dishes.",
  },
  {
    name: "Mango",
    category: "Fruits",
    price: 65,
    unit: "kg",
    emoji: "🥭",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=700&q=85",
    description: "Sweet and juicy mangoes from local farms.",
  },
  {
    name: "Papaya",
    category: "Fruits",
    price: 35,
    unit: "kg",
    emoji: "🍈",
    image:
      "https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?auto=format&fit=crop&w=700&q=85",
    description: "Ripe papaya, great for fresh serving.",
  },
  {
    name: "Watermelon",
    category: "Fruits",
    price: 38,
    unit: "kg",
    emoji: "🍉",
    image:
      "https://images.unsplash.com/photo-1563114773-84221bd62daa?auto=format&fit=crop&w=700&q=85",
    description: "Refreshing watermelon from local growers.",
  },
  {
    name: "pipino",
    category: "vegetables",
    price: 130,
    unit: "kg",
    emoji: "🥒",
    image:
      "https://i.pinimg.com/736x/6b/72/f8/6b72f873fe621aa2abeaa22e5158e3c2.jpg",
    description:
      "Farm-raised dressed chicken. Confirm availability with seller.",
  },
  {
    name: "Eggs",
    category: "Livestock",
    price: 15,
    unit: "piece",
    emoji: "🥚",
    image:
      "https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=700&q=85",
    description: "Fresh farm eggs sold per piece.",
  },
  {
    name: "sili",
    category: "others",
    price: 350,
    unit: "kg",
    emoji: "🌶️",
    image:
      "https://i.pinimg.com/736x/00/28/b7/0028b770169883946417e4136e4df08c.jpg",
    description: "sili. Ask the farmer for harvest and pickup time.",
  },
  {
    name: "okra",
    category: "others",
    price: 160,
    unit: "kg",
    emoji: "🥒",
    image:
      "https://i.pinimg.com/736x/3f/80/d0/3f80d002af787e9de6540dcc25341788.jpg",
    description: "okra from local growers.",
  },
  {
    name: "Squash",
    category: "Others",
    price: 75,
    unit: "kg",
    emoji: "🎃",
    image:
      "https://i.pinimg.com/736x/8c/8c/c4/8c8cc40dd2d3a78284eef5a8a376821c.jpg",
    description: "Locally grown squash for cooking .",
  },
  {
    name: "Ginger",
    category: "Others",
    price: 80,
    unit: "kg",
    emoji: "🫚",
    image:
      "https://i.pinimg.com/736x/cf/42/fa/cf42fa0a0c2942b22e5d5527565a6abb.jpg",
    description: "Fresh ginger root for cooking and drinks.",
  },
  {
    name: "Garlic",
    category: "Others",
    price: 120,
    unit: "kg",
    emoji: "🧄",
    image:
      "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=700&q=85",
    description: "Garlic bulbs for everyday cooking.",
  },
  {
    name: "Cabbage",
    category: "Vegetables",
    price: 35,
    unit: "kg",
    emoji: "🥬",
    image:
      "https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?auto=format&fit=crop&w=700&q=85",
    description: "Fresh cabbage for salads and cooked dishes.",
  },
  {
    name: "Sayote",
    category: "Vegetables",
    price: 25,
    unit: "kg",
    emoji: "🥒",
    image:
      "https://i.pinimg.com/736x/c8/3d/ee/c83dee795c2c80543b64e7c36264290c.jpg",
    description: "Fresh sayote harvested by local farmers.",
  },
  {
    name: "petchay",
    category: "Vegetables",
    price: 30,
    unit: "kg",
    emoji: "🥬",
    image:
      "	https://i.pinimg.com/736x/20/c2/e3/20c2e3706dac477609f8826c8364503f.jpg",
    description:
      "Fresh petchay harvested by local farmers.",
  },
];

const grid = document.getElementById("productGrid");
const search = document.getElementById("productSearch");
const empty = document.getElementById("emptyState");
const resultCount = document.getElementById("resultCount");
const cartCount = document.getElementById("cartCount");
const cartDialog = document.getElementById("cartDialog");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const toast = document.getElementById("toast");
let selectedCategory = "All Products";
let cart = [];
let toastTimer;

function money(value) {
  return "₱" + Number(value).toFixed(2);
}
function renderProducts() {
  const term = search.value.trim().toLowerCase();
  const shown = products.filter(
    (p) =>
      (selectedCategory === "All Products" ||
        p.category === selectedCategory) &&
      (p.name.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term)),
  );
  grid.innerHTML = shown
    .map(
      (p) => `<article class="product-card">
    <img class="product-image" src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='images/farm.jpg'">
    <div class="product-info"><p class="product-category">${p.category}</p><h3>${p.name}</h3>
    <p class="product-price">${money(p.price)} <small>/ ${p.unit}</small></p>
    <button class="add-button" type="button" data-product="${p.name}">🛒 Add to Cart</button></div></article>`,
    )
    .join("");
  empty.hidden = shown.length !== 0;
  resultCount.textContent = `Showing ${shown.length} ${shown.length === 1 ? "product" : "products"}`;
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}
function updateCart() {
  cartCount.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  cartItems.innerHTML = cart.length
    ? cart
        .map(
          (item) =>
            `<div class="cart-row"><div><strong>${item.name}</strong><small>${item.qty} × ${money(item.price)} / ${item.unit}</small></div><strong>${money(item.qty * item.price)}</strong><button type="button" data-remove="${item.name}">Remove</button></div>`,
        )
        .join("")
    : '<p class="empty-state">Your cart is empty.</p>';
  cartTotal.textContent = money(
    cart.reduce((sum, item) => sum + item.qty * item.price, 0),
  );
}
grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-product]");
  if (!button) return;
  const product = products.find((p) => p.name === button.dataset.product);
  if (!product) return;
  const existing = cart.find((item) => item.name === product.name);
  if (existing) existing.qty++;
  else cart.push({ ...product, qty: 1 });
  updateCart();
  showToast(`${product.name} added to cart.`);
});
document.getElementById("categoryList").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  selectedCategory = button.dataset.category;
  document
    .querySelectorAll(".category")
    .forEach((item) => item.classList.toggle("active", item === button));
  renderProducts();
});
search.addEventListener("input", renderProducts);
document.getElementById("searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  renderProducts();
});
document.getElementById("openCart").addEventListener("click", () => {
  updateCart();
  cartDialog.showModal();
});
document
  .getElementById("closeCart")
  .addEventListener("click", () => cartDialog.close());
cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  cart = cart.filter((item) => item.name !== button.dataset.remove);
  updateCart();
});
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) cartDialog.close();
});
renderProducts();
updateCart();
