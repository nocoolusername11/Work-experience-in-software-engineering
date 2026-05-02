const fs = require("fs/promises");

function extractHeadings(content) {
  const lines = content.split(/\r?\n/);
  const headings = [];

  for (const line of lines) {
    const match = line.match(/^(#{1,6})\s+(.+)$/);
    if (match) {
      headings.push({
        level: match[1].length,
        text: match[2].trim(),
      });
    }
  }

  return headings;
}

function extractLinks(content) {
  const matches = [...content.matchAll(/\[[^\]]+\]\((https?:\/\/[^)\s]+)\)/g)];
  return matches.map((match) => match[1]);
}

function calculateWordCount(content) {
  const plain = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/\[[^\]]+\]\([^)]*\)/g, " ")
    .replace(/[#*_>\-\d.]/g, " ");

  const words = plain.match(/[\p{L}\p{N}_'-]+/gu) || [];
  return words.length;
}

function getStats(content) {
  const headings = extractHeadings(content);
  const links = extractLinks(content);

  return {
    words: calculateWordCount(content),
    headings: headings.length,
    links: links.length,
    headingDetails: headings,
    uniqueLinks: [...new Set(links)],
  };
}

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[\s]+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .replace(/-+/g, "-");
}

function generateToc(content) {
  const headings = extractHeadings(content);

  return headings
    .map((item) => `${"  ".repeat(item.level - 1)}- [${item.text}](#${slugify(item.text)})`)
    .join("\n");
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatInline(text) {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function markdownToHtml(content) {
  const lines = content.split(/\r?\n/);
  const html = [];
  let inList = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      if (inList) {
        html.push("</ul>");
        inList = false;
      }
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      if (inList) {
        html.push("</ul>");
        inList = false;
      }
      const level = headingMatch[1].length;
      html.push(`<h${level}>${formatInline(escapeHtml(headingMatch[2]))}</h${level}>`);
      continue;
    }

    const listMatch = line.match(/^[-*]\s+(.+)$/);
    if (listMatch) {
      if (!inList) {
        html.push("<ul>");
        inList = true;
      }
      html.push(`<li>${formatInline(escapeHtml(listMatch[1]))}</li>`);
      continue;
    }

    if (inList) {
      html.push("</ul>");
      inList = false;
    }

    html.push(`<p>${formatInline(escapeHtml(line))}</p>`);
  }

  if (inList) {
    html.push("</ul>");
  }

  return html.join("\n");
}

function findAndReplace(content, pattern, replacement, flags = "g") {
  const regex = new RegExp(pattern, flags);
  return content.replace(regex, replacement);
}

async function readMarkdownFile(filePath) {
  return fs.readFile(filePath, "utf8");
}

async function writeFile(filePath, content) {
  await fs.writeFile(filePath, content, "utf8");
}

async function checkSingleLink(url, timeoutMs) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
    });

    return {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
    };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      statusText: error.message,
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function checkLinks(content, options = {}) {
  const retries = Number.isInteger(options.retries) ? options.retries : 2;
  const timeoutMs = Number.isInteger(options.timeoutMs) ? options.timeoutMs : 5000;
  const links = [...new Set(extractLinks(content))];
  const result = [];

  for (const link of links) {
    let attempt = 0;
    let finalStatus = null;

    while (attempt <= retries) {
      const status = await checkSingleLink(link, timeoutMs);
      finalStatus = status;

      if (status.ok) {
        break;
      }

      attempt += 1;
      if (attempt <= retries) {
        await new Promise((resolve) => setTimeout(resolve, 300 * attempt));
      }
    }

    result.push({
      url: link,
      ok: finalStatus.ok,
      status: finalStatus.status,
      details: finalStatus.statusText,
    });
  }

  return result;
}

module.exports = {
  readMarkdownFile,
  writeFile,
  getStats,
  generateToc,
  markdownToHtml,
  findAndReplace,
  checkLinks,
};
