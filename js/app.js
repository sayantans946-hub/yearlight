/* Yearlight — Interactive New Year Gift Card Studio controller */
(function () {
  const DATA = window.YEARLIGHT_DATA;
  const RENDERER = window.YEARLIGHT_RENDERER;
  const STORAGE_KEY = "yearlight_draft_v1";

  const DEFAULT_STATE = {
    templateId: "midnight-gala",
    ratio: "landscape",
    fontId: "cormorant",
    inkColor: "#EAD19B",
    frame: "hairline",
    shimmer: true,
    align: "center",
    textScale: 100,
    eyebrow: "Season's Greetings",
    headline: "Happy New Year",
    year: "2027",
    coverSub: "Warm wishes for bright mornings and bold beginnings",
    to: "Aarav & Maya",
    from: "With love, Riya",
    message: "Grateful for every laugh and steady hand this past year brought. Wishing you quiet mornings, shared tables, good health, and memories worth framing in 2027.",
    includeVoucher: true,
    showFrontBadge: false,
    giftMode: "value",
    currency: "₹",
    amount: "2,000",
    giftFor: "Books, coffee, or anything that sparks joy",
    expTitle: "Coffee & Pastry Date",
    expDetail: "Your favorite café, pastries and long catch-up included",
    customTitle: "Weekend Road Trip",
    customDetail: "Redeem anytime this year — my treat",
    code: DATA.generateCode(),
    expiry: "Dec 31, 2027",
    includeSeal: true,
    sealColor: "burgundy",
    monogram: "R",
    customPhoto: null,
    overlayOpacity: 42
  };

  let state = { ...DEFAULT_STATE };
  let activeFilter = "all";
  let activeWishCat = "warm";
  let isFlipped = false;
  let modalFlipped = false;
  let renderSeq = 0;
  let saveTimer = null;
  let toastTimer = null;
  let shimmerCtrl = null;
  let confettiRaf = null;

  /* Element cache */
  const el = (id) => document.getElementById(id);
  const canvasFront = el("canvas-front");
  const canvasInside = el("canvas-inside");
  const shimmerLayer = el("shimmer-layer");
  const cardFlipper = el("card-flipper");
  const cardTiltWrap = el("card-tilt-wrap");
  const stageSpec = el("stage-spec");
  const saveIndicator = el("stage-save-indicator");
  const toastEl = el("toast");

  /* UTF-8 safe base64url for hash sharing */
  function encodeShareState(obj) {
    const clean = { ...obj };
    delete clean.customPhoto;
    const json = JSON.stringify(clean);
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeShareState(hashStr) {
    try {
      const b64 = hashStr.replace(/-/g, "+").replace(/_/g, "/");
      const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
      const binary = atob(padded);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const parsed = JSON.parse(new TextDecoder().decode(bytes));
      if (parsed && typeof parsed === "object" && parsed.templateId) {
        return { ...DEFAULT_STATE, ...parsed, customPhoto: null };
      }
    } catch (_) {
      return null;
    }
    return null;
  }

  function buildShareUrl() {
    const base = window.location.href.split("#")[0];
    return `${base}#card=${encodeShareState(state)}`;
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
  }

  function scheduleSave() {
    saveIndicator.textContent = "Saving…";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        const toStore = { ...state };
        /* Only persist custom photo if moderately sized */
        if (toStore.customPhoto && toStore.customPhoto.length > 1200000) {
          delete toStore.customPhoto;
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
        saveIndicator.textContent = "Saved locally";
      } catch (_) {
        saveIndicator.textContent = "Draft ready";
      }
      updateShareLinkField();
    }, 280);
  }

  function updateShareLinkField() {
    const input = el("share-link-input");
    if (input) input.value = buildShareUrl();
    const note = el("photo-link-note");
    if (note) note.classList.toggle("is-hidden", !state.customPhoto);
  }

  function updateStageMeta() {
    const r = DATA.RATIOS[state.ratio] || DATA.RATIOS.landscape;
    stageSpec.innerHTML = `
      <span>${r.width} × ${r.height} px</span>
      <span class="meta-dot" aria-hidden="true">·</span>
      <span>${r.label}</span>
      <span class="meta-dot" aria-hidden="true">·</span>
      <span>No watermark</span>
    `;
    cardFlipper.style.aspectRatio = r.cssRatio;
    cardTiltWrap.classList.toggle("is-square", state.ratio === "square");
    cardTiltWrap.classList.toggle("is-portrait", state.ratio === "portrait");
    el("dl-front-dim").textContent = `${r.width} × ${r.height} PNG`;
    el("dl-inside-dim").textContent = `${r.width} × ${r.height} PNG`;
  }

  async function renderAll() {
    const seq = ++renderSeq;
    updateStageMeta();
    updateShareLinkField();
    if (shimmerCtrl) shimmerCtrl.setEnabled(state.shimmer && !isFlipped);

    await Promise.all([
      RENDERER.renderFrontCard(canvasFront, state),
      RENDERER.renderInsideCard(canvasInside, state)
    ]);
    if (seq !== renderSeq) return;
  }

  function setFlipped(flipped) {
    isFlipped = !!flipped;
    cardFlipper.classList.toggle("is-flipped", isFlipped);
    el("view-front-btn").classList.toggle("is-active", !isFlipped);
    el("view-front-btn").setAttribute("aria-selected", String(!isFlipped));
    el("view-inside-btn").classList.toggle("is-active", isFlipped);
    el("view-inside-btn").setAttribute("aria-selected", String(isFlipped));
    if (shimmerCtrl) shimmerCtrl.setEnabled(state.shimmer && !isFlipped);
  }

  /* ─── Populate Dynamic Control Grids ───────────────────── */
  function buildTemplatePicker() {
    const container = el("template-picker");
    container.innerHTML = "";
    const filtered = DATA.TEMPLATES.filter(t => activeFilter === "all" || t.category === activeFilter);
    for (const tpl of filtered) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tpl-thumb${state.templateId === tpl.id ? " is-active" : ""}`;
      btn.dataset.tplId = tpl.id;
      btn.innerHTML = `
        <div class="tpl-swatch" style="background-image:${tpl.swatchBg}; background-color:${tpl.bgBase};">
          <span class="tpl-swatch-label" style="color:${tpl.defaultInk};">${tpl.category === "letterpress" ? "2027" : ""}</span>
        </div>
        <div class="tpl-meta">
          <span class="tpl-name">${tpl.name}</span>
          <span class="tpl-tag">${tpl.tag}</span>
        </div>
      `;
      btn.addEventListener("click", () => applyTemplate(tpl.id, true));
      container.appendChild(btn);
    }
  }

  function buildFontGrid() {
    const container = el("font-grid");
    container.innerHTML = "";
    for (const f of DATA.FONTS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `font-btn${state.fontId === f.id ? " is-active" : ""}`;
      btn.dataset.fontId = f.id;
      btn.innerHTML = `
        <span class="font-sample" style="font-family:${f.sampleCss}; font-style:${f.displayStyle};">${f.sample}</span>
        <span class="font-caption">${f.name}</span>
      `;
      btn.addEventListener("click", () => {
        state.fontId = f.id;
        syncSelectionStates();
        scheduleSave();
        renderAll();
      });
      container.appendChild(btn);
    }
  }

  function buildSwatches() {
    const inkRow = el("ink-swatches");
    inkRow.innerHTML = "";
    for (const sw of DATA.INK_SWATCHES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `swatch-btn${state.inkColor.toLowerCase() === sw.value.toLowerCase() ? " is-active" : ""}`;
      btn.dataset.color = sw.value;
      btn.title = sw.name;
      btn.setAttribute("aria-label", sw.name);
      btn.style.background = sw.foil
        ? `linear-gradient(135deg, ${sw.value}, #FFF4D6 48%, ${sw.value})`
        : sw.value;
      btn.addEventListener("click", () => {
        state.inkColor = sw.value;
        el("ink-custom-input").value = sw.value;
        syncSelectionStates();
        scheduleSave();
        renderAll();
      });
      inkRow.appendChild(btn);
    }

    const sealRow = el("seal-swatches");
    sealRow.innerHTML = "";
    for (const sc of DATA.SEAL_COLORS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `swatch-btn${state.sealColor === sc.id ? " is-active" : ""}`;
      btn.dataset.seal = sc.id;
      btn.title = sc.name;
      btn.setAttribute("aria-label", sc.name);
      btn.style.background = `radial-gradient(circle at 35% 30%, ${sc.light}, ${sc.base} 65%, ${sc.rim})`;
      btn.addEventListener("click", () => {
        state.sealColor = sc.id;
        syncSelectionStates();
        scheduleSave();
        renderAll();
      });
      sealRow.appendChild(btn);
    }
  }

  function buildWishes() {
    const catRow = el("wish-cats");
    const list = el("wish-list");
    catRow.innerHTML = "";
    for (const cat of DATA.WISH_CATEGORIES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `wish-cat-btn${cat.id === activeWishCat ? " is-active" : ""}`;
      btn.textContent = cat.label;
      btn.addEventListener("click", () => {
        activeWishCat = cat.id;
        buildWishes();
      });
      catRow.appendChild(btn);
    }

    list.innerHTML = "";
    const activeCat = DATA.WISH_CATEGORIES.find(c => c.id === activeWishCat) || DATA.WISH_CATEGORIES[0];
    for (const wish of activeCat.wishes) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "wish-chip";
      chip.textContent = wish;
      chip.addEventListener("click", () => {
        state.message = wish;
        el("input-message").value = wish;
        updateCharCount();
        scheduleSave();
        renderAll();
        setFlipped(true);
        showToast("Wish inserted on the inside card");
      });
      list.appendChild(chip);
    }
  }

  function buildExperienceChips() {
    const wrap = el("exp-chips");
    wrap.innerHTML = "";
    for (const exp of DATA.EXPERIENCES) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `exp-chip${state.expTitle === exp.title ? " is-active" : ""}`;
      chip.textContent = exp.title;
      chip.addEventListener("click", () => {
        state.expTitle = exp.title;
        state.expDetail = exp.detail;
        el("input-exp-detail").value = exp.detail;
        syncSelectionStates();
        scheduleSave();
        renderAll();
      });
      wrap.appendChild(chip);
    }
  }

  /* Render full-size authentic gallery thumbnails below the studio */
  async function buildGallery() {
    const grid = el("gallery-grid");
    grid.innerHTML = "";
    for (const tpl of DATA.TEMPLATES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-card";
      btn.dataset.galleryTpl = tpl.id;
      const wrap = document.createElement("div");
      wrap.className = "gallery-canvas-wrap";
      const cv = document.createElement("canvas");
      cv.width = 600;
      cv.height = 400;
      wrap.appendChild(cv);

      const meta = document.createElement("div");
      meta.className = "gallery-meta";
      meta.innerHTML = `<span class="gallery-name">${tpl.name}</span><span class="gallery-type">${tpl.tag}</span>`;

      btn.appendChild(wrap);
      btn.appendChild(meta);
      btn.addEventListener("click", () => {
        applyTemplate(tpl.id, true);
        el("studio").scrollIntoView({ behavior: "smooth", block: "start" });
        showToast(`Loaded "${tpl.name}" edition`);
      });
      grid.appendChild(btn);

      RENDERER.renderFrontCard(cv, {
        ...DEFAULT_STATE,
        templateId: tpl.id,
        ratio: "landscape",
        fontId: tpl.defaultFont,
        inkColor: tpl.defaultInk,
        frame: tpl.defaultFrame,
        shimmer: true,
        customPhoto: null,
        showFrontBadge: false
      }, { width: 600, height: 400, minimal: true, ignoreCustomPhoto: true });
    }
  }

  function applyTemplate(templateId, keepCustomText) {
    const tpl = DATA.getTemplate(templateId);
    state.templateId = tpl.id;
    state.fontId = tpl.defaultFont;
    state.inkColor = tpl.defaultInk;
    state.frame = tpl.defaultFrame;
    state.sealColor = tpl.defaultSeal;
    if (!keepCustomText) {
      state.eyebrow = DEFAULT_STATE.eyebrow;
    }
    state.customPhoto = null;
    syncInputsFromState();
    syncSelectionStates();
    scheduleSave();
    renderAll();
    setFlipped(false);
  }

  function syncSelectionStates() {
    document.querySelectorAll(".tpl-thumb").forEach(b => b.classList.toggle("is-active", b.dataset.tplId === state.templateId));
    document.querySelectorAll(".ratio-btn").forEach(b => b.classList.toggle("is-active", b.dataset.ratio === state.ratio));
    document.querySelectorAll(".font-btn").forEach(b => b.classList.toggle("is-active", b.dataset.fontId === state.fontId));
    document.querySelectorAll("#ink-swatches .swatch-btn").forEach(b => b.classList.toggle("is-active", b.dataset.color.toLowerCase() === state.inkColor.toLowerCase()));
    document.querySelectorAll("#seal-swatches .swatch-btn").forEach(b => b.classList.toggle("is-active", b.dataset.seal === state.sealColor));
    document.querySelectorAll("#frame-options .seg-btn").forEach(b => b.classList.toggle("is-active", b.dataset.frame === state.frame));
    document.querySelectorAll("#align-options .seg-btn").forEach(b => b.classList.toggle("is-active", b.dataset.align === state.align));
    document.querySelectorAll("#gift-mode-options .seg-btn").forEach(b => b.classList.toggle("is-active", b.dataset.giftMode === state.giftMode));
    document.querySelectorAll(".exp-chip").forEach(b => b.classList.toggle("is-active", b.textContent === state.expTitle));

    el("gift-value-group").classList.toggle("is-hidden", state.giftMode !== "value");
    el("gift-exp-group").classList.toggle("is-hidden", state.giftMode !== "experience");
    el("gift-custom-group").classList.toggle("is-hidden", state.giftMode !== "custom");
    el("voucher-fields").classList.toggle("is-hidden", !state.includeVoucher);
    el("seal-settings").classList.toggle("is-hidden", !state.includeSeal);
    el("remove-photo-btn").classList.toggle("is-hidden", !state.customPhoto);
    el("overlay-slider-row").classList.toggle("is-hidden", !state.customPhoto);
    el("upload-label").textContent = state.customPhoto
      ? "Custom photo active — click to replace"
      : "Drop an image or click to browse (stays private)";
  }

  function updateCharCount() {
    el("message-char-count").textContent = `${(state.message || "").length} / 280`;
  }

  function syncInputsFromState() {
    el("ink-custom-input").value = state.inkColor;
    el("toggle-shimmer").checked = !!state.shimmer;
    el("overlay-opacity").value = state.overlayOpacity;
    el("overlay-opacity-val").textContent = `${state.overlayOpacity}%`;
    el("input-eyebrow").value = state.eyebrow;
    el("input-headline").value = state.headline;
    el("input-year").value = state.year;
    el("input-cover-sub").value = state.coverSub;
    el("input-to").value = state.to;
    el("input-from").value = state.from;
    el("input-message").value = state.message;
    updateCharCount();
    el("text-scale").value = state.textScale;
    el("text-scale-val").textContent = `${state.textScale}%`;
    el("toggle-voucher").checked = !!state.includeVoucher;
    el("toggle-front-badge").checked = !!state.showFrontBadge;
    el("input-currency").value = state.currency;
    el("input-amount").value = state.amount;
    el("input-gift-for").value = state.giftFor;
    el("input-exp-detail").value = state.expDetail;
    el("input-custom-title").value = state.customTitle;
    el("input-custom-detail").value = state.customDetail;
    el("input-code").value = state.code;
    el("input-expiry").value = state.expiry;
    el("toggle-seal").checked = !!state.includeSeal;
    el("input-monogram").value = state.monogram;
  }

  /* ─── Download / Clipboard / Print Helpers ─────────────── */
  function safeFileSlug(str) {
    return (str || "yearlight-2027").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "card";
  }

  function triggerDownloadCanvas(canvas, filename) {
    try {
      const link = document.createElement("a");
      link.download = filename;
      link.href = canvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(`Downloaded ${filename}`);
    } catch (_) {
      showToast("Export failed — try resetting any external photo");
    }
  }

  async function downloadFront() {
    await RENDERER.renderFrontCard(canvasFront, state);
    triggerDownloadCanvas(canvasFront, `new-year-${state.year || "2027"}-${safeFileSlug(state.to)}-front.png`);
  }

  async function downloadInside() {
    await RENDERER.renderInsideCard(canvasInside, state);
    triggerDownloadCanvas(canvasInside, `new-year-${state.year || "2027"}-${safeFileSlug(state.to)}-inside.png`);
  }

  async function downloadCombined() {
    showToast("Preparing side-by-side keepsake sheet…");
    const combined = await RENDERER.renderCombinedSheet(state);
    triggerDownloadCanvas(combined, `new-year-${state.year || "2027"}-${safeFileSlug(state.to)}-full.png`);
  }

  async function copyFrontToClipboard() {
    if (!navigator.clipboard || typeof ClipboardItem === "undefined") {
      downloadFront();
      return;
    }
    try {
      await RENDERER.renderFrontCard(canvasFront, state);
      const blob = await new Promise(res => canvasFront.toBlob(res, "image/png"));
      if (!blob) throw new Error("no blob");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      showToast("Front card PNG copied to clipboard");
    } catch (_) {
      showToast("Clipboard blocked — downloading PNG instead");
      downloadFront();
    }
  }

  async function copyShareLink() {
    const url = buildShareUrl();
    el("share-link-input").value = url;
    try {
      await navigator.clipboard.writeText(url);
      showToast("Wax-sealed share link copied!");
    } catch (_) {
      el("share-link-input").select();
      document.execCommand("copy");
      showToast("Share link selected & copied!");
    }
  }

  async function printFoldedCard() {
    await Promise.all([
      RENDERER.renderFrontCard(canvasFront, state),
      RENDERER.renderInsideCard(canvasInside, state)
    ]);
    el("print-front-img").src = canvasFront.toDataURL("image/png");
    el("print-inside-img").src = canvasInside.toDataURL("image/png");
    setTimeout(() => window.print(), 120);
  }

  /* ─── Custom Photo Upload (Resized Client-Side) ────────── */
  function handlePhotoFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      showToast("Please choose an image file (JPG, PNG, or WebP)");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 1400;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const s = maxSide / Math.max(width, height);
          width = Math.round(width * s);
          height = Math.round(height * s);
        }
        const off = document.createElement("canvas");
        off.width = width;
        off.height = height;
        off.getContext("2d").drawImage(img, 0, 0, width, height);
        state.customPhoto = off.toDataURL("image/jpeg", 0.84);
        state.inkColor = "#F8F3E8";
        el("ink-custom-input").value = state.inkColor;
        syncSelectionStates();
        scheduleSave();
        renderAll();
        setFlipped(false);
        showToast("Custom photo added (stays private in your browser)");
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  /* ─── Curated Surprise Generator ───────────────────────── */
  function surpriseMe() {
    const tpls = DATA.TEMPLATES;
    const nextTpl = tpls[(tpls.findIndex(t => t.id === state.templateId) + 1 + Math.floor(Math.random() * (tpls.length - 1))) % tpls.length];
    const allWishes = DATA.WISH_CATEGORIES.flatMap(c => c.wishes);
    const wish = allWishes[Math.floor(Math.random() * allWishes.length)];
    const exp = DATA.EXPERIENCES[Math.floor(Math.random() * DATA.EXPERIENCES.length)];
    const subs = [
      "Warm wishes for bright mornings and bold beginnings",
      "Twelve calm chapters and a thousand small joys",
      "Here's to open doors, shared tables, and good light",
      "Wishing you wonder, warmth, and steady momentum"
    ];

    state.templateId = nextTpl.id;
    state.fontId = nextTpl.defaultFont;
    state.inkColor = nextTpl.defaultInk;
    state.frame = nextTpl.defaultFrame;
    state.sealColor = nextTpl.defaultSeal;
    state.customPhoto = null;
    state.coverSub = subs[Math.floor(Math.random() * subs.length)];
    state.message = wish;
    if (Math.random() > 0.45) {
      state.giftMode = "experience";
      state.expTitle = exp.title;
      state.expDetail = exp.detail;
    } else {
      state.giftMode = "value";
    }
    state.code = DATA.generateCode();

    syncInputsFromState();
    syncSelectionStates();
    scheduleSave();
    renderAll();
    setFlipped(false);
    showToast(`Styled with "${nextTpl.name}"`);
  }

  /* ─── Interactive Wax-Sealed Envelope Modal + Confetti ──── */
  function launchConfetti() {
    const cv = el("confetti-canvas");
    const ctx = cv.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = window.innerWidth * dpr;
    cv.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#E3C68A", "#D4AF6A", "#F6E7C1", "#B86B5D", "#FAF6F0", "#9E742F"];
    const pieces = Array.from({ length: 78 }, () => ({
      x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 140,
      y: window.innerHeight * 0.46,
      vx: (Math.random() - 0.5) * 11,
      vy: -6 - Math.random() * 10,
      w: 5 + Math.random() * 7,
      h: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.24,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    }));

    if (confettiRaf) cancelAnimationFrame(confettiRaf);
    function step() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = 0;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.vx *= 0.985;
        p.rot += p.vr;
        p.life -= 0.0085;
        if (p.life <= 0) continue;
        alive++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive > 0) confettiRaf = requestAnimationFrame(step);
      else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
    confettiRaf = requestAnimationFrame(step);
  }

  async function openEnvelopeModal(fromSharedLink = false) {
    await Promise.all([
      RENDERER.renderFrontCard(canvasFront, state),
      RENDERER.renderInsideCard(canvasInside, state)
    ]);

    const tpl = DATA.getTemplate(state.templateId);
    const seal = DATA.getSeal(state.sealColor);
    const r = DATA.RATIOS[state.ratio] || DATA.RATIOS.landscape;
    const frontUrl = canvasFront.toDataURL("image/png");
    const insideUrl = canvasInside.toDataURL("image/png");

    const envWrap = el("envelope-wrap");
    envWrap.classList.remove("is-opening");
    envWrap.style.setProperty("--env-main", tpl.envelope.main);
    envWrap.style.setProperty("--env-shade", tpl.envelope.shade);
    envWrap.style.setProperty("--env-bottom", tpl.envelope.bottom);
    envWrap.style.setProperty("--env-flap", tpl.envelope.flap);
    envWrap.style.setProperty("--env-dark", tpl.envelope.dark);
    envWrap.style.setProperty("--seal-base", seal.base);
    envWrap.style.setProperty("--seal-light", seal.light);

    el("env-peek-img").src = frontUrl;
    el("modal-front-img").src = frontUrl;
    el("modal-inside-img").src = insideUrl;
    el("env-seal-monogram").textContent = (state.monogram || state.from?.[0] || "Y").toUpperCase().slice(0, 2);
    el("envelope-kicker").textContent = fromSharedLink ? "Someone sent you a New Year card" : "Recipient unwrap preview";
    el("envelope-heading").textContent = state.to ? `For ${state.to}` : `Happy New Year ${state.year || "2027"}`;

    const modalFlipper = el("modal-card-flipper");
    modalFlipper.style.aspectRatio = r.cssRatio;
    modalFlipper.classList.remove("is-flipped");
    modalFlipped = false;
    el("modal-flip-btn").textContent = "Read Inside Note";

    const revealedWrap = el("envelope-revealed").querySelector(".revealed-card-wrap");
    revealedWrap.classList.toggle("is-square", state.ratio === "square");
    revealedWrap.classList.toggle("is-portrait", state.ratio === "portrait");

    el("envelope-intro").hidden = false;
    el("envelope-revealed").hidden = true;
    el("envelope-modal").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function triggerEnvelopeOpen() {
    const envWrap = el("envelope-wrap");
    if (envWrap.classList.contains("is-opening")) return;
    envWrap.classList.add("is-opening");
    launchConfetti();
    setTimeout(() => {
      el("envelope-intro").hidden = true;
      el("envelope-revealed").hidden = false;
    }, 980);
  }

  function closeEnvelopeModal() {
    el("envelope-modal").hidden = true;
    document.body.style.overflow = "";
    if (confettiRaf) {
      cancelAnimationFrame(confettiRaf);
      const cv = el("confetti-canvas");
      cv.getContext("2d").clearRect(0, 0, cv.width, cv.height);
    }
  }

  /* ─── Bind All Events ──────────────────────────────────── */
  function bindEvents() {
    /* Inspector tabs */
    document.querySelectorAll(".panel-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.tab;
        document.querySelectorAll(".panel-tab").forEach(t => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        document.querySelectorAll(".tab-pane").forEach(p => p.classList.toggle("is-active", p.id === `pane-${target}`));
        const panelBody = document.querySelector(".panel-body");
        if (panelBody) panelBody.scrollTop = 0;
        if (target === "gift" && !isFlipped) setFlipped(true);
        if (target === "design" && isFlipped) setFlipped(false);
        if (target === "export") updateShareLinkField();
      });
    });

    /* Template filter chips */
    document.querySelectorAll(".filter-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        activeFilter = chip.dataset.filter;
        document.querySelectorAll(".filter-chip").forEach(c => c.classList.toggle("is-active", c === chip));
        buildTemplatePicker();
      });
    });

    /* Front/Inside view toggle */
    el("view-front-btn").addEventListener("click", () => setFlipped(false));
    el("view-inside-btn").addEventListener("click", () => setFlipped(true));
    el("flip-card-btn").addEventListener("click", () => setFlipped(!isFlipped));
    el("surprise-btn").addEventListener("click", surpriseMe);

    /* Subtle tactile card tilt + paper sheen on desktop mouse hover */
    cardTiltWrap.addEventListener("mousemove", (e) => {
      if (window.matchMedia("(max-width: 1080px)").matches) return;
      const rect = cardTiltWrap.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * 6;
      const ry = (px - 0.5) * 6;
      cardTiltWrap.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      cardTiltWrap.style.setProperty("--sheen-x", `${px * 100}%`);
      cardTiltWrap.style.setProperty("--sheen-y", `${py * 100}%`);
    });
    cardTiltWrap.addEventListener("mouseleave", () => {
      cardTiltWrap.style.transform = "";
    });

    /* Ratio selector */
    document.querySelectorAll(".ratio-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.ratio = btn.dataset.ratio;
        syncSelectionStates();
        scheduleSave();
        renderAll();
      });
    });

    /* Frame selector */
    document.querySelectorAll("#frame-options .seg-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.frame = btn.dataset.frame;
        syncSelectionStates();
        scheduleSave();
        renderAll();
        setFlipped(false);
      });
    });

    /* Alignment selector */
    document.querySelectorAll("#align-options .seg-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.align = btn.dataset.align;
        syncSelectionStates();
        scheduleSave();
        renderAll();
        setFlipped(false);
      });
    });

    /* Gift mode selector */
    document.querySelectorAll("#gift-mode-options .seg-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.giftMode = btn.dataset.giftMode;
        syncSelectionStates();
        scheduleSave();
        renderAll();
        setFlipped(true);
      });
    });

    /* Color picker & shimmer toggle */
    el("ink-custom-input").addEventListener("input", (e) => {
      state.inkColor = e.target.value;
      syncSelectionStates();
      scheduleSave();
      renderAll();
    });
    el("toggle-shimmer").addEventListener("change", (e) => {
      state.shimmer = e.target.checked;
      scheduleSave();
      renderAll();
    });

    /* Custom photo drag-drop & file picker */
    const uploadZone = el("upload-zone");
    const uploadInput = el("photo-upload-input");
    uploadInput.addEventListener("change", (e) => {
      if (e.target.files?.[0]) handlePhotoFile(e.target.files[0]);
      uploadInput.value = "";
    });
    ["dragenter", "dragover"].forEach(ev => uploadZone.addEventListener(ev, (e) => {
      e.preventDefault();
      uploadZone.classList.add("is-dragover");
    }));
    ["dragleave", "drop"].forEach(ev => uploadZone.addEventListener(ev, (e) => {
      e.preventDefault();
      uploadZone.classList.remove("is-dragover");
    }));
    uploadZone.addEventListener("drop", (e) => {
      if (e.dataTransfer?.files?.[0]) handlePhotoFile(e.dataTransfer.files[0]);
    });
    el("remove-photo-btn").addEventListener("click", () => {
      state.customPhoto = null;
      state.inkColor = DATA.getTemplate(state.templateId).defaultInk;
      el("ink-custom-input").value = state.inkColor;
      syncSelectionStates();
      scheduleSave();
      renderAll();
      showToast("Custom photo removed");
    });
    el("overlay-opacity").addEventListener("input", (e) => {
      state.overlayOpacity = Number(e.target.value);
      el("overlay-opacity-val").textContent = `${state.overlayOpacity}%`;
      scheduleSave();
      renderAll();
    });

    /* Live text inputs */
    const bindField = (id, key, flipHint) => {
      const node = el(id);
      node.addEventListener("input", () => {
        state[key] = node.value;
        if (key === "message") updateCharCount();
        scheduleSave();
        renderAll();
        if (flipHint === "inside" && !isFlipped) setFlipped(true);
        if (flipHint === "front" && isFlipped) setFlipped(false);
      });
    };
    bindField("input-eyebrow", "eyebrow", "front");
    bindField("input-headline", "headline", "front");
    bindField("input-year", "year", "front");
    bindField("input-cover-sub", "coverSub", "front");
    bindField("input-to", "to");
    bindField("input-from", "from", "inside");
    bindField("input-message", "message", "inside");
    bindField("input-amount", "amount", "inside");
    bindField("input-gift-for", "giftFor", "inside");
    bindField("input-exp-detail", "expDetail", "inside");
    bindField("input-custom-title", "customTitle", "inside");
    bindField("input-custom-detail", "customDetail", "inside");
    bindField("input-code", "code", "inside");
    bindField("input-expiry", "expiry", "inside");
    bindField("input-monogram", "monogram", "inside");

    el("input-currency").addEventListener("change", (e) => {
      state.currency = e.target.value;
      scheduleSave();
      renderAll();
      setFlipped(true);
    });
    el("text-scale").addEventListener("input", (e) => {
      state.textScale = Number(e.target.value);
      el("text-scale-val").textContent = `${state.textScale}%`;
      scheduleSave();
      renderAll();
      setFlipped(false);
    });

    /* Toggles on Gift Tab */
    el("toggle-voucher").addEventListener("change", (e) => {
      state.includeVoucher = e.target.checked;
      syncSelectionStates();
      scheduleSave();
      renderAll();
      setFlipped(true);
    });
    el("toggle-front-badge").addEventListener("change", (e) => {
      state.showFrontBadge = e.target.checked;
      scheduleSave();
      renderAll();
      setFlipped(false);
    });
    el("toggle-seal").addEventListener("change", (e) => {
      state.includeSeal = e.target.checked;
      syncSelectionStates();
      scheduleSave();
      renderAll();
      setFlipped(true);
    });
    el("regen-code-btn").addEventListener("click", () => {
      state.code = DATA.generateCode();
      el("input-code").value = state.code;
      scheduleSave();
      renderAll();
      setFlipped(true);
    });

    /* Reset draft */
    el("reset-card-btn").addEventListener("click", () => {
      state = { ...DEFAULT_STATE, code: DATA.generateCode() };
      localStorage.removeItem(STORAGE_KEY);
      if (window.location.hash.startsWith("#card=")) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      syncInputsFromState();
      syncSelectionStates();
      renderAll();
      setFlipped(false);
      showToast("Card reset to default edition");
    });

    /* Export & Share buttons */
    el("header-download-btn").addEventListener("click", downloadFront);
    el("quick-dl-front").addEventListener("click", downloadFront);
    el("dl-front-btn").addEventListener("click", downloadFront);
    el("quick-dl-inside").addEventListener("click", downloadInside);
    el("dl-inside-btn").addEventListener("click", downloadInside);
    el("dl-combined-btn").addEventListener("click", downloadCombined);
    el("copy-image-btn").addEventListener("click", copyFrontToClipboard);
    el("print-card-btn").addEventListener("click", printFoldedCard);
    el("quick-copy-link").addEventListener("click", copyShareLink);
    el("copy-link-btn").addEventListener("click", copyShareLink);

    /* Envelope reveal modal buttons */
    el("header-envelope-btn").addEventListener("click", () => openEnvelopeModal(false));
    el("quick-envelope-btn").addEventListener("click", () => openEnvelopeModal(false));
    el("open-envelope-tab-btn").addEventListener("click", () => openEnvelopeModal(false));
    el("env-seal-btn").addEventListener("click", triggerEnvelopeOpen);
    el("env-open-btn").addEventListener("click", triggerEnvelopeOpen);
    el("close-envelope-btn").addEventListener("click", closeEnvelopeModal);
    el("envelope-backdrop").addEventListener("click", closeEnvelopeModal);
    el("modal-edit-btn").addEventListener("click", () => {
      closeEnvelopeModal();
      el("studio").scrollIntoView({ behavior: "smooth" });
    });
    el("modal-flip-btn").addEventListener("click", () => {
      modalFlipped = !modalFlipped;
      el("modal-card-flipper").classList.toggle("is-flipped", modalFlipped);
      el("modal-flip-btn").textContent = modalFlipped ? "View Front Cover" : "Read Inside Note";
    });
    el("modal-download-btn").addEventListener("click", () => {
      if (modalFlipped) downloadInside();
      else downloadFront();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !el("envelope-modal").hidden) {
        closeEnvelopeModal();
      }
    });
  }

  /* ─── Boot ─────────────────────────────────────────────── */
  async function init() {
    let openedFromHash = false;
    if (window.location.hash.startsWith("#card=")) {
      const shared = decodeShareState(window.location.hash.slice(6));
      if (shared) {
        state = shared;
        openedFromHash = true;
      }
    } else {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
        if (saved && typeof saved === "object" && saved.templateId) {
          state = { ...DEFAULT_STATE, ...saved };
        }
      } catch (_) {}
    }

    shimmerCtrl = RENDERER.createShimmerAnimator(shimmerLayer);
    buildTemplatePicker();
    buildFontGrid();
    buildSwatches();
    buildWishes();
    buildExperienceChips();
    syncInputsFromState();
    syncSelectionStates();
    bindEvents();

    /* Wait briefly for Google Fonts so canvas text uses exact editorial serifs */
    await Promise.race([
      document.fonts.ready,
      new Promise(res => setTimeout(res, 1500))
    ]);

    await renderAll();
    buildGallery();

    if (openedFromHash) {
      openEnvelopeModal(true);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
