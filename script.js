// ==== 1. 책 데이터 로드 & 랜더링 =====
const API_URL = 
    'https://raw.githubusercontent.com/JimmyKIM99/finalProject_API/refs/heads/main/books_yes24.json';

let allBooks = [];

async function loadBooks() {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) {
        throw new Error("API 요청 실패: " + res.status);
      }
  
      allBooks = await res.json();      // JSON 배열
      console.log("책 개수:", allBooks.length);
      renderBooks(allBooks);            // ★ 화면에 그리기
  
    } catch (err) {
      console.error("책 로드 중 오류:", err);
    }
  }

function renderBooks(books) {
    const listEl = document.getElementById("bookList");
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
      btn.addEventListener("click", () => openCommentSection(book));
      listEl.appendChild(card);
    });
  }

loadBooks();
