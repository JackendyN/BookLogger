import { getCoverFile } from "./coverstorage.js";
import { BookType } from "./storagemanager.js";
let csrfToken = "";
const API_URL = "https://backend-production-0ef9062d.up.railway.app";
const initializeCSRF = async () => {
    const response = await fetch(`${API_URL}/api/auth/csrf`, {
        credentials: "include"
    });
    if (!response.ok) {
        throw new Error("Could not initialize CSRF");
    }
    csrfToken = await response.text();
};
export const apiRequest = async (endpoint, options) => {
    await initializeCSRF();
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            "X-XSRF-TOKEN": csrfToken,
            ...options.headers
        }
    });
    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Network request failed");
    }
    return response.status === 204 ? null : response.text();
};
export const checkAuthentication = async () => {
    const response = await fetch(`${API_URL}/api/auth/me`, {
        method: "GET",
        credentials: "include"
    });
    if (response.status === 401 || !response.ok) {
        return false;
    }
    return response.ok;
};
export const addBookOnline = async (book, type) => {
    let mapping = "";
    if (type === BookType.Current) {
        mapping = book.obtained === "borrowed" ? "borrowed" : "bought";
    }
    else {
        mapping = "future";
    }
    try {
        const response = await apiRequest("/api/book/" + mapping, {
            method: "POST",
            credentials: "include",
            body: JSON.stringify(book)
        });
        alert(response);
    }
    catch (error) {
        alert(error);
    }
};
export const addBooksOnline = async (books, type, replacing) => {
    for (const book of books) {
        if (book.cover && !book["cover-public-id"]) {
            const file = await getCoverFile(book.cover);
            if (!file) {
                book.cover = undefined;
            }
            else {
                await saveCoverOnline(file);
            }
        }
    }
    const method = replacing ? "PUT" : "POST";
    if (type === BookType.Current) {
        const borrowed = books.filter(((book) => book.obtained === "borrowed"));
        const bought = books.filter(((book) => book.obtained === "bought"));
        try {
            await apiRequest(`/api/book/borrowed/all`, {
                method: method,
                body: JSON.stringify(borrowed)
            });
            const response = await apiRequest(`/api/book/bought/all`, {
                method: method,
                body: JSON.stringify(bought)
            });
            alert(response);
        }
        catch (error) {
            alert(error);
        }
    }
    else {
        try {
            const response = await apiRequest(`/api/book/future/all`, {
                method: method,
                body: JSON.stringify(books)
            });
            alert(response);
        }
        catch (error) {
            alert(error);
        }
    }
};
export const saveCoverOnline = async (imageFile) => {
    const data = new FormData();
    data.append('file', imageFile);
    await initializeCSRF();
    const response = await fetch(`${API_URL}/api/covers/upload`, {
        method: 'POST',
        body: data,
        credentials: 'include',
        headers: {
            "X-XSRF-TOKEN": csrfToken,
        }
    });
    // Maximum file size limit
    if (response.status === 413) {
        const message = await response.json();
        alert(message.detail);
    }
    if (!response.ok) {
        throw new Error('Image upload failed');
    }
    const imageInformation = await response.json();
    return imageInformation;
};
export const getBooksOnline = async (type) => {
    try {
        const response = await apiRequest("/api/book/" + type, {
            method: "GET",
        });
        return response ? JSON.parse(response) : [];
    }
    catch (error) {
        alert("Something went wrong. Please try again later.");
        return [];
    }
};
export const getBookByIDOnline = async (givenID, type) => {
    try {
        const response = await apiRequest(`/api/book/${type}/id`, {
            method: "POST",
            credentials: "include",
            body: JSON.stringify(givenID)
        });
        return response ? JSON.parse(response) : null;
    }
    catch (error) {
        alert(error);
        return null;
    }
};
export const updateBookOnline = async (id, updatedBook, type) => {
    try {
        const response = await apiRequest("/api/book/" + type, {
            method: "PUT",
            credentials: "include",
            body: JSON.stringify(updatedBook)
        });
        alert(response);
        return true;
    }
    catch (error) {
        alert(error);
        return false;
    }
};
export const deleteBookOnline = async (id, type) => {
    try {
        const response = await apiRequest("/api/book/delete", {
            method: "DELETE",
            body: JSON.stringify({
                bookId: id,
                type: type
            })
        });
        alert(response);
        return true;
    }
    catch (error) {
        alert(error);
        return false;
    }
};
