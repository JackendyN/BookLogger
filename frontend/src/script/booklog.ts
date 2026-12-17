import {  CurrentBook } from "./bookinterfaces";
import { changeResetVisibility } from "./booklist.js";
import { addBooks, BookType, getBooks } from "./storagemanager.js";
import { getCover } from "./coverstorage.js";

let bookArray: CurrentBook[] = [];

document.addEventListener("DOMContentLoaded", async () => {
    changeResetVisibility("hide");
    bookArray = await getBooks();
    renderBooks(bookArray);
});

// Comparing dates for chronological sorting
const compareDates = (bookA: CurrentBook, bookB: CurrentBook) => {
    let dateA: Date;
    if (bookA.obtained === "borrowed") {
        dateA = new Date(bookA["date-borrowed"]);
    } else if (bookA.obtained === "bought") {
        dateA = new Date(bookA["date-bought"]);
    } else {
        return 0;
    }
    let dateB: Date;
    if (bookB.obtained === "borrowed") {
        dateB = new Date(bookB["date-borrowed"]);
    } else if (bookB.obtained === "bought") {
        dateB = new Date(bookB["date-bought"]);
    } else {
        return 0;
    }

    return dateB.getTime() - dateA.getTime();
};

// Iteratively compares letters of book names for alphabetical sorting
const compareLetters = (bookA: CurrentBook, bookB: CurrentBook) => {
    const nameA = bookA["book-name"];
    const nameB = bookB["book-name"];
    const shorterName = nameA.length <= nameB.length ? nameA : nameB;
    for(let i = 0; i < shorterName.length; i++) {
        const charA = bookA["book-name"].toLowerCase().charCodeAt(i);
        const charB = bookB["book-name"].toLowerCase().charCodeAt(i);
        if(charA !== charB) return charA - charB;
    }
    return 0;
};

let currentFilters: {
    month?: number,
    year?: number,
    borrowed: boolean,
    owned: boolean,
    author?: string
} = {
    borrowed: true,
    owned: true
};

const applyFilters = (books: CurrentBook[]) => {
    let newBooks: CurrentBook[] = books;
    if(Object.hasOwn(currentFilters, "year")) {
        newBooks = newBooks.filter((book) => {
            if (book.obtained === "borrowed") {
                const dateBorrowed = new Date(book["date-borrowed"]);
                return Object.hasOwn(currentFilters, "month")
                    ? dateBorrowed.getUTCFullYear() === currentFilters.year 
                    && dateBorrowed.getUTCMonth() + 1 === currentFilters.month
                    : dateBorrowed.getFullYear() === currentFilters.year;
            } else {
                const dateBought = new Date(book["date-bought"]);
                return Object.hasOwn(currentFilters, "month")
                    ? dateBought.getUTCFullYear() === currentFilters.year
                    && dateBought.getUTCMonth() + 1 === currentFilters.month
                    : dateBought.getFullYear() === currentFilters.year;
            }
        })
    }
    if(currentFilters.borrowed && !currentFilters.owned) {
        newBooks = newBooks.filter((book) => book.obtained === "borrowed")
    } else if(currentFilters.owned && !currentFilters.borrowed) {
        newBooks = newBooks.filter((book) => book.obtained === "bought")
    }
    if(Object.hasOwn(currentFilters, "author") && currentFilters.author) {
        const authorExp = new RegExp(currentFilters.author, "i");
        newBooks = newBooks.filter((book) => authorExp.test(book["author-name"]));
    }

    return newBooks;
}

const search = document.getElementById("search") as HTMLInputElement;
if (search) {
    search.addEventListener("input", () => {
        const value = search.value;
        const termRegex: RegExp = new RegExp(value, "i");
        const filteredArray = bookArray.filter((book) => termRegex.test(book["book-name"]));
        renderBooks(filteredArray);
    });
}

let chronologicalButton = document.getElementById("chronological") as HTMLInputElement;

const changeSortMethod = () => {
    let newMethod = chronologicalButton.checked
        ? "chronological"
        : "alphabetical";
    sortMethod = newMethod;
    renderBooks(bookArray);
};

chronologicalButton?.addEventListener("input", changeSortMethod);
document.getElementById("alphabetical")
    ?.addEventListener("input", changeSortMethod);

const dateFilterForm = document.getElementById("date-filter-form") as HTMLFormElement;
dateFilterForm?.addEventListener("submit", (e: Event) => {
    e.preventDefault();
    const dateData = new FormData(dateFilterForm);
    const month = Number(dateData.get("month"));
    const year = Number(dateData.get("year"));
    if(month !== 0) {
        currentFilters["month"] = month;
    }
    currentFilters["year"] = year;
    search.value = "";
    changeResetVisibility("show");
    renderBooks(bookArray);
});

const obtainedFilterForm = document.getElementById("obtain-filter-form") as HTMLFormElement;
obtainedFilterForm?.addEventListener("submit", (e: Event) => {
    e.preventDefault();
    const data = new FormData(obtainedFilterForm);
    currentFilters.borrowed = Boolean(data.get("borrowed"));
    currentFilters.owned = Boolean(data.get("owned"));
    search.value = "";
    changeResetVisibility("show");
    renderBooks(bookArray);
});

(document.getElementById("author-filter-form") as HTMLFormElement)
    ?.addEventListener("submit", (e: Event) => {
        e.preventDefault();
        const authorInput = document.getElementById("author-filter-input") as HTMLInputElement;
        if(authorInput.value.trim().length > 0) {
            currentFilters.author = authorInput.value;
            search.value = "";
            changeResetVisibility("show");
            renderBooks(bookArray);
        }
    });

const filterResetButton = document.getElementById("reset-filters") as HTMLButtonElement;
filterResetButton?.addEventListener("click", () => {
    // Default values
    currentFilters = { borrowed: true, owned: true };
    search.value = "";
    changeResetVisibility("hide");
    renderBooks(bookArray);
});

let sortMethod = "chronological";
const renderBooks = async (books: CurrentBook[]) => {
    books = applyFilters(books);
    books.sort(sortMethod === "chronological" ? compareDates : compareLetters);
    const bookContainer = document.getElementById("book-container");
    if (!bookContainer) return;
    bookContainer.innerHTML = "";

    let bookYears: Number[] = [];
    for(const book of books) {
        if (sortMethod === "chronological") {
            const bookYear =
                book.obtained === "borrowed"
                    ? (new Date(book["date-borrowed"])).getFullYear()
                    : (new Date(book["date-bought"])).getFullYear();
            if (!bookYears.includes(bookYear)) {
                bookYears.push(bookYear);
                const yearHeading = document.createElement("h2");
                const line = document.createElement("hr");
                yearHeading.className = "listing-year";
                yearHeading.innerHTML = `<span class="bold">${bookYear}:</span>`;
                bookContainer.appendChild(yearHeading);
                bookContainer.appendChild(line);
            }
        }

        const listing = document.createElement("div");
        listing.className = "book-listing";
        if(book.cover) {
            const isUser = sessionStorage.getItem("guest") === "false";
            const coverUrl = isUser ? book.cover : await getCover(book.cover);
                if (coverUrl) {
                    listing.innerHTML += `
                        <img class="book-cover"
                        src="${coverUrl}"
                        alt="Book Cover"
                        tabindex="0">
                    `;
                }
        } else {
            listing.style.gridTemplateColumns = "1fr 1fr";
        }
        listing.innerHTML += `
            <div class="book-info">
                <h3><span class="bold book-name">${book["book-name"]}</span></h3>
                <h4>by <span class="bold">${book["author-name"]}</span></h4>
            </div>
        `;

        if (book.obtained === "borrowed") {
            const dateBorrowed = new Date(book["date-borrowed"]);
            listing.innerHTML += `
                <div class="when-obtained">
                    <h3><span class="bold">Borrowed On:</span></h3>
                    <h3>${dateBorrowed.getUTCMonth() + 1}/${dateBorrowed.getUTCDate()}/${dateBorrowed.getFullYear()}</h3>
                </div>
            `;
        } else {
            const dateBought = new Date(book["date-bought"]);
            listing.innerHTML += `
                <div class="when-obtained">
                    <h3><span class="bold">Obtained On:</span></h3>
                    <h3>
                    ${dateBought.getUTCMonth() + 1}/${dateBought.getUTCDate()}/${dateBought.getFullYear()}</h3>
                </div>
            `;
        }
        bookContainer.appendChild(listing);
        Array.from(listing.querySelectorAll(".book-cover, .book-name"))
            .forEach((cover) => cover.addEventListener("click", () => {
                window.location.href = `updatebook.html?id=${book["book-id"]}&type=${book.obtained}`;
            }));
    }
};

document.getElementById("add-book")?.addEventListener("click", () => {
    window.location.href = "newbook.html";
});

document.getElementById("download-data")?.addEventListener("click", () => {
    const bookData = JSON.stringify(bookArray, null, 4);
    const url = URL.createObjectURL(
        new Blob([bookData], {
            type: "application/json"
        })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "book-log.json";
    link.click();
    URL.revokeObjectURL(url);
});

const isCurrentBook = (obj: any): obj is CurrentBook => {
    return obj.obtained !== undefined;
}

const importOptions = document.getElementById("import-options") as HTMLFormElement;
importOptions?.addEventListener("submit", async (e: Event) => {

    e.preventDefault();
    const dataFile = document.getElementById("data-file") as HTMLInputElement;
    const jsonFile = dataFile?.files?.[0];
    dataFile.value = "";
    importOptions.classList.remove("active");
    if(!jsonFile) return;
    
    let content = JSON.parse(await jsonFile.text());
    content = content.filter(isCurrentBook);
    if(content.length === 0) {
        alert("Please provide a valid file with the correct details.")
        return;
    }
    
    const formData = new FormData(importOptions);
    const replacing = formData.get("import") === "replace";
    await addBooks(content as CurrentBook[], BookType.Current, replacing);

    bookArray = await getBooks();
    await renderBooks(bookArray);

});
