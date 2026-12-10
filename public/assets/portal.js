// Builds the Projects and Teachers pages from the JSON files.
// To change what's listed, edit /projects.json or /teachers/links.json, not this file.
import qrcode from "/vendor/qrcode.mjs";

const page = document.body.dataset.page;

if (page === "projects") renderProjects();
if (page === "teachers") renderTeacherLinks();

// ---------- Projects ----------

async function renderProjects() {
  const target = document.getElementById("projects");
  const data = await loadJson("/projects.json", target);
  if (!data) return;

  target.replaceChildren(
    ...data.projects.map((project) => {
      const url = safeUrl(project.url);
      const card = el("article", { class: "card project" });

      const qrButton = el("button", {
        class: "qr-thumb",
        type: "button",
        "aria-label": `Show the QR code for ${project.title}`,
      });
      qrButton.innerHTML = qrSvg(url, project.title);
      qrButton.addEventListener("click", () => showQr(project.title, url));

      const body = el("div", { class: "card-body" }, [
        el("h2", {}, [project.title]),
        el("p", {}, [project.description || ""]),
        tagList(project.tags),
        el("div", { class: "actions" }, [
          el("a", { class: "button", href: url, target: "_blank", rel: "noopener" }, ["Open"]),
          buttonEl("Show QR", () => showQr(project.title, url), "button secondary"),
        ]),
      ]);

      card.append(qrButton, body);
      return card;
    }),
  );
}

function showQr(title, url) {
  const dialog = document.getElementById("qr-dialog");
  document.getElementById("qr-title").textContent = title;
  document.getElementById("qr-big").innerHTML = qrSvg(url, title);
  document.getElementById("qr-url").textContent = shortUrl(url);
  dialog.showModal();
}

// Click outside the QR card to close it.
document.getElementById("qr-dialog")?.addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});

// ---------- Teachers ----------

async function renderTeacherLinks() {
  const target = document.getElementById("links");
  const data = await loadJson("/teachers/links.json", target);
  if (!data) return;

  target.replaceChildren(
    ...data.sections.map((section) =>
      el("section", { class: "link-section" }, [
        el("h2", {}, [section.title]),
        section.description ? el("p", { class: "section-note" }, [section.description]) : "",
        el(
          "div",
          { class: "grid" },
          section.links.map((link) =>
            el("a", { class: "card link-card", href: safeUrl(link.url), target: "_blank", rel: "noopener" }, [
              el("h3", {}, [link.title]),
              el("p", {}, [link.description || ""]),
              el("span", { class: "link-host" }, [shortUrl(safeUrl(link.url))]),
            ]),
          ),
        ),
      ]),
    ),
  );
}

// ---------- Helpers ----------

async function loadJson(path, target) {
  try {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) throw new Error(`${path} returned ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error(error);
    target.replaceChildren(
      el("p", { class: "error" }, [`Couldn't load ${path}. If you just edited it, check the JSON is valid.`]),
    );
    return null;
  }
}

function qrSvg(url, title) {
  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();
  return qr.createSvgTag({ cellSize: 4, margin: 8, scalable: true, title: `QR code for ${title}` });
}

// Only allow normal web links, so a typo can't turn into a javascript: link.
function safeUrl(value) {
  try {
    const url = new URL(value, location.origin);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "#";
  } catch {
    return "#";
  }
}

function shortUrl(value) {
  try {
    const url = new URL(value);
    return (url.host + url.pathname).replace(/\/$/, "");
  } catch {
    return value;
  }
}

function tagList(tags = []) {
  if (!tags.length) return "";
  return el("ul", { class: "tags" }, tags.map((tag) => el("li", {}, [tag])));
}

function buttonEl(label, onClick, className) {
  const button = el("button", { class: className, type: "button" }, [label]);
  button.addEventListener("click", onClick);
  return button;
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  node.append(...children);
  return node;
}
