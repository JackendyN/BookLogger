const fs = require("fs");

fs.cpSync("src/html", "dist", {
    recursive: true
});

fs.cpSync("src/css", "dist/css", {
    recursive: true
});

fs.cpSync("assets", "dist/assets", {
    recursive: true
});