import fs from "node:fs";
fs.writeFileSync(
  "index.html",
  fs
    .readFileSync("site/index.html", "utf8")
    .replaceAll("./assets/", "./site/assets/")
    .replace("./icon.svg", "./site/icon.svg"),
);
