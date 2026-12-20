import icons from "./icons.json" with { type: "json" };

const supportedThemes = new Set(["auto", "dark", "light"]);
const shortNames = {
  js: "javascript",
  ts: "typescript",
  py: "python",
  tailwind: "tailwindcss",
  vue: "vuejs",
  nuxt: "nuxtjs",
  go: "golang",
  cf: "cloudflare",
  wasm: "webassembly",
  postgres: "postgresql",
  k8s: "kubernetes",
  next: "nextjs",
  mongo: "mongodb",
  md: "markdown",
  ps: "photoshop",
  ai: "illustrator",
  pr: "premiere",
  ae: "aftereffects",
  scss: "sass",
  sc: "scala",
  net: "dotnet",
  gatsbyjs: "gatsby",
  gql: "graphql",
  vlang: "v",
  amazonwebservices: "aws",
  bots: "discordbots",
  express: "expressjs",
  googlecloud: "gcp",
  mui: "materialui",
  windi: "windicss",
  unreal: "unrealengine",
  nest: "nestjs",
  ktorio: "ktor",
  pwsh: "powershell",
  au: "audition",
  rollup: "rollupjs",
  rxjs: "reactivex",
  rxjava: "reactivex",
  ghactions: "githubactions",
  sklearn: "scikitlearn",
  ml5: "ml5js",
  vb: "visualbasic",
  an: "animate",
  ca: "capture",
  cc: "creativecloud",
  ch: "characteranimator",
  me: "mediaencoder",
  pl: "prelude",
  ru: "premiererush",
  fs: "fuse",
  id: "indesign",
  ic: "incopy",
  sp: "adobespark",
  dw: "dreamweaver",
  dn: "dimension",
  ar: "aero",
  psc: "photoshopclassic",
  psx: "photoshopexpress",
  lr: "lightroom",
  lrc: "lightroomclassic",
  fr: "fresco",
  pf: "portfolio",
  st: "stock",
  be: "behance",
  br: "bridge",
  million: "millionjs",
  asm: "assembly",
  pop: "popos",
  nix: "nixos",
  hc: "holyc",
  yml: "yaml",
  twitter: "x",
  arc: "arcbrowser",
  hf: "huggingface",
  sqla: "sqlalchemy",
  "notepad++": "notepadpp",
  jq: "jqlang",
};

const iconNames = new Set();
const themedIcons = new Set();
for (const name of Object.keys(icons)) {
  const match = name.match(/^(.*)-(auto|dark|light)$/);
  if (match) {
    iconNames.add(match[1]);
    themedIcons.add(match[1]);
  } else {
    iconNames.add(name);
  }
}

function response(body, status, contentType = "text/plain; charset=utf-8") {
  return new Response(body, {
    status,
    headers: { "Content-Type": contentType },
  });
}

function escapeXml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const escaped = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&apos;",
    };
    return escaped[character];
  });
}

function generateSvg(names, perLine, hasTitles, align) {
  const length = Math.trunc(Math.min(perLine * 300, names.length * 300)) - 44;
  const height = Math.ceil(names.length / perLine) * 300 - 44;
  const scale = 48 / (300 - 44);
  const scaledWidth = Math.trunc(length * scale);
  const scaledHeight = Math.trunc(height * scale);

  let svg;
  if (align === "center") {
    svg = `<svg width="100%" height="${scaledHeight}" viewBox="0 0 ${length} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1">`;
  } else if (align === "right") {
    svg = `<svg width="calc(200% - ${scaledWidth}px)" height="${scaledHeight}" viewBox="0 0 ${length} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1">`;
  } else {
    svg = `<svg width="${scaledWidth}" height="${scaledHeight}" viewBox="0 0 ${length} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1">`;
  }

  names.forEach((name, index) => {
    const title = hasTitles ? `<title>${escapeXml(name)}</title>` : "";
    const x = (index % perLine) * 300;
    const y = Math.trunc(index / perLine) * 300;
    svg += `<g transform="translate(${x}, ${y})">${title}${icons[name] ?? ""}</g>`;
  });

  return `${svg}</svg>`;
}

function resolveIconNames(requestedNames, theme) {
  return requestedNames.map((requestedName) => {
    const name = iconNames.has(requestedName)
      ? requestedName
      : shortNames[requestedName];
    if (!name || !iconNames.has(name)) return "";
    return themedIcons.has(name) ? `${name}-${theme}` : name;
  });
}

function handleIcons(url) {
  const params = url.searchParams;
  const iconParam = params.get("i") ?? "";
  const theme = params.get("theme") || "auto";
  const perLineParam = params.get("perline") || "15";
  const hasTitles = (params.get("titles") ?? "") !== "";
  const requestedAlign = params.get("align") ?? "";
  const align = ["left", "right", "center"].includes(requestedAlign)
    ? requestedAlign
    : "left";

  if (iconParam === "") {
    return response("You didn't specify any icons!", 400);
  }

  if (!supportedThemes.has(theme)) {
    return response("Theme must be either 'light', 'dark' or 'auto'", 400);
  }

  if (!/^[+-]?\d+$/.test(perLineParam)) {
    return response("Icons per line must be a number between 1 and 50", 400);
  }
  const perLine = Number(perLineParam);
  if (perLine < -1 || perLine > 50 || perLine === 0) {
    return response("Icons per line must be a number between 1 and 50", 400);
  }

  const requestedNames = iconParam === "all"
    ? [...iconNames].sort()
    : iconParam.split(",");
  const resolvedNames = resolveIconNames(requestedNames, theme);
  const svg = generateSvg(resolvedNames, perLine, hasTitles, align);
  return response(svg, 200, "image/svg+xml");
}

export default {
  fetch(request) {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/api/icons") {
      return handleIcons(url);
    }
    return response("404 page not found", 404);
  },
};
