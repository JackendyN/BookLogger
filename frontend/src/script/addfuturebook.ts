import { saveCoverOnline } from "./api.js";
import { FutureBook } from "./bookinterfaces";
import { addBook, BookType, nextID } from "./storagemanager.js";

document.getElementById("back")?.addEventListener("click", () => {
    window.location.href = "wishlist.html";
});

const isUser = sessionStorage.getItem("guest") === "false";
const futureBookForm = document.getElementById("future-book-form") as HTMLFormElement;
futureBookForm?.addEventListener("submit", async (e: Event) => {
    e.preventDefault();
    const formData = new FormData(futureBookForm);

    let cover = undefined;
    let coverPublicId = undefined;
    const coverInput = document.getElementById("cover") as HTMLInputElement;
        if(isUser) {
            const imageFile = coverInput.files?.[0];
            if(imageFile) {
                const onlineImage = await saveCoverOnline(imageFile);
                cover = onlineImage.url;
                coverPublicId = onlineImage["cover-public-id"];
            }
    
        } else {
            const coverId = coverInput.dataset.coverId;
            if (coverId) {
                cover = coverId;
            }
        }

    let obtained = formData.get("obtained")?.toString();
    const location = formData.get("location");
    const newFutureBook: FutureBook = {
        "book-id": await nextID(1),
        "book-name": formData.get("book-name")?.toString() || "",
        "author-name": formData.get("author-name")?.toString() || "",
        cover: cover,
        "cover-public-id": coverPublicId,
        obtaining: obtained === "borrowing" ? "borrowing" : "owning",
        location: location?.toString()
    };
    await addBook(newFutureBook, BookType.Future);
    window.location.href = "wishlist.html";
});