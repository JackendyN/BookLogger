import { CurrentBook, FutureBook } from "./bookinterfaces";
import { addBook, nextID, BookType, getBookByID, deleteBook, deleteFutureBook } from "./storagemanager.js";
import { hideInputs, showInputs } from "./bookform.js";
import { saveCoverOnline } from "./api.js";
import { getCover } from "./coverstorage.js";

const isUser = sessionStorage.getItem("guest") === "false";

document.getElementById("back")?.addEventListener("click", () => {
    window.location.href = "books.html";
});

let movingBook: boolean;
let deletedBook: FutureBook;

document.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(window.location.search);
    movingBook = Boolean(params.get("moving"));
    if(movingBook) {

        const deletedBookId = Number(params.get("id"));
        deletedBook = await getBookByID(deletedBookId, "future") as FutureBook;
        if(!deletedBook) return;
        const name = document.getElementById("book-name") as HTMLInputElement;
        const author = document.getElementById("author-name") as HTMLInputElement;
        const coverPreview = document.getElementById("cover-preview") as HTMLImageElement;
        
        name.value = deletedBook["book-name"];
        author.value = deletedBook["author-name"];

        if(deletedBook.cover) {
            const prevCover = isUser ? deletedBook.cover : await getCover(deletedBook.cover);
            if(prevCover) coverPreview.src = prevCover;
        }
        
    }
});

const obtainSelect = document.getElementById("obtain-select") as HTMLSelectElement;
const borrowedValues = document.getElementById("borrowed-values");
const boughtValues = document.getElementById("bought-values");
obtainSelect.addEventListener("change", () => {
    if(!borrowedValues || !boughtValues) return;
    const borrowElements = borrowedValues.querySelectorAll("label");
    const boughtElements = boughtValues.querySelectorAll("label");
    if(obtainSelect.value === "bought") {
        borrowedValues.setAttribute("aria-hidden", "true");
        boughtValues.setAttribute("aria-hidden", "false");
        hideInputs(Array.from(borrowElements));
        showInputs(Array.from(boughtElements));
    } else if(obtainSelect.value === "borrowed") {
        borrowedValues.setAttribute("aria-hidden", "false");
        boughtValues.setAttribute("aria-hidden", "true");
        hideInputs(Array.from(boughtElements));
        showInputs(Array.from(borrowElements));
    }
});

const bookForm = document.getElementById("book-form") as HTMLFormElement;
bookForm?.addEventListener("submit", async (e: Event) => {
    e.preventDefault();
    let newBook: CurrentBook;
    const formData = new FormData(bookForm);
    const bookInformation: { // TODO: Collapse into only needing newBook
        name: string | undefined,
        author: string | undefined,
        isReading: boolean | undefined,
        obtained: string | undefined,
        cover?: string | undefined,
        coverPublicId?: string | undefined,
        dateBorrowed?: string | undefined,
        returned?: boolean | undefined,
        dateDue?: string | undefined,
        dateReturned?: string | undefined,
        borrowedFrom?: string | undefined,
        dateBought?: string | undefined,
        boughtFrom?: string | undefined,
    } = {
        name: formData.get("book-name")?.toString(),
        author: formData.get("author-name")?.toString(),
        isReading: Boolean(formData.get("reading")),
        obtained: formData.get("obtained")?.toString(),
    };

    if(movingBook) {
        bookInformation.cover = deletedBook.cover;
        bookInformation.coverPublicId = deletedBook["cover-public-id"];
    }

    const coverInput = document.getElementById("cover") as HTMLInputElement;
    if(isUser) {
        const imageFile = coverInput.files?.[0];
        if(imageFile) {
            const onlineImage = await saveCoverOnline(imageFile);
            bookInformation.cover = onlineImage.url;
            bookInformation.coverPublicId = onlineImage["cover-public-id"];
        }
    

    } else {
        const coverId = coverInput.dataset.coverId;
        if (coverId) {
            bookInformation.cover = coverId;
        }
    }

    if(bookInformation.obtained == "borrowed") {
        bookInformation.dateBorrowed = formData.get("date-borrowed")?.toString();
        bookInformation.returned = Boolean(formData.get("returned"));

        const dateDue = formData.get("date-due")?.toString();
        if(dateDue) {
            bookInformation.dateDue = dateDue;
        }
        const dateReturned = formData.get("date-returned")?.toString();
        if(dateReturned) {
            bookInformation.dateReturned = dateReturned;
        }
        const borrowedFrom = formData.get("borrowed-from")?.toString();
        if(borrowedFrom) {
            bookInformation.borrowedFrom = borrowedFrom;
        }

        newBook = {
            "book-id": await nextID(0),
            "book-name": bookInformation.name || "",
            "author-name": bookInformation.author || "",
            reading: bookInformation.isReading || false,
            obtained: "borrowed",
            cover: bookInformation.cover,
            "cover-public-id": bookInformation.coverPublicId,
            "date-borrowed": new Date(bookInformation.dateBorrowed as string),
            returned: bookInformation.returned,
            "date-due": new Date(bookInformation.dateDue as string),
            "date-returned": new Date(bookInformation.dateReturned as string),
            "borrowed-from": bookInformation.borrowedFrom,
        }

    } else if(bookInformation.obtained == "bought") {
        bookInformation.dateBought = formData.get("date-bought")?.toString();
        const boughtFrom = formData.get("borrowed-from")?.toString();
        if(boughtFrom) {
            bookInformation.boughtFrom = boughtFrom;
        }

        newBook = {
            "book-id": await nextID(0),
            "book-name": bookInformation.name || "",
            "author-name": bookInformation.author || "",
            reading: bookInformation.isReading || false,
            obtained: "bought",
            cover: bookInformation.cover,
            "cover-public-id": bookInformation.coverPublicId,
            "date-bought": new Date(bookInformation.dateBought as string),
            "bought-from": bookInformation.boughtFrom,
        }

    } else {
        console.log("Something went wrong.")
        return;
    }

    await addBook(newBook, BookType.Current);
    if(movingBook) await deleteFutureBook(deletedBook["book-id"]);
    window.location.href = "books.html";
});