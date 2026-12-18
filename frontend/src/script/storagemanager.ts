import {  CurrentBook, FutureBook } from "./bookinterfaces";
import { addBookOnline, addBooksOnline, checkAuthentication, deleteBookOnline, getBookByIDOnline, getBooksOnline, updateBookOnline } from "./api.js";
import { deleteCover, saveCover } from "./coverstorage.js";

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

export const addBooks = async (books: CurrentBook[] | FutureBook[], type: BookType, replacing: boolean) => {
    isUser = sessionStorage.getItem("guest") === "false";
    if(isUser) {
        await addBooksOnline(books, type, replacing);
        return;
    }

    let currentBooks: CurrentBook[] | FutureBook[]
    const storageItem = type === BookType.Current ? "local-books" : "future-local-books";
    const storedBooks = localStorage.getItem(storageItem);
    currentBooks = storedBooks ? JSON.parse(storedBooks) : [];
    
    if(replacing) {
        for(const book of currentBooks) {
            if(book.cover && !book["cover-public-id"]) {
                await deleteCover(book.cover);
            }
        }
        currentBooks = books;
    } else {
        currentBooks = currentBooks.concat(books) as CurrentBook[] | FutureBook[];
    }

    for(const book of currentBooks) {
        if(book["cover-public-id"] !== undefined && book.cover !== undefined) {
            const url = URL.parse(book.cover);
            if(!url) continue;
            await fetch(url)
                .then(res => res.blob())
                .then(blob => {
                    const coverId = crypto.randomUUID();
                    saveCover(coverId, blob as File);
                    book.cover = coverId;
                    book["cover-public-id"] = undefined;
                });
        }
    }

    localStorage.setItem(storageItem, JSON.stringify(currentBooks));
    alert("The local book collection has been updated!")
}

export const getBooks = async (): Promise<CurrentBook[]> => {
    if(isUser) {
        const books = await getBooksOnline("current");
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
        return books as FutureBook[];
    }

    const books = localStorage.getItem("future-local-books");
    if (!books) return [];
    const parsedBooks = JSON.parse(books) || [];
    return parsedBooks;
}

export const getBookByID = async (givenID: number, type: string) => {
    if(isUser) {
        return await getBookByIDOnline(givenID, type);
    }
    
    const books = type === "borrowed" || type === "bought" ? await getBooks() : await getFutureBooks();
    const foundBook = books.find((book) => book["book-id"] === givenID);
    if(!foundBook) return undefined;
    return foundBook;
}

export const updateBook = async (id: number, updatedBook: CurrentBook, type: string): Promise<boolean> => {
    if(isUser) {
        return await updateBookOnline(id, updatedBook, type);
    }

    const bookArray = await getBooks();
    const currentBook = bookArray.find((book) => book["book-id"] === id);
    if(!currentBook) return false;
    const currentBookIndex = bookArray.indexOf(currentBook);
    if(currentBookIndex === -1) return false;
    bookArray.splice(currentBookIndex, 1, updatedBook);
    localStorage.setItem("local-books", JSON.stringify(bookArray));
    alert(`${updatedBook["book-name"]} has been updated.`);
    return true;
}

export const updateFutureBook = async (id: number, updatedBook: FutureBook): Promise<boolean> => {
    if(isUser) {
        return await updateBookOnline(id, updatedBook, "future");
    }

    const bookArray = await getFutureBooks();
    const currentBook = bookArray.find((book) => book["book-id"] === id);
    if(!currentBook) return false;
    const currentBookIndex = bookArray.indexOf(currentBook);
    if(currentBookIndex === -1) return false;
    bookArray.splice(currentBookIndex, 1, updatedBook);
    localStorage.setItem("future-local-books", JSON.stringify(bookArray));
    alert(`${updatedBook["book-name"]} has been updated.`);
    return true;
}

export const deleteBook = async (id: number, type: string): Promise<boolean> => {
    if(isUser) {
        return await deleteBookOnline(id, type);
    }

    const bookArray = await getBooks();
    const currentBook = bookArray.find((book) => book["book-id"] === id);
    if(!currentBook) return false;
    const currentBookIndex = bookArray.indexOf(currentBook);
    if(currentBookIndex === -1) return false;
    bookArray.splice(currentBookIndex, 1);
    localStorage.setItem("local-books", JSON.stringify(bookArray));
    alert(`${currentBook["book-name"]} has been removed.`);
    return true;
}

export const deleteFutureBook = async (id: number): Promise<boolean> => {
    if(isUser) {
        return await deleteBookOnline(id, "future");
    }
    
    const bookArray = await getFutureBooks();
    const currentBook = bookArray.find((book) => book["book-id"] === id);
    if(!currentBook) return false;
    const currentBookIndex = bookArray.indexOf(currentBook);
    if(currentBookIndex === -1) return false;
    bookArray.splice(currentBookIndex, 1);
    localStorage.setItem("future-local-books", JSON.stringify(bookArray));
    alert(`${currentBook["book-name"]} has been removed from wishlist.`);
    return true;
}
