/* High-DPI HTML5 Canvas renderer for Front Cover, Inside Note & Gift Voucher, Combined Sheet, and Shimmer */
window.YEARLIGHT_RENDERER = (function () {
  const DATA = window.YEARLIGHT_DATA;
  const imageCache = new Map();

  function loadImage(src) {
    if (!src) return Promise.resolve(null);
    if (imageCache.has(src)) return imageCache.get(src);
    const promise = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
    imageCache.set(src, promise);
    return promise;
  }

  /* Deterministic pseudo-random helper so procedural textures never flicker */
  function seededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function hexToRgb(hex) {
    const clean = (hex || "#1C1917").replace("#", "");
    const full = clean.length === 3
      ? clean.split("").map(c => c + c).join("")
      : clean.padEnd(6, "0").slice(0, 6);
    const num = parseInt(full, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function rgba(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function lighten(hex, amt) {
    const { r, g, b } = hexToRgb(hex);
    const mix = (c) => Math.max(0, Math.min(255, Math.round(c + (amt > 0 ? (255 - c) * amt : c * amt))));
    return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
  }

  function isFoilColor(hex) {
    const lower = (hex || "").toLowerCase();
    return DATA.INK_SWATCHES.some(s => s.foil && s.value.toLowerCase() === lower);
  }

  function makeInkStyle(ctx, hex, useFoil, x, y, width, height) {
    if (!useFoil || !isFoilColor(hex)) return hex;
    const grad = ctx.createLinearGradient(x - width * 0.5, y - height * 0.4, x + width * 0.5, y + height * 0.6);
    grad.addColorStop(0, lighten(hex, -0.14));
    grad.addColorStop(0.32, lighten(hex, 0.28));
    grad.addColorStop(0.54, hex);
    grad.addColorStop(0.76, lighten(hex, 0.22));
    grad.addColorStop(1, lighten(hex, -0.18));
    return grad;
  }

  /* Object-fit: cover drawing */
  function drawCoverImage(ctx, img, w, h) {
    const imgRatio = img.width / img.height;
    const boxRatio = w / h;
    let sw = img.width, sh = img.height, sx = 0, sy = 0;
    if (imgRatio > boxRatio) {
      sw = img.height * boxRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / boxRatio;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  }

  /* Subtle tactile cotton paper speckles */
  function drawPaperTexture(ctx, w, h, dark, seed = 42) {
    const rand = seededRandom(seed);
    const count = Math.round((w * h) / 700);
    for (let i = 0; i < count; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 0.5 + rand() * 1.4;
      const a = 0.015 + rand() * 0.032;
      ctx.fillStyle = dark
        ? `rgba(255, 245, 224, ${a})`
        : `rgba(82, 65, 48, ${a})`;
      ctx.fillRect(x, y, r, r);
    }
    /* Delicate fiber threads */
    ctx.lineWidth = 0.7;
    const fibers = Math.round((w * h) / 16000);
    for (let i = 0; i < fibers; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const len = 6 + rand() * 18;
      const ang = rand() * Math.PI * 2;
      ctx.strokeStyle = dark
        ? `rgba(255, 242, 210, ${0.025 + rand() * 0.03})`
        : `rgba(110, 88, 62, ${0.03 + rand() * 0.04})`;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
  }

  function drawFourPointStar(ctx, cx, cy, outerR, innerR, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI / 4) * i - Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      const px = cx + Math.cos(ang) * r;
      const py = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* Procedural letterpress card backgrounds */
  function drawProceduralBackground(ctx, tpl, w, h) {
    const type = tpl.procedural;
    const g = ctx.createRadialGradient(w * 0.5, h * 0.36, w * 0.05, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    if (type === "cream") {
      g.addColorStop(0, "#FCF8F0");
      g.addColorStop(1, "#ECE2D0");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      drawPaperTexture(ctx, w, h, false, 101);
      /* Subtle blind-embossed archival oval halo */
      ctx.save();
      ctx.strokeStyle = rgba("#A67C32", 0.14);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, w * 0.38, h * 0.38, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (type === "noir") {
      g.addColorStop(0, "#24211D");
      g.addColorStop(1, "#0E0D0C");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      drawPaperTexture(ctx, w, h, true, 202);
      /* Fine celestial stars around outer field */
      const rand = seededRandom(777);
      for (let i = 0; i < 65; i++) {
        const px = rand() * w;
        const py = rand() * h;
        const dx = (px - w / 2) / (w * 0.32);
        const dy = (py - h / 2) / (h * 0.30);
        if (dx * dx + dy * dy < 1.0) continue; // Keep center clean for text
        const r = 1 + rand() * 2.2;
        if (rand() > 0.78) {
          drawFourPointStar(ctx, px, py, r * 3.4, r * 0.65, rgba("#E6C885", 0.38 + rand() * 0.45));
        } else {
          ctx.fillStyle = rgba("#E6C885", 0.25 + rand() * 0.5);
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      /* Thin orbital arc near top */
      ctx.strokeStyle = rgba("#E6C885", 0.22);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.14, Math.min(w, h) * 0.34, Math.PI * 0.18, Math.PI * 0.82);
      ctx.stroke();
    } else if (type === "merlot") {
      g.addColorStop(0, "#66282E");
      g.addColorStop(1, "#3A1418");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      drawPaperTexture(ctx, w, h, true, 303);
      /* Subtle damask corner arcs */
      ctx.strokeStyle = rgba("#DFB974", 0.14);
      ctx.lineWidth = 1.2;
      const r = Math.min(w, h) * 0.16;
      [[0, 0], [w, 0], [0, h], [w, h]].forEach(([cx, cy]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      });
    } else if (type === "sage") {
      g.addColorStop(0, "#556858");
      g.addColorStop(1, "#354338");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      drawPaperTexture(ctx, w, h, true, 404);
      /* Delicate botanical stem hint on top & bottom */
      ctx.strokeStyle = rgba("#EFE4CC", 0.16);
      ctx.lineWidth = 1.2;
      const pad = Math.min(w, h) * 0.08;
      ctx.beginPath();
      ctx.moveTo(pad, h * 0.5);
      ctx.lineTo(w * 0.11, h * 0.5);
      ctx.moveTo(w - pad, h * 0.5);
      ctx.lineTo(w - w * 0.11, h * 0.5);
      ctx.stroke();
    } else {
      ctx.fillStyle = tpl.bgBase;
      ctx.fillRect(0, 0, w, h);
    }
  }

  /* Letterpress Border Frames */
  function drawFrame(ctx, w, h, frameType, color) {
    if (!frameType || frameType === "none") return;
    const minDim = Math.min(w, h);
    const pad = Math.round(minDim * 0.055);
    ctx.save();
    if (frameType === "hairline") {
      ctx.strokeStyle = rgba(color, 0.42);
      ctx.lineWidth = Math.max(1.2, minDim * 0.002);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    } else if (frameType === "double") {
      const gap = Math.round(minDim * 0.012);
      ctx.strokeStyle = rgba(color, 0.48);
      ctx.lineWidth = Math.max(1.5, minDim * 0.0024);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.strokeStyle = rgba(color, 0.28);
      ctx.lineWidth = Math.max(1, minDim * 0.0014);
      ctx.strokeRect(pad + gap, pad + gap, w - (pad + gap) * 2, h - (pad + gap) * 2);
    } else if (frameType === "deco") {
      const notch = Math.round(minDim * 0.042);
      const outer = pad;
      const inner = pad + Math.round(minDim * 0.014);
      ctx.strokeStyle = rgba(color, 0.55);
      ctx.lineWidth = Math.max(1.6, minDim * 0.0024);
      ctx.strokeRect(outer, outer, w - outer * 2, h - outer * 2);

      /* Stepped corner brackets */
      ctx.strokeStyle = rgba(color, 0.72);
      ctx.lineWidth = Math.max(1.2, minDim * 0.0018);
      const corners = [
        [inner, inner, 1, 1],
        [w - inner, inner, -1, 1],
        [inner, h - inner, 1, -1],
        [w - inner, h - inner, -1, -1]
      ];
      corners.forEach(([x, y, sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(x + sx * notch, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + sy * notch);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x + sx * notch * 0.26, y + sy * notch * 0.26, minDim * 0.0045, 0, Math.PI * 2);
        ctx.fillStyle = rgba(color, 0.75);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  /* Optional subtle Stardust dots when Foil Shimmer is active */
  function drawStaticStardust(ctx, w, h, color, seed = 99) {
    const rand = seededRandom(seed);
    ctx.save();
    for (let i = 0; i < 42; i++) {
      const px = rand() * w;
      const py = rand() * h;
      const dx = (px - w / 2) / (w * 0.34);
      const dy = (py - h / 2) / (h * 0.30);
      if (dx * dx + dy * dy < 1.0) continue;
      const r = 1 + rand() * 2.2;
      if (rand() > 0.7) {
        drawFourPointStar(ctx, px, py, r * 3.1, r * 0.65, rgba(color, 0.28 + rand() * 0.35));
      } else {
        ctx.fillStyle = rgba(color, 0.16 + rand() * 0.28);
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function wrapLines(ctx, text, maxWidth) {
    if (!text) return [];
    const paragraphs = text.replace(/\r\n/g, "\n").split("\n");
    const lines = [];
    for (const para of paragraphs) {
      const trimmed = para.trim();
      if (!trimmed) {
        lines.push("");
        continue;
      }
      const words = trimmed.split(/\s+/);
      let current = words[0];
      for (let i = 1; i < words.length; i++) {
        const test = current + " " + words[i];
        if (ctx.measureText(test).width <= maxWidth) {
          current = test;
        } else {
          lines.push(current);
          current = words[i];
        }
      }
      lines.push(current);
    }
    return lines;
  }

  /* Letter-spaced text drawing for canvas consistency across browsers */
  function drawTrackedText(ctx, text, x, y, trackingPx, align) {
    if (!text) return;
    if (!trackingPx || Math.abs(trackingPx) < 0.1) {
      ctx.textAlign = align;
      ctx.fillText(text, x, y);
      return;
    }
    const chars = Array.from(text);
    const widths = chars.map(ch => ctx.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + trackingPx * (chars.length - 1);
    let cursorX = x;
    if (align === "center") cursorX = x - total / 2;
    else if (align === "right") cursorX = x - total;
    ctx.textAlign = "left";
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], cursorX, y);
      cursorX += widths[i] + trackingPx;
    }
  }

  function measureTrackedWidth(ctx, text, trackingPx) {
    if (!text) return 0;
    const chars = Array.from(text);
    const sum = chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0);
    return sum + (trackingPx || 0) * Math.max(0, chars.length - 1);
  }

  function drawDividerOrnament(ctx, cx, y, halfLen, color) {
    ctx.save();
    ctx.strokeStyle = rgba(color, 0.55);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - halfLen, y);
    ctx.lineTo(cx - 18, y);
    ctx.moveTo(cx + 18, y);
    ctx.lineTo(cx + halfLen, y);
    ctx.stroke();
    drawFourPointStar(ctx, cx, y, 7, 2.2, rgba(color, 0.85));
    ctx.restore();
  }

  function drawWaxSeal(ctx, cx, cy, radius, sealPreset, monogram) {
    ctx.save();
    /* Cast shadow */
    ctx.shadowColor = "rgba(22, 14, 10, 0.28)";
    ctx.shadowBlur = radius * 0.42;
    ctx.shadowOffsetY = radius * 0.14;

    /* Organic wavy outer wax perimeter */
    ctx.beginPath();
    const lobes = 18;
    const rand = seededRandom(555);
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const wobble = 1 + Math.sin(a * lobes * 0.5) * 0.035 + Math.cos(a * 5) * 0.04 + (rand() - 0.5) * 0.004;
      const px = cx + Math.cos(a) * radius * wobble;
      const py = cy + Math.sin(a) * radius * wobble;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    const grad = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.32, radius * 0.1, cx, cy, radius * 1.08);
    grad.addColorStop(0, sealPreset.light);
    grad.addColorStop(0.62, sealPreset.base);
    grad.addColorStop(1, sealPreset.rim);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.shadowColor = "transparent";
    /* Embossed recessed ring */
    ctx.strokeStyle = rgba(sealPreset.text, 0.42);
    ctx.lineWidth = Math.max(1.2, radius * 0.045);
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = rgba(sealPreset.rim, 0.55);
    ctx.lineWidth = Math.max(1, radius * 0.03);
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.64, 0, Math.PI * 2);
    ctx.stroke();

    /* Monogram */
    const letters = (monogram || "Y").trim().toUpperCase().slice(0, 2);
    ctx.fillStyle = rgba(sealPreset.text, 0.92);
    ctx.font = `600 ${Math.round(radius * (letters.length > 1 ? 0.62 : 0.78))}px "Cormorant Garamond", Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(letters, cx, cy + radius * 0.04);
    ctx.restore();
  }

  function getGiftBadgeLabel(state) {
    if (!state.includeVoucher) return "";
    if (state.giftMode === "value") {
      const amt = (state.amount || "").trim();
      return amt ? `${state.currency}${amt} GIFT` : "GIFT VOUCHER";
    }
    if (state.giftMode === "experience") {
      return state.expTitle ? state.expTitle.toUpperCase() : "GIFT VOUCHER";
    }
    return state.customTitle ? state.customTitle.toUpperCase() : "GIFT VOUCHER";
  }

  /* ─── FRONT COVER RENDERER ─────────────────────────────── */
  async function renderFrontCard(canvas, state, options = {}) {
    const ratio = DATA.RATIOS[state.ratio] || DATA.RATIOS.landscape;
    const w = options.width || ratio.width;
    const h = options.height || ratio.height;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    const tpl = DATA.getTemplate(state.templateId);
    const font = DATA.getFont(state.fontId);
    const minDim = Math.min(w, h);
    const scale = (state.textScale || 100) / 100;

    ctx.clearRect(0, 0, w, h);

    /* 1. Background: custom photo, illustrated art, or procedural letterpress */
    let bgDrawn = false;
    if (state.customPhoto && !options.ignoreCustomPhoto) {
      const photo = await loadImage(state.customPhoto);
      if (photo) {
        drawCoverImage(ctx, photo, w, h);
        const alpha = (state.overlayOpacity != null ? state.overlayOpacity : 42) / 100;
        ctx.fillStyle = `rgba(18, 15, 13, ${alpha})`;
        ctx.fillRect(0, 0, w, h);
        bgDrawn = true;
      }
    }
    if (!bgDrawn && tpl.image) {
      const img = await loadImage(tpl.image);
      if (img) {
        drawCoverImage(ctx, img, w, h);
        bgDrawn = true;
      }
    }
    if (!bgDrawn) {
      drawProceduralBackground(ctx, tpl, w, h);
    }

    /* 2. Static stardust shimmer accent on illustrated/procedural cards */
    const inkColor = state.inkColor || tpl.defaultInk;
    const subInk = state.customPhoto && !options.ignoreCustomPhoto
      ? "rgba(250, 246, 240, 0.9)"
      : (state.inkColor && state.inkColor !== tpl.defaultInk ? rgba(inkColor, 0.85) : tpl.defaultSubInk);

    if (state.shimmer && !options.minimal) {
      drawStaticStardust(ctx, w, h, inkColor, 131 + tpl.id.length * 17);
    }

    /* 3. Border Frame */
    drawFrame(ctx, w, h, state.frame, inkColor);

    /* 4. Typography Layout Metrics */
    const isPortrait = h > w;
    const isSquare = w === h;
    const safeWidthRatio = isPortrait ? Math.min(0.74, tpl.safeWidth + 0.14) : (isSquare ? tpl.safeWidth + 0.08 : tpl.safeWidth);
    const maxTextWidth = w * safeWidthRatio;
    const align = state.align === "left" ? "left" : "center";
    const anchorX = align === "left" ? (w - maxTextWidth) / 2 + w * 0.02 : w / 2;
    const centerYRatio = isPortrait ? Math.min(0.50, tpl.centerY) : tpl.centerY;

    const eyebrowText = (state.eyebrow || "").trim().toUpperCase();
    const headlineRaw = (state.headline || "Happy New Year").trim();
    const headlineText = font.uppercase ? headlineRaw.toUpperCase() : headlineRaw;
    const yearText = (state.year || "").trim();
    const subText = (state.coverSub || "").trim();
    const toShort = options.minimal ? "" : (state.to || "").trim();

    /* Dynamic font sizes */
    const eyebrowSize = Math.round(minDim * 0.022 * Math.max(0.92, scale * 0.95));
    const headlineBase = minDim * 0.098 * font.scaleFactor * scale;
    let headlineSize = Math.round(headlineBase);
    ctx.font = `${font.displayStyle} ${font.displayWeight} ${headlineSize}px ${font.displayFamily}`;
    let headlineLines = wrapLines(ctx, headlineText, maxTextWidth);
    /* Prevent overflow into borders if text is very long */
    if (headlineLines.length > 2) {
      headlineSize = Math.round(headlineSize * 0.78);
      ctx.font = `${font.displayStyle} ${font.displayWeight} ${headlineSize}px ${font.displayFamily}`;
      headlineLines = wrapLines(ctx, headlineText, maxTextWidth);
    }
    const maxLineW = Math.max(0, ...headlineLines.map(l => measureTrackedWidth(ctx, l, headlineSize * font.tracking)));
    if (maxLineW > maxTextWidth) {
      headlineSize = Math.floor(headlineSize * (maxTextWidth / maxLineW) * 0.98);
    }
    const headlineLineH = headlineSize * (font.id === "script" ? 1.08 : 1.05);

    const yearSize = yearText ? Math.round(minDim * 0.115 * scale) : 0;
    const subSize = Math.round(minDim * 0.027 * Math.max(0.9, scale * 0.95));
    const toSize = Math.round(minDim * 0.022);

    ctx.font = `400 ${subSize}px ${font.bodyFamily}`;
    const subLines = subText ? wrapLines(ctx, subText, maxTextWidth * 0.88).slice(0, 2) : [];
    const subLineH = subSize * 1.45;

    /* Compute total stack height for optical vertical centering */
    let totalH = 0;
    if (eyebrowText) totalH += eyebrowSize + minDim * 0.036;
    totalH += headlineLines.length * headlineLineH;
    if (yearText) totalH += minDim * 0.015 + yearSize * 0.95;
    totalH += minDim * 0.044; // ornament gap
    if (subLines.length) totalH += subLines.length * subLineH + minDim * 0.018;
    if (toShort) totalH += minDim * 0.034 + toSize;
    if (state.includeVoucher && state.showFrontBadge && !options.minimal) {
      totalH += minDim * 0.088;
    }

    let cursorY = h * centerYRatio - totalH / 2;
    cursorY = Math.max(minDim * 0.13, Math.min(h - totalH - minDim * 0.11, cursorY));

    const fillStyle = makeInkStyle(ctx, inkColor, state.shimmer, anchorX, cursorY + totalH / 2, maxTextWidth, totalH);

    ctx.save();
    if (tpl.isDark || (state.customPhoto && !options.ignoreCustomPhoto)) {
      ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 2;
    }

    ctx.textBaseline = "top";

    /* Eyebrow */
    if (eyebrowText) {
      ctx.font = `500 ${eyebrowSize}px ${font.bodyFamily}`;
      ctx.fillStyle = rgba(inkColor, tpl.isDark ? 0.84 : 0.72);
      drawTrackedText(ctx, eyebrowText, anchorX, cursorY, eyebrowSize * 0.28, align);
      cursorY += eyebrowSize + minDim * 0.036;
    }

    /* Headline */
    ctx.font = `${font.displayStyle} ${font.displayWeight} ${headlineSize}px ${font.displayFamily}`;
    ctx.fillStyle = fillStyle;
    for (const line of headlineLines) {
      drawTrackedText(ctx, line, anchorX, cursorY, headlineSize * font.tracking, align);
      cursorY += headlineLineH;
    }

    /* Year */
    if (yearText) {
      cursorY += minDim * 0.012;
      ctx.font = `${font.yearStyle} ${font.yearWeight} ${yearSize}px ${font.yearFamily}`;
      ctx.fillStyle = fillStyle;
      drawTrackedText(ctx, yearText, anchorX, cursorY, yearSize * 0.08, align);
      cursorY += yearSize * 0.96;
    }

    /* Delicate star divider */
    ctx.shadowColor = "transparent";
    cursorY += minDim * 0.022;
    if (align === "center") {
      drawDividerOrnament(ctx, anchorX, cursorY, Math.min(minDim * 0.14, 120), inkColor);
    } else {
      ctx.strokeStyle = rgba(inkColor, 0.55);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(anchorX, cursorY);
      ctx.lineTo(anchorX + Math.min(minDim * 0.16, 140), cursorY);
      ctx.stroke();
      drawFourPointStar(ctx, anchorX + Math.min(minDim * 0.16, 140) + 14, cursorY, 6, 2, rgba(inkColor, 0.85));
    }
    cursorY += minDim * 0.026;

    /* Subtitle */
    if (subLines.length) {
      ctx.font = `400 ${subSize}px ${font.bodyFamily}`;
      ctx.fillStyle = subInk;
      for (const line of subLines) {
        drawTrackedText(ctx, line, anchorX, cursorY, subSize * 0.02, align);
        cursorY += subLineH;
      }
      cursorY += minDim * 0.016;
    }

    /* Optional Recipient Tag on Front Cover */
    if (toShort) {
      cursorY += minDim * 0.012;
      ctx.font = `500 ${toSize}px ${font.bodyFamily}`;
      ctx.fillStyle = rgba(inkColor, tpl.isDark ? 0.86 : 0.78);
      drawTrackedText(ctx, `FOR ${toShort.toUpperCase()}`, anchorX, cursorY, toSize * 0.18, align);
      cursorY += toSize + minDim * 0.024;
    }

    /* Optional Gift Medallion Pill on Front Cover */
    if (state.includeVoucher && state.showFrontBadge && !options.minimal) {
      const label = getGiftBadgeLabel(state);
      const badgeSize = Math.round(minDim * 0.019);
      ctx.font = `600 ${badgeSize}px ${font.bodyFamily}`;
      const track = badgeSize * 0.16;
      const textW = measureTrackedWidth(ctx, label, track);
      const padX = minDim * 0.032;
      const bh = Math.round(minDim * 0.048);
      const bw = textW + padX * 2;
      const bx = align === "center" ? anchorX - bw / 2 : anchorX;
      const by = cursorY + minDim * 0.012;

      ctx.fillStyle = tpl.isDark ? rgba(inkColor, 0.14) : rgba(tpl.insideInk, 0.06);
      ctx.strokeStyle = rgba(inkColor, 0.58);
      ctx.lineWidth = 1.4;
      roundRect(ctx, bx, by, bw, bh, bh / 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = inkColor;
      ctx.textBaseline = "middle";
      drawTrackedText(ctx, label, bx + bw / 2, by + bh / 2 + 1, track, "center");
    }

    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /* ─── INSIDE NOTE & GIFT VOUCHER RENDERER ──────────────── */
  async function renderInsideCard(canvas, state, options = {}) {
    const ratio = DATA.RATIOS[state.ratio] || DATA.RATIOS.landscape;
    const w = options.width || ratio.width;
    const h = options.height || ratio.height;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    const tpl = DATA.getTemplate(state.templateId);
    const font = DATA.getFont(state.fontId);
    const seal = DATA.getSeal(state.sealColor);
    const minDim = Math.min(w, h);

    /* Tactile warm paper stock matching template */
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.3, w * 0.05, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    bgGrad.addColorStop(0, lighten(tpl.insideBg, 0.25));
    bgGrad.addColorStop(1, lighten(tpl.insideBg, -0.045));
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);
    drawPaperTexture(ctx, w, h, false, 808);

    const ink = tpl.insideInk;
    const accent = tpl.insideAccent;

    /* Crisp double-rule stationery border */
    drawFrame(ctx, w, h, "double", accent);

    const padX = Math.round(w * 0.11);
    const maxW = w - padX * 2;
    const cx = w / 2;
    const hasVoucher = !!state.includeVoucher;
    const isPortrait = h > w;

    let cursorY = Math.round(h * (hasVoucher ? 0.125 : 0.19));
    ctx.textBaseline = "top";

    /* Small eyebrow ornament */
    const headerLabel = `NEW YEAR ${state.year || "2027"}`;
    const smallSize = Math.round(minDim * 0.02);
    ctx.font = `500 ${smallSize}px "DM Sans", sans-serif`;
    ctx.fillStyle = rgba(accent, 0.88);
    drawTrackedText(ctx, headerLabel, cx, cursorY, smallSize * 0.32, "center");
    cursorY += smallSize + minDim * 0.026;

    drawDividerOrnament(ctx, cx, cursorY, minDim * 0.09, accent);
    cursorY += minDim * 0.04;

    /* Greeting salutation */
    const toName = (state.to || "Dear Friend").trim();
    const salutation = /^dear\s/i.test(toName) ? `${toName},` : `Dear ${toName},`;
    const salSize = Math.round(minDim * 0.044);
    ctx.font = `italic 500 ${salSize}px ${font.insideFamily}`;
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.fillText(salutation, cx, cursorY);
    cursorY += salSize * 1.48;

    /* Heartfelt message body */
    const bodyText = (state.message || "").trim() || "Wishing you calm mornings, meaningful work, and a year filled with warmth and bright beginnings.";
    const bodySize = Math.round(minDim * (hasVoucher ? 0.032 : 0.038));
    ctx.font = `400 ${bodySize}px ${font.insideFamily}`;
    ctx.fillStyle = rgba(ink, 0.86);
    const lines = wrapLines(ctx, bodyText, maxW * (isPortrait ? 0.94 : 0.84)).slice(0, hasVoucher ? 4 : 7);
    const lineH = bodySize * 1.54;
    for (const line of lines) {
      ctx.fillText(line, cx, cursorY);
      cursorY += lineH;
    }

    /* Optional Gift Voucher Ticket Box */
    if (hasVoucher) {
      cursorY += Math.round(minDim * 0.038);
      const boxW = Math.min(maxW * (isPortrait ? 0.96 : 0.84), w * 0.78);
      const boxH = Math.round(minDim * (isPortrait ? 0.255 : 0.235));
      const bx = cx - boxW / 2;
      const by = Math.min(cursorY, h - boxH - minDim * 0.2);

      /* Subtle warm vellum ticket surface */
      ctx.save();
      ctx.fillStyle = rgba(accent, 0.065);
      roundRect(ctx, bx, by, boxW, boxH, 10);
      ctx.fill();

      /* Dashed gold hairline perimeter */
      ctx.strokeStyle = rgba(accent, 0.62);
      ctx.lineWidth = Math.max(1.5, minDim * 0.002);
      ctx.setLineDash([7, 6]);
      roundRect(ctx, bx + 1, by + 1, boxW - 2, boxH - 2, 10);
      ctx.stroke();
      ctx.setLineDash([]);

      /* Ticket notches on left and right edges */
      const notchR = Math.round(minDim * 0.014);
      ctx.fillStyle = tpl.insideBg;
      [bx, bx + boxW].forEach(nx => {
        ctx.beginPath();
        ctx.arc(nx, by + boxH / 2, notchR, 0, Math.PI * 2);
        ctx.fill();
      });

      /* Ticket kicker */
      const kickerSize = Math.round(minDim * 0.0175);
      ctx.font = `600 ${kickerSize}px "DM Sans", sans-serif`;
      ctx.fillStyle = accent;
      drawTrackedText(ctx, "GIFT VOUCHER", cx, by + boxH * 0.14, kickerSize * 0.28, "center");

      /* Gift headline value or experience */
      let giftHeadline = "";
      let giftDetail = "";
      if (state.giftMode === "value") {
        giftHeadline = `${state.currency || "₹"}${(state.amount || "2,000").trim()}`;
        giftDetail = (state.giftFor || "Redeemable for anything that sparks joy").trim();
      } else if (state.giftMode === "experience") {
        giftHeadline = (state.expTitle || "Coffee & Pastry Date").trim();
        giftDetail = (state.expDetail || "Your favorite café, pastries included").trim();
      } else {
        giftHeadline = (state.customTitle || "Weekend Road Trip").trim();
        giftDetail = (state.customDetail || "Redeem anytime this year — my treat").trim();
      }

      const valueSize = Math.round(minDim * (state.giftMode === "value" ? 0.068 : 0.044));
      ctx.font = `600 ${valueSize}px ${font.insideFamily}`;
      ctx.fillStyle = ink;
      let valDrawSize = valueSize;
      while (ctx.measureText(giftHeadline).width > boxW * 0.86 && valDrawSize > 18) {
        valDrawSize -= 2;
        ctx.font = `600 ${valDrawSize}px ${font.insideFamily}`;
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(giftHeadline, cx, by + boxH * 0.48);

      const detSize = Math.round(minDim * 0.022);
      ctx.font = `400 ${detSize}px "DM Sans", sans-serif`;
      ctx.fillStyle = rgba(ink, 0.72);
      ctx.fillText(giftDetail, cx, by + boxH * 0.70);

      /* Footer metadata: Claim Code & Expiry */
      const metaSize = Math.round(minDim * 0.016);
      ctx.font = `500 ${metaSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.fillStyle = rgba(accent, 0.92);
      const codeStr = state.code ? `CODE: ${state.code}` : "";
      const expStr = state.expiry ? `VALID UNTIL: ${state.expiry.toUpperCase()}` : "";
      const metaLine = [codeStr, expStr].filter(Boolean).join("   ·   ");
      ctx.fillText(metaLine, cx, by + boxH * 0.87);
      ctx.restore();

      cursorY = by + boxH + minDim * 0.036;
    } else {
      cursorY += minDim * 0.05;
    }

    /* Sender Signature */
    const fromName = (state.from || "With warmth,").trim();
    const sigSize = Math.round(minDim * 0.036);
    const sigY = Math.max(cursorY, h - minDim * 0.175);
    ctx.font = `italic 500 ${sigSize}px ${font.insideFamily}`;
    ctx.fillStyle = ink;
    ctx.textBaseline = "top";
    ctx.textAlign = state.includeSeal ? "left" : "center";
    const sigX = state.includeSeal ? padX + minDim * 0.02 : cx;
    ctx.fillText(fromName, sigX, sigY);

    /* Subtle monogram Wax Seal bottom right */
    if (state.includeSeal) {
      const sealRadius = Math.round(minDim * 0.068);
      const sealX = w - padX - sealRadius * 1.15;
      const sealY = sigY + sigSize * 0.25;
      drawWaxSeal(ctx, sealX, Math.min(sealY, h - sealRadius * 1.65), sealRadius, seal, state.monogram || (fromName[0] || "Y"));
    }
  }

  /* ─── COMBINED SIDE-BY-SIDE SHEET ──────────────────────── */
  async function renderCombinedSheet(state) {
    const ratio = DATA.RATIOS[state.ratio] || DATA.RATIOS.landscape;
    const frontC = document.createElement("canvas");
    const insideC = document.createElement("canvas");
    await Promise.all([
      renderFrontCard(frontC, state, { width: ratio.width, height: ratio.height }),
      renderInsideCard(insideC, state, { width: ratio.width, height: ratio.height })
    ]);
    const gap = 64;
    const pad = 72;
    const combined = document.createElement("canvas");
    combined.width = ratio.width * 2 + gap + pad * 2;
    combined.height = ratio.height + pad * 2 + 54;
    const ctx = combined.getContext("2d");

    ctx.fillStyle = "#EDE5D9";
    ctx.fillRect(0, 0, combined.width, combined.height);

    ctx.shadowColor = "rgba(28, 22, 16, 0.18)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 12;
    ctx.drawImage(frontC, pad, pad);
    ctx.drawImage(insideC, pad + ratio.width + gap, pad);

    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#6F665E";
    ctx.font = '500 22px "DM Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("FRONT COVER", pad + ratio.width / 2, pad + ratio.height + 36);
    ctx.fillText("INSIDE NOTE & GIFT", pad + ratio.width + gap + ratio.width / 2, pad + ratio.height + 36);
    return combined;
  }

  /* ─── LIVE SHIMMER OVERLAY (lightweight twinkling stardust) ─ */
  function createShimmerAnimator(canvas) {
    const ctx = canvas.getContext("2d");
    const particles = [];
    const r = seededRandom(900);
    let attempt = 0;
    while (particles.length < 24 && attempt < 200) {
      attempt++;
      const x = r();
      const y = r();
      const dx = (x - 0.5) / 0.28;
      const dy = (y - 0.5) / 0.26;
      if (dx * dx + dy * dy < 1.0) continue; // keep center typography calm & unobstructed
      particles.push({
        x,
        y,
        phase: r() * Math.PI * 2,
        speed: 0.85 + r() * 1.4,
        size: 1.5 + r() * 2.5,
        star: r() > 0.48
      });
    }
    let active = true;
    let rafId = null;

    function tick(t) {
      if (!active) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const sec = t / 1000;
      for (const p of particles) {
        const pulse = Math.pow((Math.sin(sec * p.speed + p.phase) + 1) / 2, 3.2);
        if (pulse < 0.08) continue;
        const px = p.x * canvas.width;
        const py = p.y * canvas.height;
        const col = `rgba(245, 224, 168, ${pulse * 0.72})`;
        if (p.star) {
          drawFourPointStar(ctx, px, py, p.size * 2.6, p.size * 0.45, col);
        } else {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(px, py, p.size * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);

    return {
      setEnabled(enabled) {
        if (enabled === active) return;
        active = enabled;
        if (enabled) rafId = requestAnimationFrame(tick);
        else {
          if (rafId) cancelAnimationFrame(rafId);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
    };
  }

  return {
    renderFrontCard,
    renderInsideCard,
    renderCombinedSheet,
    createShimmerAnimator,
    loadImage
  };
})();
