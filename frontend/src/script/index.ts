import { apiRequest, checkAuthentication } from "./api.js";

const sendCredentials = async (requestType: "login" | "register") => {
    const username = (document.getElementById("username") as HTMLInputElement).value;
    const password = (document.getElementById("password") as HTMLInputElement).value;
    const form = document.getElementById("login-form") as HTMLFormElement;
    if(!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    try {
        const response = await apiRequest("/api/auth/" + requestType, {
            method: "POST",
            credentials: "include",
            body: JSON.stringify({
                username: username,
                password: password
            })
        });
        
        alert(response);
        if(requestType === "login") {
            sessionStorage.setItem("guest", "false");
            window.location.href = "home.html";
        }

    } catch(error) {
        alert(error);
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    try {
        const authenticated = await checkAuthentication();
        if(authenticated) {
            sessionStorage.setItem("guest", "false");
            window.location.href = "home.html";
        }
    } catch(error) {
        alert(error);
    }

});

const loginButton = document.getElementById("login-button");
loginButton?.addEventListener("click", async (e: Event) => {
    e.preventDefault();
    sendCredentials("login");
});

const registerButton = document.getElementById("register");
registerButton?.addEventListener("click", async (e: Event) => {
    e.preventDefault();
    sendCredentials("register");
});

const guestButton = document.getElementById("guest");
guestButton?.addEventListener("click", (e) => {
    e.preventDefault();
    sessionStorage.setItem("guest", "true");
    window.location.href = "home.html";
});
