import { ensureSeedData } from "./data/seedData.js";
import { initPublicNavbar } from "./components/navbar.js";

document.addEventListener("DOMContentLoaded", () => {
    ensureSeedData();
    initPublicNavbar("");
});
