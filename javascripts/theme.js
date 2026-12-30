// Use the native load event so image dimensions are known, including on jQuery 3.
window.addEventListener('load', function () {
  if (window.devicePixelRatio <= 1) return;

  for (const image of document.images) {
    const src = image.src;
    const { width, height } = image;
    const size = Math.max(width, height);
    const doubleSize = (_, prefix, value) => prefix + (Number(value) * 2);

    if (/contacts_thumbnail.*\/\d+$/.test(src)) {
      image.src = src.replace(/(\/)(\d+)$/, doubleSize);
    } else if (/gravatar\.com\/avatar.*[?&]size=\d+/.test(src)) {
      const original = Number(src.match(/[?&]size=(\d+)/)[1]);
      image.width = image.height = original;
      image.src = src.replace(/([?&]size=)(\d+)/, doubleSize);
    } else if (/people\/avatar.*[?&]size=\d+$/.test(src)) {
      image.src = src.replace(/([?&]size=)(\d+)$/, doubleSize);
    } else if (size > 0 && /\/attachments\/thumbnail\/\d+(?:\/\d+)?$/.test(src)) {
      image.width = width;
      image.height = height;
      image.src = /\/thumbnail\/\d+\/\d+$/.test(src)
        ? src.replace(/(\/)(\d+)$/, doubleSize)
        : src + '?size=' + (size * 2);
    }
  }
}, { once: true });
