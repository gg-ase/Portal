// A small Markdown renderer for the help guides.
// It covers what the guides use: headings, paragraphs, lists, tables, tips (> quotes),
// images, links, **bold**, *italic*, `code`, ``` code blocks and --- lines. HTML in the guides is ignored.

export function renderMarkdown(source, baseUrl, linkGuide) {
  const lines = source.replace(/<!--[\s\S]*?-->/g, "").replace(/\r\n?/g, "\n").split("\n");
  const html = [];
  let i = 0;

  const inline = (text) => renderInline(text, baseUrl, linkGuide);

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) { i++; continue; }

    if (/^\s*```/.test(line)) {
      const code = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i++]);
      i++;
      html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      html.push(`<h${level} id="${slug(text)}">${inline(text)}</h${level}>`);
      i++;
      continue;
    }

    if (/^(-{3,}|\*{3,})\s*$/.test(line)) { html.push("<hr>"); i++; continue; }

    if (/^\s*>/.test(line)) {
      const quote = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(lines[i++].replace(/^\s*>\s?/, ""));
      html.push(`<aside class="tip">${renderMarkdown(quote.join("\n"), baseUrl, linkGuide)}</aside>`);
      continue;
    }

    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        let item = lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, "");
        // Indented lines continue the same item.
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
          item += " " + lines[i++].trim();
        }
        items.push(`<li>${inline(item)}</li>`);
      }
      const tag = ordered ? "ol" : "ul";
      html.push(`<${tag}>${items.join("")}</${tag}>`);
      continue;
    }

    if (/^\s*\|/.test(line) && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      const cells = (row) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(line);
      i += 2;
      const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]));
      html.push(
        `<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead>` +
          `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`,
      );
      continue;
    }

    // An image on its own line becomes a figure with a caption.
    const figure = line.trim().match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (figure) {
      const src = resolve(figure[2], baseUrl);
      html.push(
        `<figure><img src="${attr(src)}" alt="${attr(figure[1])}" loading="lazy">` +
          (figure[1] ? `<figcaption>${escapeHtml(figure[1])}</figcaption>` : "") +
          `</figure>`,
      );
      i++;
      continue;
    }

    const paragraph = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|>|\s*```|\s*([-*]|\d+\.)\s+|\s*\||(-{3,}|\*{3,})\s*$)/.test(lines[i]) &&
      !/^!\[[^\]]*\]\([^)\s]+\)$/.test(lines[i].trim())
    ) {
      paragraph.push(lines[i++].trim());
    }
    html.push(`<p>${inline(paragraph.join(" "))}</p>`);
  }

  return html.join("\n");
}

function renderInline(text, baseUrl, linkGuide) {
  const codes = [];
  let out = escapeHtml(text).replace(/`([^`]+)`/g, (_, code) => {
    codes.push(`<code>${code}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });

  out = out
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => `<img src="${attr(resolve(unescapeHtml(src), baseUrl))}" alt="${alt}">`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => link(label, unescapeHtml(href), baseUrl, linkGuide))
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");

  return out.replace(/\u0000(\d+)\u0000/g, (_, n) => codes[n]);
}

function link(label, href, baseUrl, linkGuide) {
  if (href.startsWith("#")) return `<a href="${attr(href)}">${label}</a>`;
  // Links between guides (other-guide.md) open in the help page.
  const guide = href.match(/^(?:\.\/)?([\w-]+)\.md(#.*)?$/);
  if (guide && linkGuide) return `<a href="${attr(linkGuide(guide[1]) + (guide[2] || ""))}">${label}</a>`;
  const url = resolve(href, baseUrl);
  const external = new URL(url, location.origin).origin !== location.origin;
  return `<a href="${attr(url)}"${external ? ' target="_blank" rel="noopener"' : ""}>${label}</a>`;
}

function resolve(href, baseUrl) {
  try {
    const url = new URL(href, baseUrl);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "#";
  } catch {
    return "#";
  }
}

export function slug(text) {
  return text.toLowerCase().replace(/[*`]/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "");
}

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function unescapeHtml(text) {
  return text.replace(/&quot;/g, '"').replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&");
}

function attr(text) {
  return escapeHtml(unescapeHtml(text));
}
