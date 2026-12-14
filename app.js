const defaultListings = [
  {
    id: 1,
    title: "Self-Contained Student Hostel (North Campus)",
    price: 2800,
    priceNote: "/ semester",
    category: "Hostels",
    location: "Winneba",
    seller: "Kwame Hostels",
    whatsapp: "233240000001",
    rating: "4.8",
    icon: "🏠",
    image: "",
    description: "Tiled room, steady water, security gate, and 5 mins walk to UEW North Campus."
  },
  {
    id: 2,
    title: "FIFA 22 -> FC 27 Complete Patch + Squads",
    price: 30,
    priceNote: "",
    category: "Digital Items",
    location: "Winneba",
    seller: "STAR X DIGITAL",
    whatsapp: "233240000002",
    rating: "5.0",
    icon: "🎮",
    image: "",
    description: "Updated 2027 kits, transfers, and squad files. Fast digital delivery via WhatsApp."
  },
  {
    id: 3,
    title: "Google Pixel 8 (128GB, Clean UK Used)",
    price: 4200,
    priceNote: "",
    category: "Phones & PCs",
    location: "Accra",
    seller: "Circle Tech Hub",
    whatsapp: "233240000003",
    rating: "4.7",
    icon: "📱",
    image: "",
    description: "Factory unlocked, crisp OLED display, great camera, and strong battery health."
  },
  {
    id: 4,
    title: "Ladies Quality Leather Slippers",
    price: 65,
    priceNote: "",
    category: "Fashion",
    location: "Kumasi",
    seller: "Adum Style Plug",
    whatsapp: "233240000004",
    rating: "4.9",
    icon: "👡",
    image: "",
    description: "Durable everyday ladies slippers available in all sizes. Nationwide delivery."
  },
  {
    id: 5,
    title: "2-in-1 Room Near Ajumako Campus",
    price: 1600,
    priceNote: "/ semester",
    category: "Hostels",
    location: "Ajumako",
    seller: "Ajumako Prime Rentals",
    whatsapp: "233240000005",
    rating: "4.6",
    icon: "🏢",
    image: "",
    description: "Calm study environment, ceiling fan, wardrobe, and reliable electricity."
  },
  {
    id: 6,
    title: "HP EliteBook Core i5 8GB RAM / 256GB SSD",
    price: 3100,
    priceNote: "",
    category: "Phones & PCs",
    location: "Cape Coast",
    seller: "UCC Gadgets",
    whatsapp: "233240000006",
    rating: "4.8",
    icon: "💻",
    image: "",
    description: "Slim metal body, backlit keyboard, charger included, ideal for students."
  }
];

let userListings = JSON.parse(localStorage.getItem("unify_user_ads")) || [];
let listings = [...userListings, ...defaultListings];
let savedIds = JSON.parse(localStorage.getItem("unify_saved")) || [];
let reviewsByItem = JSON.parse(localStorage.getItem("unify_reviews")) || {};
let chatHistory = JSON.parse(localStorage.getItem("unify_chats")) || [];

let selectedCategory = "All";
let selectedLocation = "All";
let searchQuery = "";
let showingSavedOnly = false;
let activeItemId = null;
let uploadedPhotoData = "";

const productGrid = document.getElementById("productGrid");
const itemCount = document.getElementById("itemCount");
const feedTitle = document.getElementById("feedTitle");
const locationFilter = document.getElementById("locationFilter");
const searchInput = document.getElementById("searchInput");
const catCards = document.querySelectorAll(".cat-card");
const resetCatBtn = document.getElementById("resetCatBtn");
const navItems = document.querySelectorAll(".nav-item");

// Detail Modal Elements
const detailModal = document.getElementById("detailModal");
const closeDetailBtn = document.getElementById("closeDetailBtn");
const modalCategory = document.getElementById("modalCategory");
const modalMedia = document.getElementById("modalMedia");
const modalPrice = document.getElementById("modalPrice");
const modalTitle = document.getElementById("modalTitle");
const modalLocSeller = document.getElementById("modalLocSeller");
const modalDesc = document.getElementById("modalDesc");
const whatsappBtn = document.getElementById("whatsappBtn");
const reviewCount = document.getElementById("reviewCount");
const reviewsList = document.getElementById("reviewsList");
const reviewForm = document.getElementById("reviewForm");

// Post Ad Modal Elements
const postModal = document.getElementById("postModal");
const closePostBtn = document.getElementById("closePostBtn");
const bannerPostBtn = document.getElementById("bannerPostBtn");
const navPostBtn = document.getElementById("navPostBtn");
const postAdForm = document.getElementById("postAdForm");
const adPhotoInput = document.getElementById("adPhotoInput");
const photoPreview = document.getElementById("photoPreview");
const photoPlaceholder = document.getElementById("photoPlaceholder");

// Account Modal Elements
const accountModal = document.getElementById("accountModal");
const closeAccountBtn = document.getElementById("closeAccountBtn");
const profileQuickBtn = document.getElementById("profileQuickBtn");
const savedQuickBtn = document.getElementById("savedQuickBtn");
const myAdCountBadge = document.getElementById("myAdCountBadge");
const myAdsList = document.getElementById("myAdsList");

// Messages Modal Elements
const messagesModal = document.getElementById("messagesModal");
const closeMessagesBtn = document.getElementById("closeMessagesBtn");
const chatHistoryList = document.getElementById("chatHistoryList");

function renderListings() {
  const filtered = listings.filter((item) => {
    if (showingSavedOnly && !savedIds.includes(item.id)) return false;
    const matchLoc = selectedLocation === "All" || item.location === selectedLocation;
    const matchCat = selectedCategory === "All" || item.category === selectedCategory;
    const matchSearch =
      item.title.toLowerCase().includes(searchQuery) ||
      item.location.toLowerCase().includes(searchQuery) ||
      item.category.toLowerCase().includes(searchQuery);
    return matchLoc && matchCat && matchSearch;
  });

  itemCount.textContent = `${filtered.length} ${filtered.length === 1 ? "item" : "items"}`;

  if (filtered.length === 0) {
    productGrid.innerHTML = `<p style="color:#9ca3af; grid-column:1/-1; text-align:center; padding:30px 10px;">
      ${showingSavedOnly ? "No saved items yet. Tap the heart icon on any item to save it." : "No items match your filter."}
    </p>`;
    return;
  }

  productGrid.innerHTML = filtered
    .map((item) => {
      const isSaved = savedIds.includes(item.id);
      const mediaHtml = item.image
        ? `<img src="${item.image}" alt="${item.title}" />`
        : `<div style="font-size:3rem;">${item.icon || "📦"}</div>`;

      return `
        <article class="product-card" data-id="${item.id}">
          <div class="card-img-wrap">
            ${mediaHtml}
            <span class="card-badge">${item.category}</span>
            <button class="save-heart-btn ${isSaved ? "saved" : ""}" data-save-id="${item.id}">
              ${isSaved ? "♥" : "♡"}
            </button>
          </div>
          <div class="card-body">
            <div class="card-price">GH₵ ${item.price.toLocaleString()} <small>${item.priceNote || ""}</small></div>
            <div class="card-title">${item.title}</div>
            <div class="card-meta">
              <span>📍 ${item.location}</span>
              <span>⭐ ${item.rating || "5.0"}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  document.querySelectorAll(".save-heart-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = Number(btn.dataset.saveId);
      if (savedIds.includes(id)) {
        savedIds = savedIds.filter((item) => item !== id);
      } else {
        savedIds.push(id);
      }
      localStorage.setItem("unify_saved", JSON.stringify(savedIds));
      renderListings();
    });
  });

  document.querySelectorAll(".product-card").forEach((card) => {
    card.addEventListener("click", () => {
      openDetailModal(Number(card.dataset.id));
    });
  });
}

function openDetailModal(id) {
  const item = listings.find((l) => l.id === id);
  if (!item) return;

  activeItemId = id;
  modalCategory.textContent = item.category;
  modalMedia.innerHTML = item.image
    ? `<img src="${item.image}" alt="${item.title}" />`
    : `<div style="font-size:4.2rem;">${item.icon || "📦"}</div>`;
  modalPrice.textContent = `GH₵ ${item.price.toLocaleString()} ${item.priceNote || ""}`;
  modalTitle.textContent = item.title;
  modalLocSeller.textContent = `📍 ${item.location} • Seller: ${item.seller}`;
  modalDesc.textContent = item.description;

  const message = encodeURIComponent(
    `Hello ${item.seller}, I saw your "${item.title}" (GH₵ ${item.price}) on Unify.`
  );
  whatsappBtn.href = `https://wa.me/${item.whatsapp}?text=${message}`;

  renderReviews(id);
  detailModal.classList.remove("hidden");
}

whatsappBtn.addEventListener("click", () => {
  const item = listings.find((l) => l.id === activeItemId);
  if (!item) return;
  chatHistory = chatHistory.filter((c) => c.id !== item.id);
  chatHistory.unshift({
    id: item.id,
    title: item.title,
    seller: item.seller,
    price: item.price,
    location: item.location,
    whatsapp: item.whatsapp,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
  localStorage.setItem("unify_chats", JSON.stringify(chatHistory));
});

function renderReviews(id) {
  const itemReviews = reviewsByItem[id] || [
    { name: "Ama K.", stars: 5, text: "Fast response on WhatsApp and item was exactly as described." }
  ];
  reviewCount.textContent = itemReviews.length;
  reviewsList.innerHTML = itemReviews
    .map(
      (r) => `
      <div class="review-item">
        <div class="review-head">
          <strong>${r.name}</strong>
          <span>${"★".repeat(r.stars)}</span>
        </div>
        <p>${r.text}</p>
      </div>
    `
    )
    .join("");
}

if (reviewForm) {
  reviewForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!activeItemId) return;
    const name = document.getElementById("reviewerName").value.trim();
    const stars = Number(document.getElementById("reviewStars").value);
    const text = document.getElementById("reviewText").value.trim();
    if (!name || !text) return;

    if (!reviewsByItem[activeItemId]) {
      reviewsByItem[activeItemId] = [
        { name: "Ama K.", stars: 5, text: "Fast response on WhatsApp and item was exactly as described." }
      ];
    }
    reviewsByItem[activeItemId].unshift({ name, stars, text });
    localStorage.setItem("unify_reviews", JSON.stringify(reviewsByItem));
    reviewForm.reset();
    renderReviews(activeItemId);
  });
}

if (closeDetailBtn) {
  closeDetailBtn.addEventListener("click", () => {
    detailModal.classList.add("hidden");
  });
}

// Photo Compression & Preview for Post Ad
if (adPhotoInput) {
  adPhotoInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxWidth = 600;
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        uploadedPhotoData = canvas.toDataURL("image/jpeg", 0.72);
        if (photoPreview) {
          photoPreview.src = uploadedPhotoData;
          photoPreview.classList.remove("hidden");
        }
        if (photoPlaceholder) photoPlaceholder.classList.add("hidden");
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// Open & Close Post Ad Modal
[bannerPostBtn, navPostBtn].forEach((btn) => {
  if (btn) {
    btn.addEventListener("click", () => {
      postModal.classList.remove("hidden");
    });
  }
});

if (closePostBtn) {
  closePostBtn.addEventListener("click", () => {
    postModal.classList.add("hidden");
  });
}

if (postAdForm) {
  postAdForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("adTitle").value.trim();
    const price = Number(document.getElementById("adPrice").value);
    const category = document.getElementById("adCategory").value;
    const location = document.getElementById("adLocation").value;
    const seller = document.getElementById("adSeller").value.trim();
    let whatsapp = document.getElementById("adWhatsapp").value.trim().replace(/\D/g, "");
    if (whatsapp.startsWith("0")) whatsapp = "233" + whatsapp.slice(1);
    const description = document.getElementById("adDesc").value.trim();

    const newAd = {
      id: Date.now(),
      title,
      price,
      priceNote: "",
      category,
      location,
      seller,
      whatsapp,
      rating: "5.0",
      icon: "🆕",
      image: uploadedPhotoData,
      description
    };

    userListings.unshift(newAd);
    listings = [...userListings, ...defaultListings];
    localStorage.setItem("unify_user_ads", JSON.stringify(userListings));

    postAdForm.reset();
    uploadedPhotoData = "";
    if (photoPreview) photoPreview.classList.add("hidden");
    if (photoPlaceholder) photoPlaceholder.classList.remove("hidden");
    postModal.classList.add("hidden");
    renderListings();
  });
}

// Account / My Ads Modal
function renderMyAds() {
  if (myAdCountBadge) {
    myAdCountBadge.textContent = `${userListings.length} ${userListings.length === 1 ? "Ad" : "Ads"}`;
  }
  if (!myAdsList) return;
  if (userListings.length === 0) {
    myAdsList.innerHTML = `<p style="color:#9ca3af; text-align:center; padding:16px 0;">You haven't posted any adverts yet.</p>`;
    return;
  }
  myAdsList.innerHTML = userListings
    .map(
      (ad) => `
      <div class="review-item" style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
        <div>
          <div style="font-weight:700; font-size:0.9rem;">${ad.title}</div>
          <div style="font-size:0.78rem; color:#25d366;">GH₵ ${ad.price.toLocaleString()} • ${ad.location}</div>
        </div>
        <button class="delete-ad-btn" data-del-id="${ad.id}" style="background:#ef4444; color:#fff; border:none; padding:6px 10px; border-radius:6px; font-size:0.78rem; cursor:pointer;">
          Delete
        </button>
      </div>
    `
    )
    .join("");

  document.querySelectorAll(".delete-ad-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const delId = Number(btn.dataset.delId);
      userListings = userListings.filter((a) => a.id !== delId);
      listings = [...userListings, ...defaultListings];
      localStorage.setItem("unify_user_ads", JSON.stringify(userListings));
      renderMyAds();
      renderListings();
    });
  });
}

if (profileQuickBtn) {
  profileQuickBtn.addEventListener("click", () => {
    renderMyAds();
    accountModal.classList.remove("hidden");
  });
}

if (closeAccountBtn) {
  closeAccountBtn.addEventListener("click", () => {
    accountModal.classList.add("hidden");
  });
}

// Messages Modal
function renderChatHistory() {
  if (!chatHistory.length) {
    chatHistoryList.innerHTML = `<p style="text-align:center; color:#9ca3af; padding:20px 0;">No recent chats yet. Tap "Chat Seller on WhatsApp" on any item first.</p>`;
    return;
  }

  chatHistoryList.innerHTML = chatHistory
    .map(
      (chat) => `
      <div class="review-item" style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
        <div>
          <div style="font-weight:700; font-size:0.9rem;">${chat.title}</div>
          <div style="font-size:0.78rem; color:#9ca3af;">${chat.seller} • 📍 ${chat.location}</div>
          <div style="font-size:0.82rem; color:#25d366; font-weight:600;">GH₵ ${Number(chat.price).toLocaleString()}</div>
          <div style="font-size:0.72rem; color:#6b7280;">${chat.time}</div>
        </div>
        <a 
          href="https://wa.me/${chat.whatsapp}?text=${encodeURIComponent(`Hello ${chat.seller}, following up on "${chat.title}" on Unify.`)}" 
          target="_blank" 
          style="background:#25d366; color:#000; padding:8px 12px; border-radius:8px; font-weight:700; font-size:0.8rem; text-decoration:none; white-space:nowrap;"
        >
          Chat
        </a>
      </div>
    `
    )
    .join("");
}

if (closeMessagesBtn) {
  closeMessagesBtn.addEventListener("click", () => {
    messagesModal.classList.add("hidden");
  });
}

// Bottom Navigation Tabs
navItems.forEach((nav) => {
  nav.addEventListener("click", () => {
    const tab = nav.dataset.tab;
    if (!tab) return;

    if (tab === "messages") {
      renderChatHistory();
      messagesModal.classList.remove("hidden");
      return;
    }

    if (tab === "account") {
      renderMyAds();
      accountModal.classList.remove("hidden");
      return;
    }

    navItems.forEach((n) => n.classList.remove("active"));
    nav.classList.add("active");

    if (tab === "saved") {
      showingSavedOnly = true;
      feedTitle.textContent = "Saved Items";
    } else {
      showingSavedOnly = false;
      feedTitle.textContent = "Fresh recommendations";
    }
    renderListings();
  });
});

if (savedQuickBtn) {
  savedQuickBtn.addEventListener("click", () => {
    showingSavedOnly = !showingSavedOnly;
    feedTitle.textContent = showingSavedOnly ? "Saved Items" : "Fresh recommendations";
    renderListings();
  });
}

// Filters & Search
locationFilter.addEventListener("change", (e) => {
  selectedLocation = e.target.value;
  renderListings();
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderListings();
});

catCards.forEach((card) => {
  card.addEventListener("click", () => {
    catCards.forEach((c) => c.classList.remove("active"));
    card.classList.add("active");
    selectedCategory = card.dataset.cat;
    showingSavedOnly = false;
    feedTitle.textContent = selectedCategory === "All" ? "Fresh recommendations" : selectedCategory;
    renderListings();
  });
});

resetCatBtn.addEventListener("click", () => {
  catCards.forEach((c) => c.classList.remove("active"));
  document.querySelector('[data-cat="All"]').classList.add("active");
  selectedCategory = "All";
  selectedLocation = "All";
  showingSavedOnly = false;
  locationFilter.value = "All";
  searchInput.value = "";
  searchQuery = "";
  feedTitle.textContent = "Fresh recommendations";
  renderListings();
});

renderListings();
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

