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
    const url = URL.createObjectURL(blob);
    chrome.downloads.download({
      url,
      filename: msg.filename || "cosmos.png",
      conflictAction: "uniquify",
      saveAs: false,
    }, (id) => {
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      sendResponse(!chrome.runtime.lastError && id != null);
    });
    return true;
  }
});

// Open only files this extension started, once the bytes are actually on disk.
chrome.downloads.onChanged.addListener((delta) => {
  if (delta.state?.current !== "complete") return;
  chrome.downloads.search({ id: delta.id }, (items) => {
    if (ours(items[0])) chrome.downloads.open(delta.id);
  });
});
