// Shared behavior between books.html and wishlist.html

document.getElementById("back")?.addEventListener("click", () => {
    window.location.href = "home.html"
});

const showFilterMenu = (elementId: string) => {
    document.getElementById(elementId)?.classList.toggle("active");
};

const menuButtons: Record<string, string> = {
    "filter-button": "filter-menu",
    "date-button": "date-submenu",
    "obtained-button": "obtain-submenu",
    "author-button": "author-submenu",
    "order-button": "set-order-form"
};

Object.entries(menuButtons).forEach(([buttonId, menuId]) => {
    document.getElementById(buttonId)?.addEventListener("click", () => {
        showFilterMenu(menuId);
    });
});

export const changeResetVisibility = (status: "show" | "hide") => {
    const filterResetButton = document.getElementById("reset-filters") as HTMLButtonElement;
    if(!filterResetButton) return;
    if(status === "show") {
        filterResetButton.setAttribute("aria-hidden", "false");
        filterResetButton.style.display = "block";
    } else {
        filterResetButton.setAttribute("aria-hidden", "true");
        filterResetButton.style.display = "none";
    }
}

const dataFileInput = document.getElementById("data-file") as HTMLInputElement;
dataFileInput?.addEventListener("change", () => {
    const jsonFile = dataFileInput.files?.[0];
    const importOptions = document.getElementById("import-options");
    if(!jsonFile) return;
    if (!jsonFile.name.endsWith(".json")) {
        alert("Please select a JSON file.");
        importOptions?.classList.remove("active"); 
        dataFileInput.value = "";
        return;
    }
    importOptions?.classList.add("active");
    if(sessionStorage.getItem("guest") === "false") {
        const warning = document.getElementById("guest-warning");
        if(!warning) return;
        warning.style.display = "none";
    }
});
