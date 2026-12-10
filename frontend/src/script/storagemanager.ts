import {  CurrentBook, FutureBook } from "./bookinterfaces";
import { addBookOnline, checkAuthentication, getBooksOnline } from "./api.js";

export enum BookType {
    Current,
    Future
}

let isUser = sessionStorage.getItem("guest") === "false";
document.addEventListener("DOMContentLoaded", async () => {
    if(isUser && !window.location.href.endsWith("index.html")) {
        const authenticated = await checkAuthentication();
        if(!authenticated) {
            window.location.href = "index.html";
        }
    }
});

export const nextID = async (type: BookType): Promise<number> => { // 0 = Current, 1 = Future
    const books = type === BookType.Current ? await getBooks() : await getFutureBooks();
    if(books.length === 0) return 1;
    return books[books.length - 1]["book-id"] + 1;
}

export const addBook = async (book: CurrentBook | FutureBook, type: BookType) => {
    isUser = sessionStorage.getItem("guest") === "false";
    if(isUser) {
        await addBookOnline(book, type);
        return;
    }

    const storageItem = type === BookType.Current ? "local-books" : "future-local-books";
    const books = localStorage.getItem(storageItem);
    const currentBooks = books ? JSON.parse(books) : [];
    currentBooks.push(book);
    alert(book["book-name"] + " has been added to the local book collection!")
    localStorage.setItem(storageItem, JSON.stringify(currentBooks));
}

export const getBooks = async (): Promise<CurrentBook[]> => {
    if(isUser) {
        const books = await getBooksOnline("current");
        console.log(JSON.stringify(books));
        return books as CurrentBook[];
    }

    const books = localStorage.getItem("local-books");
    if (!books) return [];
    const parsedBooks = JSON.parse(books) || [];

    // Converting date objects, specific to current books
    parsedBooks.forEach((book: CurrentBook) => {
        if (book.obtained === "bought") {
            book["date-bought"] = new Date(book["date-bought"]);
        } else {
            book["date-borrowed"] = new Date(book["date-borrowed"]);

            if (book["date-returned"]) {
                book["date-returned"] = new Date(book["date-returned"]);
            }
            if(book["date-due"]) {
                book["date-due"] = new Date(book["date-due"]);
            }
        }
    });

    return parsedBooks;
};

export const getFutureBooks = async (): Promise<FutureBook[]> => {
    if(isUser) {
        const books = await getBooksOnline("future");
        console.log(JSON.stringify(books));
        return books as FutureBook[];
    }

    const books = localStorage.getItem("future-local-books");
    if (!books) return [];
    const parsedBooks = JSON.parse(books) || [];
    return parsedBooks;
}

export const getBookByID = async (givenID: Number, type: BookType) => {
    const books = type === BookType.Current ? await getBooks() : await getFutureBooks();
    const foundBook = books.find((book) => book["book-id"] === givenID);
    if(!foundBook) return undefined;
    return foundBook;
}

export const updateBook = async (id: Number, updatedBook: CurrentBook): Promise<boolean> => {
    const bookArray = await getBooks();
    const currentBook = bookArray.find((book) => book["book-id"] === id);
    if(!currentBook) return false;
    const currentBookIndex = bookArray.indexOf(currentBook);
    if(currentBookIndex === -1) return false;
    bookArray.splice(currentBookIndex, 1, updatedBook);
    localStorage.setItem("local-books", JSON.stringify(bookArray));
    return true;
}

export const updateFutureBook = async (id: Number, updatedBook: FutureBook): Promise<boolean> => {
    const bookArray = await getFutureBooks();
    const currentBook = bookArray.find((book) => book["book-id"] === id);
    if(!currentBook) return false;
    const currentBookIndex = bookArray.indexOf(currentBook);
    if(currentBookIndex === -1) return false;
    bookArray.splice(currentBookIndex, 1, updatedBook);
    localStorage.setItem("future-local-books", JSON.stringify(bookArray));
    return true;
}

export const deleteBook = async (id: Number): Promise<boolean> => {
    const bookArray = await getBooks();
    const currentBook = bookArray.find((book) => book["book-id"] === id);
    if(!currentBook) return false;
    const currentBookIndex = bookArray.indexOf(currentBook);
    if(currentBookIndex === -1) return false;
    bookArray.splice(currentBookIndex, 1);
    localStorage.setItem("local-books", JSON.stringify(bookArray));
    return true;
}

export const deleteFutureBook = async (id: Number): Promise<boolean> => {
    const bookArray = await getFutureBooks();
    const currentBook = bookArray.find((book) => book["book-id"] === id);
    if(!currentBook) return false;
    const currentBookIndex = bookArray.indexOf(currentBook);
    if(currentBookIndex === -1) return false;
    bookArray.splice(currentBookIndex, 1);
    localStorage.setItem("future-local-books", JSON.stringify(bookArray));
    return true;
}