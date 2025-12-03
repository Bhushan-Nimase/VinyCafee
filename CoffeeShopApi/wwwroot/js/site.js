const API_BASE_URL = "https://localhost:7114/api";

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const navContainer = document.getElementById("auth-nav");

    if (navContainer) {
        if (token) {
            let adminLink = role === "Admin" ? `<li class="nav-item"><a class="nav-link text-warning" href="admin.html">Admin</a></li>` : "";
            navContainer.innerHTML = `
                ${adminLink}
                <li class="nav-item"><button onclick="logout()" class="btn btn-outline-light rounded-pill ms-3">Logout</button></li>
            `;
        } else {
            navContainer.innerHTML = `
                <li class="nav-item"><a class="nav-link" href="login.html">Login</a></li>
                <li class="nav-item"><a class="nav-link btn btn-gold ms-2 px-4" href="register.html">Join</a></li>
            `;
        }
    }
});

function logout() {
    localStorage.clear();
    window.location.href = "index.html";
}