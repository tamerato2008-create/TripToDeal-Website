import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const header = fs.readFileSync(path.join(root, "partials/header.html"), "utf8").trim();
const footer = fs.readFileSync(path.join(root, "partials/footer.html"), "utf8").trim();

const shellScript = `
<script defer>
(function () {
  var btn = document.querySelector('.tdd-menu-toggle');
  var nav = document.getElementById('tdd-main-menu');
  if (!btn || !nav) return;
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
  });
})();
</script>`;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "partials") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.endsWith(".html")) {
      let html = fs.readFileSync(full, "utf8");
      if (!html.includes("data-shell-slot")) continue;
      html = html
        .replace(/<!--\s*HEADER_SLOT\s*-->[\s\S]*?<!--\s*\/HEADER_SLOT\s*-->/g, header)
        .replace(/<!--\s*FOOTER_SLOT\s*-->[\s\S]*?<!--\s*\/FOOTER_SLOT\s*-->/g, footer + "\n" + shellScript);
      fs.writeFileSync(full, html, "utf8");
    }
  }
}

walk(root);
