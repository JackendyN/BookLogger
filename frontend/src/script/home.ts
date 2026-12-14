import { apiRequest, checkAuthentication } from "./api.js";
import { getBooks } from "./storagemanager.js";
import { getCover } from "./coverstorage.js";

const logOutButton = document.getElementById("log-out");
logOutButton?.addEventListener("click", async (e: Event) => {
    e.preventDefault();
    if(sessionStorage.getItem("guest") === "true") {
        window.location.href = "index.html";
        return;
    }

    try {
        await apiRequest("/api/auth/logout", {
            method: "POST",
        });
        window.location.href = "index.html";

    } catch(error) {
        alert(error);
    }
    
});

if(logOutButton && sessionStorage.getItem("guest") === "true") {
    logOutButton.innerText = "Back to Login"
}

document.getElementById("view-books")?.addEventListener("click", () => {
    window.location.href = "books.html";
});

document.getElementById("book-wishlist")?.addEventListener("click", () => {
    window.location.href = "wishlist.html";
});

document.addEventListener("DOMContentLoaded", async () => {

    let isUser = sessionStorage.getItem("guest") === "false";
    const bookContainer = document.getElementById("book-container");
    if(!bookContainer) return;
    const currentBooks = (await getBooks()).filter((book) => book.reading);
    bookContainer.innerHTML = currentBooks.length > 1 ?
        "<h2>Current Book(s):</h2>"
        : "<h2>Current Book:</h2>"
    if(currentBooks.length === 0) {
        bookContainer.innerHTML = "";
    }
    currentBooks.forEach(async (book) => {
        const bookListing = document.createElement("div");
        bookListing.className = "book";
        if(book.cover) {
            const coverUrl = isUser ? book.cover : await getCover(book.cover);
                if (coverUrl) {
                    bookListing.innerHTML += `
                        <img class="book-cover"
                        src="${coverUrl}"
                        alt="Book Cover"
                        tabindex="0">
                    `;
                }
        }
        bookListing.innerHTML += `
            <h3><span class="bold">${book["book-name"]}</span></h3>
            <h4>by <span class="bold">${book["author-name"]}</span></h4>
        `;
        if(book.obtained === "borrowed" && book["date-due"]) {
            const dueDate = new Date(book["date-due"]);
            bookListing.innerHTML += `
                <h3><span class="bold">Due Date:
                ${dueDate.getMonth() + 1}/${dueDate.getUTCDate()}/${dueDate.getFullYear()}
                </span></h3>
            `
        }
        bookListing.innerHTML += "<hr>";
        bookContainer.appendChild(bookListing);
    });
});
