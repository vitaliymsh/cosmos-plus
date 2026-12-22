function ours(item) {
  return item?.byExtensionId === chrome.runtime.id;
}

function decodeBuffer(value) {
  if (typeof value !== "string") return value;
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function bytesToBase64(bytes) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

// Firefox event pages can mint blob: URLs. Chrome MV3 workers cannot, and
// Firefox downloads.download() still rejects data: URLs.
async function downloadUrlFor(blob) {
  if (typeof URL.createObjectURL === "function") {
    const url = URL.createObjectURL(blob);
    return {
      url,
      revoke() {
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      },
    };
  }
  const bytes = new Uint8Array(await blob.arrayBuffer());
  return {
    url: `data:${blob.type || "application/octet-stream"};base64,${bytesToBase64(bytes)}`,
    revoke() {},
  };
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "download") {
    chrome.downloads.download({
      url: msg.url,
      filename: msg.filename,
      conflictAction: "uniquify",
      saveAs: false,
    }, (id) => {
      sendResponse(!chrome.runtime.lastError && id != null);
    });
    return true;
  }
  if (msg.type === "download-bytes") {
    const blob = new Blob([decodeBuffer(msg.buffer)], { type: msg.mime || "image/png" });
    downloadUrlFor(blob).then((download) => {
      chrome.downloads.download({
        url: download.url,
        filename: msg.filename || "cosmos.png",
        conflictAction: "uniquify",
        saveAs: false,
      }, (id) => {
        download.revoke();
        sendResponse(!chrome.runtime.lastError && id != null);
      });
    }, () => sendResponse(false));
    return true;
  }
});

// Open only files this extension started, once the bytes are actually on disk.
chrome.downloads.onChanged.addListener((delta) => {
  if (delta.state?.current !== "complete") return;
  chrome.downloads.search({ id: delta.id }, (items) => {
    if (ours(items[0])) {
      chrome.downloads.open(delta.id, () => {
        void chrome.runtime.lastError;
      });
    }
  });
});
