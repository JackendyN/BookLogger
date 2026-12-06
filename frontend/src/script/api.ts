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
