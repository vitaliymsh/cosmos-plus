if (!globalThis.__cosmosDownload) {
  globalThis.__cosmosDownload = true;

  const HOST_ID = "cosmos-download-root";
  const STYLE = `
    .menu, .toast {
      position: fixed;
      z-index: 2147483647;
      font: 500 15px/1.2 ui-sans-serif, system-ui, -apple-system, sans-serif;
    }
    .menu {
      min-width: 240px;
      padding: 4px;
      border-radius: 20px;
      background: #fff;
      color: #141414;
      box-shadow: 0 12px 40px rgba(0,0,0,.16), 0 0 0 1px rgba(0,0,0,.06);
      pointer-events: auto;
    }
    button {
      display: flex;
      width: 100%;
      height: 56px;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 0 14px 0 16px;
      border: 0;
      border-radius: 16px;
      background: transparent;
      color: inherit;
      font: inherit;
      cursor: pointer;
      white-space: nowrap;
    }
    button:hover { background: rgba(0,0,0,.05); }
    button:disabled { opacity: .45; }
    button.danger { color: #d24b2c; }
    button.danger:hover { background: rgba(210, 75, 44, .08); }
    svg { display: block; flex: none; width: 20px; height: 20px; }
    .toast {
      left: 50%;
      bottom: 24px;
      transform: translateX(-50%);
      padding: 10px 14px;
      border-radius: 999px;
      background: #141414;
      color: #fff;
      font-size: 13px;
      pointer-events: none;
    }
  `;

  const ICONS = {
    download: '<path d="M12 4v11m0 0 4-4m-4 4-4-4M5 20h14" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.75"/><path d="M6 16H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>',
    canvas: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2" stroke="currentColor" stroke-width="1.75"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" stroke="currentColor" stroke-width="1.75"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" stroke="currentColor" stroke-width="1.75"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" stroke="currentColor" stroke-width="1.75"/>',
    search: '<circle cx="12" cy="12" r="3.25" stroke="currentColor" stroke-width="1.75"/><path d="M12 5.5v2.2M12 16.3v2.2M5.5 12h2.2M16.3 12h2.2" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>',
    source: '<path d="M8 16 16 8M9.5 8H16v6.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>',
    report: '<path d="M6 4.5v15M6 5.5h11l-2.2 3.4L17 12.3H6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>',
  };

  const SKIP_SITE = new Set([
    "right-click-element-download-btn",
    "right-click-element-copy-image-btn",
  ]);

  // Their menu still has to mount: View canvas, Visual search, Source and
  // Report are their buttons, clicked from ours. Hiding the popup keeps
  // both menus from appearing at once.
  const hideTheirs = document.createElement("style");
  hideTheirs.textContent = '[data-testid="element-context-menu-popup"]{visibility:hidden!important}';
  document.documentElement.appendChild(hideTheirs);

  function cosmosUrl(src) {
    try {
      const url = new URL(src, location.href);
      return /(^|\.)cosmos\.so$/.test(url.hostname) ? url : null;
    } catch {
      return null;
    }
  }

  // Grid images are ?format=webp&w=400. Dropping those returns the stored file.
  // `rect` is the crop you actually see, so it stays. Asking for a bigger `w` upscales.
  function originalUrl(src) {
    const url = cosmosUrl(src) || new URL(src, location.href);
    for (const key of ["w", "h", "width", "height", "dpr", "q", "quality", "format", "fit"]) url.searchParams.delete(key);
    return url.href;
  }

  function cssImage(el) {
    const match = getComputedStyle(el).backgroundImage?.match(/url\(["']?([^"')]+)["']?\)/);
    return match && cosmosUrl(match[1]) ? match[1] : null;
  }

  // Video frames and canvases are not <img> tags. Their menu is hidden
  // globally, so a click on one of these has to open ours or nothing shows.
  function mediaOf(node) {
    if (node instanceof HTMLImageElement) {
      const src = node.currentSrc || node.src;
      if (cosmosUrl(src)) return { src, node };
    }
    if (node instanceof HTMLVideoElement) {
      const poster = cosmosUrl(node.poster) ? node.poster : null;
      if (poster || node.videoWidth) return { src: poster, node, video: node };
    }
    if (node instanceof HTMLCanvasElement && node.width) return { src: null, node, canvas: node };
    return null;
  }

  function mediaFrom(event) {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    const nodes = [...(event.composedPath?.() || []), ...document.elementsFromPoint(event.clientX, event.clientY)];
    for (const node of nodes) {
      if (!(node instanceof Element)) continue;
      const found = mediaOf(node);
      if (found) return found;
      const src = cssImage(node);
      if (src) return { src, node };
    }
    const tile = target?.closest("[data-testid='element-tile'], [data-testid='element-tile-content'], [data-testid='element-overlay']");
    const inner = tile?.querySelector("img, video, canvas");
    const found = inner && mediaOf(inner);
    if (found) return found;
    let el = target;
    for (let i = 0; el && i < 6; i += 1, el = el.parentElement) {
      const src = cssImage(el);
      if (src) return { src, node: el };
    }
    if (tile) return { src: null, node: tile };
    return null;
  }

  function root() {
    let host = document.getElementById(HOST_ID);
    if (!host) {
      host = document.createElement("div");
      host.id = HOST_ID;
      host.style.cssText = "position:fixed;inset:0;z-index:2147483647;pointer-events:none";
      const shadow = host.attachShadow({ mode: "open" });
      shadow.innerHTML = `<style>${STYLE}</style><div class="menu" hidden></div><div class="toast" hidden></div>`;
      document.documentElement.appendChild(host);
    }
    return host.shadowRoot;
  }

  function toast(text) {
    const el = root().querySelector(".toast");
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { el.hidden = true; }, 1600);
  }

  function closeMenu() {
    const menu = document.getElementById(HOST_ID)?.shadowRoot?.querySelector(".menu");
    if (menu) menu.hidden = true;
  }

  function svg(name) {
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none">${ICONS[name]}</svg>`;
  }

  const pngCache = new Map();

  function pngFromBlob(blob) {
    return createImageBitmap(blob).then(async (bitmap) => {
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      canvas.getContext("2d").drawImage(bitmap, 0, 0);
      bitmap.close?.();
      return canvas.convertToBlob({ type: "image/png" });
    });
  }

  // Starts at right-click, before Download or Copy is pressed, so the click
  // is not the thing waiting on the network.
  function warmPng(src) {
    const url = originalUrl(src);
    if (!pngCache.has(url)) {
      pngCache.set(url, fetch(url).then(async (res) => {
        if (!res.ok) throw new Error("fetch failed");
        return pngFromBlob(await res.blob());
      }));
    }
    return pngCache.get(url);
  }

  function framePng(video) {
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("frame")), "image/png");
    });
  }

  function displayedPng(media) {
    if (media.video?.videoWidth) {
      try {
        const frame = framePng(media.video);
        return frame.catch(() => media.src ? warmPng(media.src) : Promise.reject(new Error("frame")));
      } catch {
        // A cross-origin frame taints the canvas. The poster still copies.
      }
    }
    if (media.canvas?.width) {
      const shot = new Promise((resolve, reject) => {
        try {
          media.canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("frame")), "image/png");
        } catch (error) {
          reject(error);
        }
      });
      return shot.catch(() => media.src ? warmPng(media.src) : Promise.reject(new Error("frame")));
    }
    if (media.src) return warmPng(media.src);
    return Promise.reject(new Error("no image"));
  }

  function place(menu, x, y) {
    const pad = 8;
    menu.style.left = x + "px";
    menu.style.top = y + "px";
    const rect = menu.getBoundingClientRect();
    if (rect.right > innerWidth - pad) x = Math.max(pad, innerWidth - rect.width - pad);
    if (rect.bottom > innerHeight - pad) y = Math.max(pad, innerHeight - rect.height - pad);
    menu.style.left = x + "px";
    menu.style.top = y + "px";
  }

  const FALLBACK_ICON = {
    "view canvas": "canvas",
    "visual search": "search",
    source: "source",
    report: "report",
  };

  let siteActions = new Map();
  let siteWatch = 0;

  function takeSiteItems(menu, x, y) {
    const popup = document.querySelector('[data-testid="element-context-menu-popup"]');
    if (!popup) return false;
    menu.querySelectorAll("[data-site]").forEach((node) => node.remove());
    siteActions = new Map();
    for (const item of popup.querySelectorAll('[role="menuitem"]')) {
      const testId = item.getAttribute("data-testid") || "";
      const label = item.textContent.trim();
      const overwritten = SKIP_SITE.has(testId) || /^(download|copy image|copy video frame)$/i.test(label);
      if (!label || overwritten) {
        if (label && testId === "right-click-element-download-btn") menu.querySelector('[data-act="download"] span').textContent = label;
        if (label && testId === "right-click-element-copy-image-btn") menu.querySelector('[data-act="copy"] span').textContent = label;
        continue;
      }
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.act = "site";
      button.dataset.site = "1";
      const span = document.createElement("span");
      span.textContent = label;
      button.append(span);
      const icon = item.querySelector("svg");
      const fallback = FALLBACK_ICON[label.toLowerCase()];
      button.insertAdjacentHTML("beforeend", icon ? icon.outerHTML : fallback ? svg(fallback) : "");
      if (String(item.className).includes("text-critical")) {
        button.classList.add("danger");
        button.style.color = getComputedStyle(item).color;
      }
      siteActions.set(button, item);
      menu.append(button);
    }
    place(menu, x, y);
    return true;
  }

  function watchSiteItems(menu, x, y) {
    const watch = ++siteWatch;
    let seen = "";
    const read = () => {
      if (watch !== siteWatch || menu.hidden) return;
      const popup = document.querySelector('[data-testid="element-context-menu-popup"]');
      const text = popup?.textContent?.trim() || "";
      if (!text || text === seen) return;
      seen = text;
      takeSiteItems(menu, x, y);
    };
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    setTimeout(read, 0);
    requestAnimationFrame(read);
    setTimeout(() => { if (watch === siteWatch) observer.disconnect(); }, 800);
  }

  function openMenu(event, media) {
    const shadow = root();
    const menu = shadow.querySelector(".menu");
    const x = event.clientX;
    const y = event.clientY;
    const copyLabel = media.video ? "Copy video frame" : "Copy image";
    const png = displayedPng(media);
    png.catch(() => {});
    menu.innerHTML = `
      <button type="button" data-act="download"><span>Download</span> ${svg("download")}</button>
      <button type="button" data-act="copy"><span>${copyLabel}</span> ${svg("copy")}</button>
    `;
    menu.hidden = false;
    place(menu, x, y);
    watchSiteItems(menu, x, y);

    menu.onclick = (click) => {
      const button = click.target.closest("button");
      if (!button || button.disabled) return;
      const act = button.dataset.act;
      if (act === "site") {
        siteActions.get(button)?.click();
        closeMenu();
        return;
      }
      closeMenu();
      if (act === "copy") {
        const copy = Promise.resolve(png).catch(() => displayedPng(media));
        navigator.clipboard.write([new ClipboardItem({ "image/png": copy })]).then(
          () => toast(media.video ? "Frame copied" : "Image copied"),
          () => toast("Couldn't copy image"),
        );
        return;
      }
      const liveFrame = media.video?.videoWidth || media.canvas?.width;
      if (liveFrame) {
        png.then(async (blob) => {
          const ok = await chrome.runtime.sendMessage({
            type: "download-bytes",
            buffer: await blob.arrayBuffer(),
            filename: "cosmos-frame.png",
            mime: "image/png",
          });
          if (!ok) throw new Error("download");
        }).then(
          () => toast("Download started"),
          () => toast("Couldn't download"),
        );
        return;
      }
      if (!media.src) {
        toast("Couldn't download");
        return;
      }
      // chrome.downloads starts immediately and the worker opens the file
      // when it finishes. Fetching the bytes here waits, then never opens it.
      const file = originalUrl(media.src);
      const filename = `${new URL(file).pathname.split("/").pop().replace(/\..*$/, "") || "cosmos"}.jpg`;
      chrome.runtime.sendMessage({ type: "download", url: file, filename }, (ok) => {
        toast(ok ? "Download started" : "Couldn't download");
      });
    };
  }

  window.addEventListener("contextmenu", (event) => {
    if (event.target?.id === HOST_ID) return;
    const media = mediaFrom(event);
    if (!media) return;
    // preventDefault blocks the browser menu. Stopping propagation would
    // also stop Cosmos from building the items we reuse.
    event.preventDefault();
    openMenu(event, media);
  }, true);

  window.addEventListener("mousedown", (event) => {
    const host = document.getElementById(HOST_ID);
    const menu = host?.shadowRoot?.querySelector(".menu");
    if (!menu || menu.hidden) return;
    if (event.composedPath().includes(host)) return;
    closeMenu();
  }, true);

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  }, true);

  window.addEventListener("scroll", closeMenu, true);
  window.addEventListener("resize", closeMenu);
}
