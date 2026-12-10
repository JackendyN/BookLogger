import { CurrentBook, FutureBook, OnlineCover } from "./bookinterfaces.js";
import { BookType } from "./storagemanager.js";

let csrfToken: string = "";
const API_URL = "http://localhost:8080";

const initializeCSRF = async () => {
    const response = await fetch(`${API_URL}/api/auth/csrf`, {
        credentials: "include"
    });

    if(!response.ok) {
        throw new Error("Could not initialize CSRF");
    }

    csrfToken = await response.text();
}

export const apiRequest = async (endpoint: string, options: RequestInit) => {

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

    if(!response.ok) {
        const message = await response.text();
        throw new Error(message || "Network request failed");
    }

    return response.status === 204 ? null : response.text();

}

export const checkAuthentication = async (): Promise<boolean | null> => {
    const response = await fetch(`${API_URL}/api/auth/me`, {
        method: "GET",
        credentials: "include"
    });

    if (response.status === 401 || !response.ok) {
        return false;
    }

    return response.ok;
}

export const addBookOnline = async (book: CurrentBook | FutureBook, type: BookType) => {
    delete (book as {"book-id"?: number})["book-id"]; // Omit given ID, online data assigns own
    let mapping = "";
    if(type === BookType.Current) {
        mapping = (book as CurrentBook).obtained === "borrowed" ? "borrowed" : "bought";
    } else {
        mapping = "future"
    }

    try {
        const response = await apiRequest("/api/book/add/" + mapping, {
            method: "POST",
            credentials: "include",
            body: JSON.stringify(book)
        });
        alert(response);

    } catch(error) {
        alert(error);
    }
}

export const saveCoverOnline = async (imageFile: File): Promise<OnlineCover> => {
    
    const data: FormData = new FormData();
    data.append('file', imageFile);
    
    await initializeCSRF();
    const response = await fetch(`${API_URL}/api/covers/upload`, {
            method: 'POST',
            body: data,
            credentials: 'include',
            headers: {
                "X-XSRF-TOKEN": csrfToken,
            }
        }
    );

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

}

export const getBooksOnline = async (type: string): Promise<CurrentBook[] | FutureBook[]> => {
    try {

        const response = await apiRequest("/api/book/get/" + type, {
            method: "GET",
            credentials: "include"
        });
        
        return response ? JSON.parse(response) : [];

    } catch(error) {
        alert("Something went wrong. Please try again later.");
        return [];
    }
}


