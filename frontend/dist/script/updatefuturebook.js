import { getBookByID, updateFutureBook, deleteFutureBook } from "./storagemanager.js";
import { getCover, deleteCover } from "./coverstorage.js";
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
    const updateForm = document.getElementById("future-update-form");
    if (!updateForm)
        errorRedirect();
    const nameField = document.getElementById("book-name");
    const authorField = document.getElementById("author-name");
    const coverPreview = document.getElementById("cover-preview");
    const locationField = document.getElementById("location");
    nameField.value = bookUpdating["book-name"];
    authorField.value = bookUpdating["author-name"];
    if (bookUpdating.cover) {
        const isUser = sessionStorage.getItem("guest") === "false";
        const coverUrl = isUser ? bookUpdating.cover : await getCover(bookUpdating.cover);
        coverPreview.src = coverUrl || "";
    }
    if (bookUpdating.location) {
        locationField.value = bookUpdating.location;
    }
    updateForm.addEventListener("submit", async (e) => {
        e.preventDefault();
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
        const updatedBook = {
            "book-id": bookId,
            "book-name": nameField.value,
            "author-name": authorField.value,
            cover: cover || bookUpdating.cover,
            "cover-public-id": coverPublicId,
            obtaining: bookUpdating.obtaining,
            location: locationField.value || "",
        };
        if (await updateFutureBook(bookId, updatedBook)) {
            window.location.href = "wishlist.html";
        }
        else {
            alert("Something went wrong. Please try again.");
        }
    });
    const removeButton = document.getElementById("remove-book");
    removeButton?.addEventListener("click", async () => {
        if (window.confirm("Are you SURE you want to remove this book?")) {
            if (await deleteFutureBook(bookId)) {
                if (bookUpdating.cover) {
                    if (await deleteCover(bookUpdating.cover)) {
                        console.log("Cover has also been deleted.");
                    }
                    else {
                        console.log("Cover could not be deleted.");
                    }
                }
                window.location.href = "wishlist.html";
            }
            else {
                alert("Something went wrong. The book was not deleted.");
            }
        }
    });
});
document.getElementById("move-book")?.addEventListener("click", async () => {
    if (confirm("This action will move this book to the book log and remove it from the wishlist. Only proceed if you are SURE.")) {
        window.location.href = "newbook.html?moving=true&id=" + bookId;
    }
});
const errorRedirect = () => {
    alert("Something went wrong. Try again later.");
    window.location.href = "wishlist.html";
};
