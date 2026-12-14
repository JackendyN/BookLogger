import { getBookByID, updateBook, deleteBook } from "./storagemanager.js";
import { getCover, deleteCover } from "./coverstorage.js";
import { hideInputs, showInputs } from "./bookform.js";
import { saveCoverOnline } from "./api.js";
let bookId;
document.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(window.location.search);
    bookId = Number(params.get("id"));
    const type = String(params.get("type"));
    if (!bookId || !type)
        errorRedirect();
    const bookUpdating = await getBookByID(bookId, type);
    if (!bookUpdating) {
        errorRedirect();
        return;
    }
    const updateForm = document.getElementById("update-form");
    if (!updateForm)
        errorRedirect();
    const nameField = document.getElementById("book-name");
    const authorField = document.getElementById("author-name");
    const readingCheck = document.getElementById("reading");
    const coverPreview = document.getElementById("cover-preview");
    nameField.value = bookUpdating["book-name"];
    authorField.value = bookUpdating["author-name"];
    readingCheck.checked = bookUpdating.reading;
    if (bookUpdating.cover) {
        const isUser = sessionStorage.getItem("guest") === "false";
        const coverUrl = isUser ? bookUpdating.cover : await getCover(bookUpdating.cover);
        coverPreview.src = coverUrl || "";
    }
    const borrowedValues = document.getElementById("borrowed-values");
    const boughtValues = document.getElementById("bought-values");
    const borrowElements = borrowedValues?.querySelectorAll("label");
    const boughtElements = boughtValues?.querySelectorAll("label");
    if (!borrowedValues || !boughtValues || !boughtElements || !borrowElements) {
        errorRedirect();
    }
    else {
        if (bookUpdating?.obtained === "bought") {
            borrowedValues.setAttribute("aria-hidden", "true");
            boughtValues.setAttribute("aria-hidden", "false");
            hideInputs(Array.from(borrowElements));
            showInputs(Array.from(boughtElements));
            const dateBoughtField = document.getElementById("date-bought");
            const boughtFromField = document.getElementById("bought-from");
            dateBoughtField.valueAsDate = new Date(bookUpdating["date-bought"]);
            if (bookUpdating["bought-from"]) {
                boughtFromField.value = bookUpdating["bought-from"];
            }
        }
        else if (bookUpdating?.obtained === "borrowed") {
            borrowedValues.setAttribute("aria-hidden", "false");
            boughtValues.setAttribute("aria-hidden", "true");
            hideInputs(Array.from(boughtElements));
            showInputs(Array.from(borrowElements));
            const returnedField = document.getElementById("returned");
            const dateBorrowedField = document.getElementById("date-borrowed");
            const dateDueField = document.getElementById("date-due");
            const dateReturnedField = document.getElementById("date-returned");
            const borrowedFromField = document.getElementById("borrowed-from");
            returnedField.checked = bookUpdating.returned;
            dateBorrowedField.valueAsDate = new Date(bookUpdating["date-borrowed"]);
            if (bookUpdating["date-returned"]) {
                dateReturnedField.valueAsDate = new Date(bookUpdating["date-returned"]);
            }
            if (bookUpdating["date-due"]) {
                dateDueField.valueAsDate = new Date(bookUpdating["date-due"]);
            }
            if (bookUpdating["borrowed-from"]) {
                borrowedFromField.value = bookUpdating["borrowed-from"];
            }
        }
    }
    updateForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        let updatedBook;
        const isUser = sessionStorage.getItem("guest") === "false";
        const coverInput = document.getElementById("cover");
        let cover;
        let coverPublicId;
        if (isUser) {
            const imageFile = coverInput.files?.[0];
            if (imageFile) {
                const onlineImage = await saveCoverOnline(imageFile);
                cover = onlineImage.url;
                coverPublicId = onlineImage["cover-public-id"];
            }
        }
        else {
            cover = coverInput.dataset.coverId;
        }
        if (bookUpdating?.obtained === "bought") {
            updatedBook = {
                "book-id": bookId,
                "book-name": nameField.value,
                "author-name": authorField.value,
                reading: readingCheck.checked,
                cover: cover || bookUpdating.cover,
                "cover-public-id": coverPublicId,
                obtained: "bought",
                "date-bought": new Date(document.getElementById("date-bought").value),
                "bought-from": document.getElementById("bought-from").value || "",
            };
        }
        else {
            updatedBook = {
                "book-id": bookId,
                "book-name": nameField.value,
                "author-name": authorField.value,
                reading: readingCheck.checked,
                cover: cover || bookUpdating.cover,
                "cover-public-id": coverPublicId,
                obtained: "borrowed",
                "date-borrowed": new Date(document.getElementById("date-borrowed").value),
                returned: document.getElementById("returned").checked,
                "date-due": document.getElementById("date-due").valueAsDate || undefined,
                "date-returned": document.getElementById("date-returned").valueAsDate || undefined,
                "borrowed-from": document.getElementById("borrowed-from").value,
            };
        }
        if (await updateBook(bookId, updatedBook, type)) {
            window.location.href = "books.html";
        }
        else {
            alert("Something went wrong. Please try again.");
        }
    });
    const removeButton = document.getElementById("remove-book");
    removeButton?.addEventListener("click", async () => {
        if (window.confirm("Are you SURE you want to remove this book?")) {
            if (await deleteBook(bookId)) {
                if (bookUpdating.cover) {
                    if (await deleteCover(bookUpdating.cover)) {
                        console.log("Cover has also been deleted.");
                    }
                    else {
                        console.log("Cover could not be deleted.");
                    }
                }
                alert(`${bookUpdating["book-name"]} has been removed.`);
                window.location.href = "books.html";
            }
            else {
                alert("Something went wrong. The book was not deleted.");
            }
        }
    });
});
const errorRedirect = () => {
    alert("Something went wrong. Try again later.");
    window.location.href = "books.html";
};
