import { saveCover, deleteCover } from "./coverstorage.js";

export const hideInputs = (elements: HTMLLabelElement[]): void => {
    elements.forEach((element) => {
        element.hidden = true;
        element.setAttribute("aria-hidden", "true");
        const nextInput = element.querySelector("input");
        if(nextInput) {
            nextInput.disabled = true;
        }
    });
}

export const showInputs = (elements: HTMLLabelElement[]): void => {
    elements.forEach((element) => {
        element.hidden = false;
        element.setAttribute("aria-hidden", "false");
        const nextInput = element.querySelector("input");
        if(nextInput) {
            nextInput.disabled = false;
        }
    });
}

const isUser = sessionStorage.getItem("guest") === "false";
const imageInput = document.getElementById("cover") as HTMLInputElement;
const imagePreview = document.getElementById("cover-preview") as HTMLImageElement;
imageInput?.addEventListener("change", async () => {
    const imageFile = imageInput.files?.[0];
    if(!imageFile) return;
    if(!imageFile.type.startsWith("image/")) {
        imageInput.value = "";
        imagePreview.src = "";
        alert("Please select an image.");
        return;
    }
    if(Math.round((imageFile.size/1024)) > 100) {
        imageInput.value = "";
        imagePreview.src = "";
        alert("The image is too large.");
        return;
    }

    
    if(!imagePreview) return;
    imagePreview.src = URL.createObjectURL(imageFile);
    if(isUser) return; // Images for users are handled elsewhere

    const coverId = crypto.randomUUID();
    await saveCover(coverId, imageFile);
    imageInput.dataset.coverId = coverId;
});

document.getElementById("back")?.addEventListener("click", async () => {
    if(imageInput.dataset.coverId) {
        await deleteCover(imageInput.dataset.coverId);
    }

    if(window.location.href.includes("newbook.html") 
        || window.location.href.includes("updatebook.html")) {
        window.location.href = "books.html";
    } else if(window.location.href.includes("newfuturebook.html") 
        || window.location.href.includes("updatefuturebook.html")) {
        window.location.href = "wishlist.html";
    } else {
        window.location.href = "home.html";
    }
    
});