import { addBookOnline } from "./api.js";
export var BookType;
(function (BookType) {
    BookType[BookType["Current"] = 0] = "Current";
    BookType[BookType["Future"] = 1] = "Future";
})(BookType || (BookType = {}));
let isUser = sessionStorage.getItem("guest") === "false";
export const nextID = (type) => {
    const books = type === BookType.Current ? getBooks() : getFutureBooks();
    if (books.length === 0)
        return 1;
    return books[books.length - 1]["book-id"] + 1;
};
export const addBook = async (book, type) => {
    isUser = sessionStorage.getItem("guest") === "false";
    if (isUser) {
        await addBookOnline(book, type);
        return;
    }
    const storageItem = type === BookType.Current ? "local-books" : "future-local-books";
    const books = localStorage.getItem(storageItem);
    const currentBooks = books ? JSON.parse(books) : [];
    currentBooks.push(book);
    alert(book["book-name"] + " has been added to the local book collection!");
    localStorage.setItem(storageItem, JSON.stringify(currentBooks));
};
export const getBooks = () => {
    const books = localStorage.getItem("local-books");
    if (!books)
        return [];
    const parsedBooks = JSON.parse(books) || [];
    // Converting date objects, specific to current books
    parsedBooks.forEach((book) => {
        if (book.obtained === "bought") {
            book["date-bought"] = new Date(book["date-bought"]);
        }
        else {
            book["date-borrowed"] = new Date(book["date-borrowed"]);
            if (book["date-returned"]) {
                book["date-returned"] = new Date(book["date-returned"]);
            }
            if (book["date-due"]) {
                book["date-due"] = new Date(book["date-due"]);
            }
        }
    });
    return parsedBooks;
};
export const getFutureBooks = () => {
    const books = localStorage.getItem("future-local-books");
    if (!books)
        return [];
    const parsedBooks = JSON.parse(books) || [];
    return parsedBooks;
};
export const getBookByID = (givenID, type) => {
    const books = type === BookType.Current ? getBooks() : getFutureBooks();
    const foundBook = books.find((book) => book["book-id"] === givenID);
    if (!foundBook)
        return undefined;
    return foundBook;
};
export const updateBook = (id, updatedBook) => {
    const bookArray = getBooks();
    const currentBook = bookArray.find((book) => book["book-id"] === id);
    if (!currentBook)
        return false;
    const currentBookIndex = bookArray.indexOf(currentBook);
    if (currentBookIndex === -1)
        return false;
    bookArray.splice(currentBookIndex, 1, updatedBook);
    localStorage.setItem("local-books", JSON.stringify(bookArray));
    return true;
};
export const updateFutureBook = (id, updatedBook) => {
    const bookArray = getFutureBooks();
    const currentBook = bookArray.find((book) => book["book-id"] === id);
    if (!currentBook)
        return false;
    const currentBookIndex = bookArray.indexOf(currentBook);
    if (currentBookIndex === -1)
        return false;
    bookArray.splice(currentBookIndex, 1, updatedBook);
    localStorage.setItem("future-local-books", JSON.stringify(bookArray));
    return true;
};
export const deleteBook = (id) => {
    const bookArray = getBooks();
    const currentBook = bookArray.find((book) => book["book-id"] === id);
    if (!currentBook)
        return false;
    const currentBookIndex = bookArray.indexOf(currentBook);
    if (currentBookIndex === -1)
        return false;
    bookArray.splice(currentBookIndex, 1);
    localStorage.setItem("local-books", JSON.stringify(bookArray));
    return true;
};
export const deleteFutureBook = (id) => {
    const bookArray = getFutureBooks();
    const currentBook = bookArray.find((book) => book["book-id"] === id);
    if (!currentBook)
        return false;
    const currentBookIndex = bookArray.indexOf(currentBook);
    if (currentBookIndex === -1)
        return false;
    bookArray.splice(currentBookIndex, 1);
    localStorage.setItem("future-local-books", JSON.stringify(bookArray));
    return true;
};
