// === firebase 관련 설정 ===
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  GithubAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
  getAuth,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyC08xv40zrQhk_YiBWMn4QsKcvuRpvBQYM",
  authDomain: "final-project-251212.firebaseapp.com",
  projectId: "final-project-251212",
  storageBucket: "final-project-251212.firebasestorage.app",
  messagingSenderId: "184714057224",
  appId: "1:184714057224:web:3d2f958b034a8eada923bd",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GithubAuthProvider();

// DOM 요소
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const userInfo = document.getElementById("userInfo");
const chatBox = document.getElementById("chatBox");

// 로그인/로그아웃 버튼
if (loginBtn && logoutBtn) {
  loginBtn.addEventListener("click", () => {
    signInWithPopup(auth, provider).catch(console.error);
  });

  logoutBtn.addEventListener("click", () => {
    signOut(auth).catch(console.error);
  });
}

onAuthStateChanged(auth, (user) => {
  if (!loginBtn || !logoutBtn || !chatBox || !userInfo) return;

  if (user) {
    userInfo.textContent = `로그인 사용자: ${user.displayName || user.email}`;
    loginBtn.style.display = "none";
    logoutBtn.style.display = "inline-block";
    chatBox.style.display = "block";
  } else {
    userInfo.textContent = "로그인하지 않았습니다.";
    loginBtn.style.display = "inline-block";
    logoutBtn.style.display = "none";
    chatBox.style.display = "none";
  }
});

// ==== 1. 책/굿즈 데이터 로드 ====
const BOOKS_JSON_URL =
  "https://raw.githubusercontent.com/Divjason/finalProject_api/refs/heads/main/books_yes24.json";
const GOODS_JSON_URL =
  "https://raw.githubusercontent.com/JimmyKIM99/finalProject_API2/refs/heads/main/goods_yes24.json";

let booksData = [];
let goodsData = [];

async function loadAllData() {
  try {
    const [booksRes, goodsRes] = await Promise.all([
      fetch(BOOKS_JSON_URL),
      fetch(GOODS_JSON_URL),
    ]);

    booksData = await booksRes.json();
    goodsData = await goodsRes.json();

    populateCategoryDropdown();
    renderBooks(booksData);
  } catch (err) {
    console.error("데이터 로드 오류:", err);
  }
}

window.addEventListener("DOMContentLoaded", loadAllData);

function populateCategoryDropdown() {
  const categorySelect = document.getElementById("categorySelect");
  if (!categorySelect) return;

  categorySelect.innerHTML = "";

  const defaultOpt = document.createElement("option");
  defaultOpt.value = "";
  defaultOpt.textContent = "전체 카테고리";
  categorySelect.appendChild(defaultOpt);

  const categories = [
    ...new Set(booksData.map((b) => b.category).filter(Boolean)),
  ];

  categories.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    categorySelect.appendChild(opt);
  });
}

function renderBooks(books) {
  const listEl = document.getElementById("bookList");
  if (!listEl) return;

  listEl.innerHTML = "";

  books.forEach((book) => {
    const card = document.createElement("article");
    card.className = "book-card";

    const url = book.detail_url || "#";

    card.innerHTML = `
      <a href="${url}" target="_blank" rel="noopener noreferrer">
        <img src="${book.thumbnail || ""}" alt="${book.title || ""}" />
      </a>
      <h3>
        <a href="${url}" target="_blank" rel="noopener noreferrer">
          ${book.title || "제목 없음"}
        </a>
      </h3>
      <p class="meta">${book.author || "저자 미상"} | ${
      book.publisher || ""
    }</p>
      <p class="meta">정가: ${book.list_price || "-"} / 판매가: ${
      book.sale_price || "-"
    }</p>
      <p class="meta">카테고리: ${book.category || ""} | 재고: ${
      book.stock || ""
    }</p>
      <button type="button">댓글 보기</button>
    `;

    const btn = card.querySelector("button");
    if (btn) {
      btn.addEventListener("click", () => openCommentSection(book));
    }

    listEl.appendChild(card);
  });
}

function applyFilters() {
  const searchInput = document.getElementById("searchInput");
  const categorySelect = document.getElementById("categorySelect");
  if (!searchInput || !categorySelect) return;

  const q = searchInput.value.trim().toLowerCase();
  const cat = categorySelect.value;

  const filtered = booksData.filter((book) => {
    const inCategory = !cat ? true : book.category === cat;
    const text = `${book.title || ""} ${book.author || ""} ${
      book.publisher || ""
    }`.toLowerCase();
    const inSearch = q ? text.includes(q) : true;
    return inCategory && inSearch;
  });

  renderBooks(filtered);

  if (q) {
    renderRelatedGoods(q, filtered);
  } else {
    const goodsContainer =
      document.getElementById("realtedGoods") ||
      document.getElementById("relatedGoods");
    if (goodsContainer) goodsContainer.innerHTML = "";
  }
}

const searchInputEl = document.getElementById("searchInput");
if (searchInputEl) searchInputEl.addEventListener("input", applyFilters);

const categorySelectEl = document.getElementById("categorySelect");
if (categorySelectEl) categorySelectEl.addEventListener("change", applyFilters);

// === 최소 구현 stub ===
function openCommentSection(book) {
  const commentSection = document.getElementById("commentSection");
  const titleEl = document.getElementById("commentBookTitle");

  if (titleEl) {
    titleEl.textContent = `댓글 - ${book.title || "제목 없음"}`;
  }
  if (commentSection) {
    commentSection.scrollIntoView({ behavior: "smooth" });
  }
}

function renderRelatedGoods(query, filteredBooks = []) {
  const container =
    document.getElementById("realtedGoods") ||
    document.getElementById("relatedGoods");
  if (!container) return;

  const q = (query || "").trim().toLowerCase();

  let candidates = goodsData;
  if (q) {
    candidates = goodsData.filter((item) => {
      const text = `${item.title || ""} ${item.category || ""}`.toLowerCase();
      return text.includes(q);
    });
  }
  candidates = candidates.slice(0, 8);

  if (!candidates.length) {
    container.innerHTML = "";
    return;
  }

  container.innerHTML = "";

  const section = document.createElement("section");
  section.className = "goods-section";

  const h2 = document.createElement("h2");
  h2.textContent = "관련 YES24 굿즈";
  section.appendChild(h2);

  const list = document.createElement("div");
  list.className = "goods-list";

  candidates.forEach((item) => {
    const card = document.createElement("article");
    card.className = "goods-card";

    const priceText =
      typeof item.price === "number"
        ? item.price.toLocaleString("ko-KR") + "원"
        : item.price || "";

    card.innerHTML = `
      <a href="${
        item.detail_url || "#"
      }" target="_blank" rel="noopener noreferrer">
        <img src="${item.thumbnail || ""}" alt="${item.title || ""}" />
      </a>
      <p class="goods-title">${item.title || ""}</p>
      <p class="goods-price">${priceText}</p>
    `;

    list.appendChild(card);
  });

  section.appendChild(list);
  container.appendChild(section);
}
