const defaultListings = [
  {
    id: 1,
    title: "Self-Contained Student Hostel (Near North Campus)",
    price: 2800,
    priceNote: "/ semester",
    category: "Hostels",
    location: "Winneba",
    seller: "Kwame Hostels",
    whatsapp: "233240000001",
    rating: "4.8",
    icon: "🏠",
    image: "",
    description: "Tiled room, steady water, security gate, walking distance to UEW North Campus."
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
    description: "Updated 2027 kits, transfers, and squad lists. Fast delivery via WhatsApp link."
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
    description: "Factory unlocked, crisp OLED display, strong battery health, tested and verified."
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
    description: "Durable everyday ladies slippers available in sizes 37 to 41."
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
    description: "Calm study environment, ceiling fan, prepaid meter, close to lecture halls."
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
    description: "Slim metal body, backlit keyboard, comes with original charger."
  }
];

function loadArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return Array.isArray(parsed) ? parsed : new Array();
  } catch (e) {
    return new Array();
  }
}

let cloudListings = new Array();
let localUserListings = loadArray("unify_user_ads");
let listings = [...localUserListings, ...defaultListings];
let savedIds = loadArray("unify_saved");
let reviewsByItem = JSON.parse(localStorage.getItem("unify_reviews") || "{}");
let chatHistory = loadArray("unify_chats");
let notifications = loadArray("unify_notifs");

let currentUser = null;
let confirmationResult = null;
let recaptchaVerifier = null;
let initialCloudLoaded = false;

let selectedCategory = "All";
let selectedLocation = "All";
let searchQuery = "";
let showingSavedOnly = false;
let activeItemId = null;
let uploadedPhotoData = "";

// Main Feed Elements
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
const accountUserName = document.getElementById("accountUserName");
const accountUserSub = document.getElementById("accountUserSub");
const accountLoginBtn = document.getElementById("accountLoginBtn");
const logoutBtn = document.getElementById("logoutBtn");

// Messages Modal Elements
const messagesModal = document.getElementById("messagesModal");
const closeMessagesBtn = document.getElementById("closeMessagesBtn");
const chatHistoryList = document.getElementById("chatHistoryList");

// Auth Modal Elements
const authModal = document.getElementById("authModal");
const authQuickBtn = document.getElementById("authQuickBtn");
const closeAuthBtn = document.getElementById("closeAuthBtn");
const googleSignInBtn = document.getElementById("googleSignInBtn");
const ghPhoneInput = document.getElementById("ghPhoneInput");
const sendOtpBtn = document.getElementById("sendOtpBtn");
const verifyOtpBtn = document.getElementById("verifyOtpBtn");
const otpCodeInput = document.getElementById("otpCodeInput");
const phoneStep2 = document.getElementById("phoneStep2");
const authStatusMsg = document.getElementById("authStatusMsg");

// Notification Elements
const notifQuickBtn = document.getElementById("notifQuickBtn");
const notifBadge = document.getElementById("notifBadge");
const notifModal = document.getElementById("notifModal");
const closeNotifBtn = document.getElementById("closeNotifBtn");
const clearNotifBtn = document.getElementById("clearNotifBtn");
const notifList = document.getElementById("notifList");

function formatNow() {
  const d = new Date();
  return d.getHours().toString().padStart(2, "0") + ":" + d.getMinutes().toString().padStart(2, "0");
}

function pushNotification(title, body) {
  notifications.unshift({
    id: Date.now(),
    title,
    body,
    time: formatNow(),
    unread: true
  });
  notifications = notifications.slice(0, 25);
  localStorage.setItem("unify_notifs", JSON.stringify(notifications));
  updateNotifBadge();
}

function updateNotifBadge() {
  const unreadCount = notifications.filter((n) => n.unread).length;
  if (!notifBadge) return;
  if (unreadCount > 0) {
    notifBadge.textContent = unreadCount;
    notifBadge.classList.remove("hidden");
  } else {
    notifBadge.classList.add("hidden");
  }
}

function renderNotifications() {
  if (!notifList) return;
  if (notifications.length === 0) {
    notifList.innerHTML = `<p style="text-align:center; color:#9ca3af; font-size:0.85rem; padding:16px 0;">No notifications yet.</p>`;
    return;
  }
  notifList.innerHTML = notifications
    .map(
      (n) => `
      <div class="review-item" style="border-left: 3px solid ${n.unread ? "#10b981" : "transparent"};">
        <div class="review-head">
          <strong>${n.title}</strong>
          <span style="font-size:0.72rem; color:#9ca3af;">${n.time}</span>
        </div>
        <p style="font-size:0.82rem; color:#d1d5db;">${n.body}</p>
      </div>
    `
    )
    .join("");
}

function rebuildListings() {
  const sourceUserAds = window.db ? cloudListings : localUserListings;
  listings = [...sourceUserAds, ...defaultListings];
  renderListings();
}

function renderListings() {
  const filtered = listings.filter((item) => {
    if (showingSavedOnly && !savedIds.includes(String(item.id))) return false;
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
    productGrid.innerHTML = `<p style="color:#9ca3af; grid-column:1/-1; text-align:center; padding:24px 0;">
      ${showingSavedOnly ? "No saved items yet. Tap ♡ on any item!" : "No items match your filter."}
    </p>`;
    return;
  }

  productGrid.innerHTML = filtered
    .map((item) => {
      const strId = String(item.id);
      const isSaved = savedIds.includes(strId);
      const mediaHtml = item.image
        ? `<img src="${item.image}" alt="${item.title}" />`
        : `<div style="font-size:3rem;">${item.icon || "📦"}</div>`;

      return `
        <article class="product-card" data-id="${strId}">
          <div class="card-img-wrap">
            ${mediaHtml}
            <span class="card-badge">${item.category}</span>
            <button class="save-heart-btn ${isSaved ? "saved" : ""}" data-save-id="${strId}">
              ${isSaved ? "♥" : "♡"}
            </button>
          </div>
          <div class="card-body">
            <div class="card-price">GH₵ ${Number(item.price).toLocaleString()} <span style="font-size:0.72rem; font-weight:400; color:#9ca3af;">${item.priceNote || ""}</span></div>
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
      const id = String(btn.dataset.saveId);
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
      openDetailModal(String(card.dataset.id));
    });
  });
}

function openDetailModal(id) {
  const item = listings.find((l) => String(l.id) === String(id));
  if (!item) return;

  activeItemId = String(id);
  modalCategory.textContent = item.category;
  modalMedia.innerHTML = item.image
    ? `<img src="${item.image}" alt="${item.title}" />`
    : `<div style="font-size:4.2rem;">${item.icon || "📦"}</div>`;
  modalPrice.textContent = `GH₵ ${Number(item.price).toLocaleString()} ${item.priceNote || ""}`;
  modalTitle.textContent = item.title;
  modalLocSeller.textContent = `📍 ${item.location} • Seller: ${item.seller}`;
  modalDesc.textContent = item.description;

  const message = encodeURIComponent(
    `Hello ${item.seller}, I saw your "${item.title}" (GH₵ ${item.price}) on Unify Ghana. Is it still available?`
  );
  whatsappBtn.href = "https://wa" + ".me/" + item.whatsapp + "?text=" + message;

  renderReviews(activeItemId);
  detailModal.classList.remove("hidden");
}

whatsappBtn.addEventListener("click", () => {
  const item = listings.find((l) => String(l.id) === String(activeItemId));
  if (!item) return;
  chatHistory = chatHistory.filter((c) => String(c.id) !== String(item.id));
  chatHistory.unshift({
    id: item.id,
    title: item.title,
    seller: item.seller,
    price: item.price,
    location: item.location,
    whatsapp: item.whatsapp,
    time: formatNow()
  });
  localStorage.setItem("unify_chats", JSON.stringify(chatHistory));
});

function renderReviews(id) {
  const itemReviews = reviewsByItem[id] || [
    { name: "Ama K.", stars: 5, text: "Fast response and genuine item!" }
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
        { name: "Ama K.", stars: 5, text: "Fast response and genuine item!" }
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

if (adPhotoInput) {
  adPhotoInput.addEventListener("change", (e) => {
    const file = e.target.files.item(0);
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxWidth = 500;
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        uploadedPhotoData = canvas.toDataURL("image/jpeg", 0.65);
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

[bannerPostBtn, navPostBtn].forEach((btn) => {
  if (btn) {
    btn.addEventListener("click", () => {
      if (window.auth && !currentUser) {
        authStatusMsg.textContent = "Sign in with Google or +233 phone to post an advert.";
        authModal.classList.remove("hidden");
        return;
      }
      if (currentUser) {
        const sellerField = document.getElementById("adSeller");
        if (sellerField && !sellerField.value) {
          sellerField.value = currentUser.displayName || currentUser.phoneNumber || "";
        }
      }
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
  postAdForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("adTitle").value.trim();
    const price = Number(document.getElementById("adPrice").value);
    const priceNote = document.getElementById("adPriceNote").value;
    const category = document.getElementById("adCategory").value;
    const location = document.getElementById("adLocation").value;
    const seller = document.getElementById("adSeller").value.trim();
    let whatsapp = document.getElementById("adWhatsapp").value.trim().replace(/\s+/g, "");
    if (whatsapp.startsWith("0")) whatsapp = "233" + whatsapp.slice(1);
    const description = document.getElementById("adDesc").value.trim();

    const newAd = {
      title,
      price,
      priceNote,
      category,
      location,
      seller,
      whatsapp,
      rating: "5.0",
      icon: "🆕",
      image: uploadedPhotoData,
      description,
      ownerUid: currentUser ? currentUser.uid : "local",
      createdAt: Date.now()
    };

    if (window.db) {
      try {
        await window.db.collection("listings").add(newAd);
        pushNotification("Advert Published Live!", `"${title}" is now visible to all Unify GH buyers.`);
      } catch (err) {
        alert("Could not publish to cloud: " + err.message);
        return;
      }
    } else {
      newAd.id = Date.now();
      localUserListings.unshift(newAd);
      localStorage.setItem("unify_user_ads", JSON.stringify(localUserListings));
      rebuildListings();
    }

    postAdForm.reset();
    uploadedPhotoData = "";
    if (photoPreview) photoPreview.classList.add("hidden");
    if (photoPlaceholder) photoPlaceholder.classList.remove("hidden");
    postModal.classList.add("hidden");
  });
}

function renderMyAds() {
  const allUserAds = window.db ? cloudListings : localUserListings;
  const myAds = currentUser
    ? allUserAds.filter((a) => a.ownerUid === currentUser.uid)
    : allUserAds;

  if (myAdCountBadge) {
    myAdCountBadge.textContent = `${myAds.length} ${myAds.length === 1 ? "ad" : "ads"}`;
  }
  if (!myAdsList) return;
  if (myAds.length === 0) {
    myAdsList.innerHTML = `<p style="color:#9ca3af; font-size:0.84rem; text-align:center; padding:12px 0;">You haven't posted any adverts yet.</p>`;
    return;
  }

  myAdsList.innerHTML = myAds
    .map(
      (ad) => `
      <div class="review-item" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <div>
          <div style="font-weight:700; font-size:0.86rem;">${ad.title}</div>
          <div style="font-size:0.78rem; color:#10b981;">GH₵ ${Number(ad.price).toLocaleString()} • ${ad.location}</div>
        </div>
        <button class="delete-ad-btn" data-del-id="${ad.id}">Delete</button>
      </div>
    `
    )
    .join("");

  document.querySelectorAll(".delete-ad-btn[data-del-id]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const delId = String(btn.dataset.delId);
      if (window.db) {
        try {
          await window.db.collection("listings").doc(delId).delete();
          pushNotification("Advert Removed", "Your listing was deleted from Unify GH.");
        } catch (err) {
          alert("Delete failed: " + err.message);
        }
      } else {
        localUserListings = localUserListings.filter((a) => String(a.id) !== delId);
        localStorage.setItem("unify_user_ads", JSON.stringify(localUserListings));
        rebuildListings();
        renderMyAds();
      }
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

function renderChatHistory() {
  if (!chatHistory.length) {
    chatHistoryList.innerHTML = `<p style="text-align:center; color:#9ca3af; font-size:0.85rem; padding:16px 0;">No WhatsApp chats yet. Open an item and tap "Chat Seller on WhatsApp".</p>`;
    return;
  }

  chatHistoryList.innerHTML = chatHistory
    .map(
      (chat) => `
      <div class="review-item" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <div>
          <div style="font-weight:700; font-size:0.86rem;">${chat.seller}</div>
          <div style="font-size:0.78rem; color:#d1d5db;">${chat.title}</div>
          <div style="font-size:0.82rem; color:#10b981;">GH₵ ${Number(chat.price).toLocaleString()}</div>
          <div style="font-size:0.72rem; color:#9ca3af;">📍 ${chat.location} • ${chat.time}</div>
        </div>
        <a
          href="${"https://wa" + ".me/" + chat.whatsapp + "?text=" + encodeURIComponent("Hello " + chat.seller + ", following up on " + chat.title)}"
          target="_blank"
          style="background:#25d366; color:#052e16; font-weight:700; font-size:0.78rem; padding:8px 12px; border-radius:8px; text-decoration:none;"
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

if (notifQuickBtn) {
  notifQuickBtn.addEventListener("click", () => {
    renderNotifications();
    notifModal.classList.remove("hidden");
  });
}
if (closeNotifBtn) {
  closeNotifBtn.addEventListener("click", () => notifModal.classList.add("hidden"));
}
if (clearNotifBtn) {
  clearNotifBtn.addEventListener("click", () => {
    notifications = notifications.map((n) => ({ ...n, unread: false }));
    localStorage.setItem("unify_notifs", JSON.stringify(notifications));
    updateNotifBadge();
    renderNotifications();
  });
}

if (authQuickBtn) {
  authQuickBtn.addEventListener("click", () => {
    authStatusMsg.textContent = "";
    authModal.classList.remove("hidden");
  });
}
if (accountLoginBtn) {
  accountLoginBtn.addEventListener("click", () => {
    accountModal.classList.add("hidden");
    authStatusMsg.textContent = "";
    authModal.classList.remove("hidden");
  });
}

function resetWelcomeSheet() {
  const welcomeView = document.getElementById("welcomeChoicesView");
  const emailView = document.getElementById("emailAuthView");
  const titleEl = document.getElementById("authSheetTitle");
  const subEl = document.getElementById("authSheetSub");
  if (welcomeView) welcomeView.style.display = "flex";
  if (emailView) emailView.style.display = "none";
  if (titleEl) titleEl.textContent = "Welcome";
  if (subEl) subEl.textContent = "Get started with your account";
  authStatusMsg.textContent = "";
}

let isSignUpMode = false;

const openSignInBtn = document.getElementById("openSignInBtn");
const openSignUpBtn = document.getElementById("openSignUpBtn");
const backToWelcomeBtn = document.getElementById("backToWelcomeBtn");
const emailSubmitBtn = document.getElementById("emailSubmitBtn");

if (openSignInBtn) {
  openSignInBtn.addEventListener("click", () => {
    isSignUpMode = false;
    document.getElementById("welcomeChoicesView").style.display = "none";
    document.getElementById("emailAuthView").style.display = "flex";
    document.getElementById("authSheetTitle").textContent = "Sign in";
    document.getElementById("authSheetSub").textContent = "Welcome back to Unify GH";
    if (emailSubmitBtn) emailSubmitBtn.textContent = "Sign in";
    authStatusMsg.textContent = "";
  });
}

if (openSignUpBtn) {
  openSignUpBtn.addEventListener("click", () => {
    isSignUpMode = true;
    document.getElementById("welcomeChoicesView").style.display = "none";
    document.getElementById("emailAuthView").style.display = "flex";
    document.getElementById("authSheetTitle").textContent = "Create Account";
    document.getElementById("authSheetSub").textContent = "Join buyers & sellers across Ghana";
    if (emailSubmitBtn) emailSubmitBtn.textContent = "Create Account";
    authStatusMsg.textContent = "";
  });
}

if (backToWelcomeBtn) {
  backToWelcomeBtn.addEventListener("click", resetWelcomeSheet);
}

if (closeAuthBtn) {
  closeAuthBtn.addEventListener("click", () => authModal.classList.add("hidden"));
}

const guestBrowseBtn = document.getElementById("guestBrowseBtn");
if (guestBrowseBtn) {
  guestBrowseBtn.addEventListener("click", () => authModal.classList.add("hidden"));
}

// Jiji-Style Profile Hub, Personal Details, Settings & Support
const themeSelect = document.getElementById("themeSelect");
const defaultCitySelect = document.getElementById("defaultCitySelect");
const notifToggle = document.getElementById("notifToggle");

const profileHomeView = document.getElementById("profileHomeView");
const profileSettingsView = document.getElementById("profileSettingsView");
const profileSupportView = document.getElementById("profileSupportView");

function showProfileSubView(viewName) {
  if (profileHomeView) profileHomeView.style.display = viewName === "home" ? "block" : "none";
  if (profileSettingsView) profileSettingsView.style.display = viewName === "settings" ? "block" : "none";
  if (profileSupportView) profileSupportView.style.display = viewName === "support" ? "block" : "none";
}

const openSettingsSubBtn = document.getElementById("openSettingsSubBtn");
const backFromSettingsBtn = document.getElementById("backFromSettingsBtn");
const backFromSupportBtn = document.getElementById("backFromSupportBtn");
const floatingSupportBtn = document.getElementById("floatingSupportBtn");

if (openSettingsSubBtn) openSettingsSubBtn.addEventListener("click", () => showProfileSubView("settings"));
if (backFromSettingsBtn) backFromSettingsBtn.addEventListener("click", () => showProfileSubView("home"));
if (backFromSupportBtn) backFromSupportBtn.addEventListener("click", () => showProfileSubView("home"));
if (floatingSupportBtn) floatingSupportBtn.addEventListener("click", () => showProfileSubView("support"));

const tileSellBtn = document.getElementById("tileSellBtn");
const tileSavedBtn = document.getElementById("tileSavedBtn");
const tileSupportBtn = document.getElementById("tileSupportBtn");
const tileNotifBtn = document.getElementById("tileNotifBtn");
const tileChatsBtn = document.getElementById("tileChatsBtn");
const tileMyAdsBtn = document.getElementById("tileMyAdsBtn");

if (tileMyAdsBtn) {
  tileMyAdsBtn.addEventListener("click", () => {
    if (myAdsList) myAdsList.scrollIntoView({ behavior: "smooth" });
  });
}
if (tileSellBtn) {
  tileSellBtn.addEventListener("click", () => {
    accountModal.classList.add("hidden");
    postModal.classList.remove("hidden");
  });
}
if (tileSavedBtn) {
  tileSavedBtn.addEventListener("click", () => {
    accountModal.classList.add("hidden");
    showingSavedOnly = true;
    feedTitle.textContent = "Saved Items";
    renderListings();
  });
}
if (tileSupportBtn) tileSupportBtn.addEventListener("click", () => showProfileSubView("support"));
if (tileNotifBtn) {
  tileNotifBtn.addEventListener("click", () => {
    accountModal.classList.add("hidden");
    renderNotifications();
    notifModal.classList.remove("hidden");
  });
}
if (tileChatsBtn) {
  tileChatsBtn.addEventListener("click", () => {
    accountModal.classList.add("hidden");
    renderChatHistory();
    messagesModal.classList.remove("hidden");
  });
}

// Support WhatsApp (0256629533) & AI Live Assistant
const supportWhatsappLink = document.getElementById("supportWhatsappLink");
if (supportWhatsappLink) {
  supportWhatsappLink.href = "https://wa" + ".me/233256629533?text=" + encodeURIComponent("Hello Unify Ghana Support, I need assistance.");
}

const aiChatMessages = document.getElementById("aiChatMessages");
const aiChatInput = document.getElementById("aiChatInput");
const aiChatSendBtn = document.getElementById("aiChatSendBtn");

function getUnifyAiReply(question) {
  const q = question.toLowerCase();
  if (q.includes("post") || q.includes("sell") || q.includes("advert")) {
    return "Tap the green '+' button at the bottom or 'Post an advert' on the home screen, upload a clear photo, enter your GH₵ price and WhatsApp number, and publish!";
  }
  if (q.includes("safe") || q.includes("scam") || q.includes("pay")) {
    return "Safety first: Always meet sellers in public places (like campus gates or busy spots in Winneba/Accra/Kumasi) and inspect items before paying.";
  }
  if (q.includes("contact") || q.includes("admin") || q.includes("whatsapp") || q.includes("email")) {
    return "You can reach Unify Ghana Admin anytime on WhatsApp (0256629533) or via Gmail (affulemmanuel497@gmail.com) using the buttons above!";
  }
  return "Thanks for asking! You can browse items by city, chat sellers directly on WhatsApp, or tap 'WhatsApp (0256629533)' above to speak with our admin team.";
}

function sendAiSupportMessage(text) {
  const clean = text.trim();
  if (!clean || !aiChatMessages) return;
  aiChatMessages.innerHTML += `<div style="align-self:flex-end; background:#059669; color:#fff; padding:8px 12px; border-radius:12px; max-width:85%;">${clean}</div>`;
  const reply = getUnifyAiReply(clean);
  setTimeout(() => {
    aiChatMessages.innerHTML += `<div style="align-self:flex-start; background:#22262f; color:#e5e7eb; padding:10px 12px; border-radius:12px; max-width:90%;">${reply}</div>`;
    aiChatMessages.scrollTop = aiChatMessages.scrollHeight;
  }, 250);
  if (aiChatInput) aiChatInput.value = "";
}

if (aiChatSendBtn && aiChatInput) {
  aiChatSendBtn.addEventListener("click", () => sendAiSupportMessage(aiChatInput.value));
}
document.querySelectorAll(".ai-quick-q").forEach((btn) => {
  btn.addEventListener("click", () => sendAiSupportMessage(btn.dataset.q || btn.textContent));
});

// Personal Details Save
const firstNameInput = document.getElementById("firstNameInput");
const lastNameInput = document.getElementById("lastNameInput");
const saveProfileDetailsBtn = document.getElementById("saveProfileDetailsBtn");

const savedFirst = localStorage.getItem("unify_first_name") || "";
const savedLast = localStorage.getItem("unify_last_name") || "";
if (firstNameInput) firstNameInput.value = savedFirst;
if (lastNameInput) lastNameInput.value = savedLast;

if (saveProfileDetailsBtn) {
  saveProfileDetailsBtn.addEventListener("click", () => {
    const f = firstNameInput ? firstNameInput.value.trim() : "";
    const l = lastNameInput ? lastNameInput.value.trim() : "";
    localStorage.setItem("unify_first_name", f);
    localStorage.setItem("unify_last_name", l);
    const fullName = (f + " " + l).trim();
    if (fullName && accountUserName) {
      accountUserName.textContent = fullName;
      const avatarEl = document.getElementById("accountAvatar");
      if (avatarEl) avatarEl.textContent = fullName.charAt(0).toUpperCase();
    }
    pushNotification("Profile Updated", "Your personal details have been saved.");
    showProfileSubView("home");
  });
}

function applyAppTheme(theme) {
  if (theme === "amoled") {
    document.body.style.background = "#000000";
    document.documentElement.style.setProperty("--bg", "#000000");
    document.documentElement.style.setProperty("--card", "#0a0a0a");
  } else if (theme === "ocean") {
    document.body.style.background = "#0b1120";
    document.documentElement.style.setProperty("--bg", "#0b1120");
    document.documentElement.style.setProperty("--card", "#111827");
  } else {
    document.body.style.background = "";
    document.documentElement.style.removeProperty("--bg");
    document.documentElement.style.removeProperty("--card");
  }
}

const savedTheme = localStorage.getItem("unify_theme") || "emerald";
applyAppTheme(savedTheme);
if (themeSelect) {
  themeSelect.value = savedTheme;
  themeSelect.addEventListener("change", (e) => {
    localStorage.setItem("unify_theme", e.target.value);
    applyAppTheme(e.target.value);
  });
}

const savedCity = localStorage.getItem("unify_default_city") || "All";
if (savedCity !== "All" && locationFilter) {
  selectedLocation = savedCity;
  locationFilter.value = savedCity;
}
if (defaultCitySelect) {
  defaultCitySelect.value = savedCity;
  defaultCitySelect.addEventListener("change", (e) => {
    localStorage.setItem("unify_default_city", e.target.value);
    selectedLocation = e.target.value;
    if (locationFilter) locationFilter.value = e.target.value;
    renderListings();
  });
}

if (notifToggle) {
  notifToggle.checked = localStorage.getItem("unify_notif_enabled") !== "false";
  notifToggle.addEventListener("change", (e) => {
    localStorage.setItem("unify_notif_enabled", e.target.checked ? "true" : "false");
  });
}

function updateAccountStats() {
  const allUserAds = window.db ? cloudListings : localUserListings;
  const myAdsCount = currentUser
    ? allUserAds.filter((a) => a.ownerUid === currentUser.uid).length
    : allUserAds.length;
  const statAds = document.getElementById("statAdsCount");
  const statSaved = document.getElementById("statSavedCount");
  const statChats = document.getElementById("statChatsCount");
  if (statAds) statAds.textContent = myAdsCount;
  if (statSaved) statSaved.textContent = savedIds.length;
  if (statChats) statChats.textContent = chatHistory.length;
}


if (window.auth && window.db) {
  window.auth.onAuthStateChanged((user) => {
    currentUser = user;
    const avatarEl = document.getElementById("accountAvatar");
    if (user) {
      authModal.classList.add("hidden");
      const label = user.displayName || (user.email ? user.email.split("@").shift() : "Seller");
      authQuickBtn.textContent = "✓ " + label.split(" ").shift();
      accountUserName.textContent = label;
      accountUserSub.textContent = user.email || "Verified Unify Member";
      if (avatarEl) avatarEl.textContent = label.charAt(0).toUpperCase();
      logoutBtn.classList.remove("hidden");
      accountLoginBtn.textContent = "🔄 Switch Account";
    } else {
      authQuickBtn.textContent = "Sign In";
      accountUserName.textContent = "Guest Seller";
      accountUserSub.textContent = "Sign in with Google or Email";
      if (avatarEl) avatarEl.textContent = "U";
      logoutBtn.classList.add("hidden");
      accountLoginBtn.textContent = "🔐 Sign In";
    }
    renderMyAds();
    updateAccountStats();
  });

  googleSignInBtn.addEventListener("click", async () => {
    try {
      authStatusMsg.textContent = "Opening Google account chooser...";
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await window.auth.signInWithPopup(provider);
      authModal.classList.add("hidden");
      resetWelcomeSheet();
      pushNotification("Welcome to Unify GH!", "Signed in with Google.");
    } catch (err) {
      authStatusMsg.textContent = err.message;
    }
  });


  if (emailSubmitBtn) {
    emailSubmitBtn.addEventListener("click", async () => {
      const email = document.getElementById("authEmailInput").value.trim();
      const pass = document.getElementById("authPassInput").value;
      if (!email || pass.length < 6) {
        authStatusMsg.textContent = "Enter a valid email and a 6+ character password.";
        return;
      }
      try {
        authStatusMsg.textContent = isSignUpMode ? "Creating your account..." : "Signing in...";
        if (isSignUpMode) {
          await window.auth.createUserWithEmailAndPassword(email, pass);
          pushNotification("Account Created!", "Welcome to Unify GH.");
        } else {
          await window.auth.signInWithEmailAndPassword(email, pass);
          pushNotification("Welcome Back!", "Signed in to Unify GH.");
        }
        authModal.classList.add("hidden");
        resetWelcomeSheet();
      } catch (err) {
        authStatusMsg.textContent = err.message;
      }
    });
  }

  logoutBtn.addEventListener("click", async () => {
    await window.auth.signOut();
    accountModal.classList.add("hidden");
    resetWelcomeSheet();
    authModal.classList.remove("hidden");
  });

  window.db
    .collection("listings")
    .orderBy("createdAt", "desc")
    .onSnapshot(
      (snapshot) => {
        if (initialCloudLoaded) {
          snapshot.docChanges().forEach((change) => {
            if (change.type === "added") {
              const data = change.doc.data();
              if (!currentUser || data.ownerUid !== currentUser.uid) {
                pushNotification(
                  "New in " + data.location + ": " + data.title,
                  "GH₵ " + Number(data.price).toLocaleString() + " • Tap to check it out!"
                );
              }
            }
          });
        }
        cloudListings = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));
        initialCloudLoaded = true;
        rebuildListings();
        renderMyAds();
      },
      (err) => {
        console.warn("Firestore sync error:", err.message);
        rebuildListings();
      }
    );
}

updateNotifBadge();
rebuildListings();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

