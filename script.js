// ===================================================
// BUDDHA POST GENERATOR - Main Script
// ===================================================

(function () {
  'use strict';

  // ---- DOM References ----
  const uploadZone    = document.getElementById('uploadZone');
  const imageUpload   = document.getElementById('imageUpload');
  const uploadContent = document.getElementById('uploadContent');
  const uploadPreview = document.getElementById('uploadPreview');
  const previewThumb  = document.getElementById('previewThumb');
  const changeImageBtn = document.getElementById('changeImageBtn');
  const chapterSelect = document.getElementById('chapterSelect');
  const verseSelect   = document.getElementById('verseSelect');
  const generateBtn   = document.getElementById('generateBtn');
  const downloadBtn   = document.getElementById('downloadBtn');
  const captionSection = document.getElementById('captionSection');
  const postCaption    = document.getElementById('postCaption');
  const copyCaptionBtn = document.getElementById('copyCaptionBtn');
  const postCanvas    = document.getElementById('postCanvas');
  const previewPlaceholder = document.getElementById('previewPlaceholder');

  // ---- State ----
  let uploadedImage = null;   // HTMLImageElement
  let currentVerse  = null;   // verse object from VERSE_DATA

  // ---- Canvas settings (High Quality Post: 2160×2160) ----
  const CANVAS_SIZE = 2160;

  // ---- Social Media Hashtags ----
  const HASHTAGS = '#buddha #buddhaquotes #buddhalove #buddhastatue #buddhas #buddhatemple #buddhatobuddha #buddhaful #buddhanature #buddhaquotes #buddhaimage #buddhabless #buddhateachings #buddhadharma #buddhaeden';

  // ---- Preload both logo images ----
  const logoPNG   = new Image();   // colored logo (for light backgrounds)
  const logoWhite = new Image();   // white logo  (for dark backgrounds)
  let logosReady  = 0;

  function onLogoLoad() {
    logosReady++;
    // Both loaded → nothing special needed, just track readiness
  }

  logoPNG.onload   = onLogoLoad;
  logoWhite.onload = onLogoLoad;
  logoPNG.onerror  = () => console.warn('Could not load colored logo PNG');
  logoWhite.onerror = () => console.warn('Could not load white logo PNG');

  logoPNG.src   = 'Siri Sadaham Viharaya PNG.png';
  logoWhite.src = 'Siri Sadaham Viharaya White.png';

  // ---- Preload daham.png (title image) ----
  const dahamImg = new Image();
  dahamImg.onerror = () => console.warn('Could not load daham.png');
  dahamImg.src = 'daham.png';

  // ================================================
  // AUTO BACKGROUND CATALOG
  // Each entry: { label, url, focalX (0-1) }
  // focalX = horizontal position of the main subject
  // We want the subject to appear on the RIGHT of the card.
  // The card occupies 0–55% of canvas width, so focalX > 0.6 is ideal.
  // ================================================
  const AUTO_BACKGROUNDS = [
    {
      label: 'ධ්‍යාන බුදුරදුන්',
      url: 'https://images.unsplash.com/photo-1529408632839-a54952c491e5?w=2160&q=90&auto=format&fit=crop',
      focalX: 0.75
    },
    {
      label: 'චතුරශ්‍ර ත්‍රිකෝණය',
      url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=2160&q=90&auto=format&fit=crop',
      focalX: 0.72
    },
    {
      label: 'ස්වර්ණ බුද්ධ',
      url: 'https://images.unsplash.com/photo-1593359863503-f8b5b5d3bc54?w=2160&q=90&auto=format&fit=crop',
      focalX: 0.78
    },
    {
      label: 'ලෝතස් ආශ්‍රම',
      url: 'https://images.unsplash.com/photo-1585409677983-0f6c41ca9c3b?w=2160&q=90&auto=format&fit=crop',
      focalX: 0.68
    },
    {
      label: 'ශාන්ත ආලෝකය',
      url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=2160&q=90&auto=format&fit=crop',
      focalX: 0.65
    },
    {
      label: 'සාගර රාත්‍රිය',
      url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=2160&q=90&auto=format&fit=crop',
      focalX: 0.80
    },
    {
      label: 'ගිනි ප්‍රභා',
      url: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=2160&q=90&auto=format&fit=crop',
      focalX: 0.70
    },
    {
      label: 'ලැගෙනා කදු',
      url: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=2160&q=90&auto=format&fit=crop',
      focalX: 0.75
    },
  ];

  // Selected auto background state
  let autoBgImage    = null;   // loaded HTMLImageElement
  let autoBgFocalX   = 0.75;  // focal point 0-1
  let usingAutoBg    = false;  // which mode is active

  // ---- Build the grid ----
  function buildAutoBgGrid() {
    const grid = document.getElementById('autoBgGrid');
    AUTO_BACKGROUNDS.forEach((bg, idx) => {
      const item = document.createElement('div');
      item.className = 'auto-bg-item';
      item.dataset.idx = idx;

      const img = document.createElement('img');
      img.src = bg.url;
      img.alt = bg.label;
      img.crossOrigin = 'anonymous';
      img.loading = 'lazy';

      const label = document.createElement('div');
      label.className = 'bg-label';
      label.textContent = bg.label;

      const tick = document.createElement('div');
      tick.className = 'selected-tick';
      tick.textContent = '✓';

      item.appendChild(img);
      item.appendChild(label);
      item.appendChild(tick);

      item.addEventListener('click', () => selectAutoBg(item, img, bg.focalX));
      grid.appendChild(item);
    });
  }
  buildAutoBgGrid();

  function selectAutoBg(item, imgEl, focalX) {
    // Deselect all
    document.querySelectorAll('.auto-bg-item').forEach(el => el.classList.remove('selected'));
    item.classList.add('selected');

    autoBgFocalX = focalX;
    usingAutoBg  = true;

    // If the <img> is already loaded, use it; otherwise wait
    if (imgEl.complete && imgEl.naturalWidth > 0) {
      autoBgImage = imgEl;
      uploadedImage = imgEl;    // reuse same render pipeline
      checkReady();
    } else {
      imgEl.onload = () => {
        autoBgImage = imgEl;
        uploadedImage = imgEl;
        checkReady();
      };
    }
  }

  // ---- Tab switching ----
  const tabUpload  = document.getElementById('tabUpload');
  const tabAuto    = document.getElementById('tabAuto');
  const panelUpload = document.getElementById('panelUpload');
  const panelAuto  = document.getElementById('panelAuto');

  [tabUpload, tabAuto].forEach(btn => {
    btn.addEventListener('click', () => {
      [tabUpload, tabAuto].forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const isAuto = btn.dataset.tab === 'auto';
      panelUpload.style.display = isAuto ? 'none' : 'block';
      panelAuto.style.display   = isAuto ? 'block' : 'none';

      if (!isAuto) {
        // Switched back to upload — clear auto selection
        usingAutoBg = false;
        document.querySelectorAll('.auto-bg-item').forEach(el => el.classList.remove('selected'));
        if (!uploadedImage || uploadedImage === autoBgImage) {
          uploadedImage = null;
        }
        autoBgImage = null;
        checkReady();
      }
    });
  });



  uploadZone.addEventListener('click', () => imageUpload.click());
  changeImageBtn.addEventListener('click', (e) => { e.stopPropagation(); imageUpload.click(); });

  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
  });
  uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('drag-over'));
  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) loadImage(file);
  });

  imageUpload.addEventListener('change', () => {
    if (imageUpload.files[0]) loadImage(imageUpload.files[0]);
  });

  function loadImage(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        uploadedImage = img;
        previewThumb.src = e.target.result;
        uploadContent.style.display = 'none';
        uploadPreview.style.display = 'block';
        checkReady();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  // ================================================
  // CASCADING CHAPTER → VERSE SELECTION
  // ================================================

  // Populate chapter dropdown — only chapters present in VERSE_DATA
  function initChapterSelect() {
    // Collect unique two-digit chapter codes (e.g. "01", "02")
    const seen = {};
    Object.keys(VERSE_DATA).forEach(key => {
      const code = key.slice(0, 2);
      seen[code] = true;
    });

    // Sort codes numerically to fix ordering issues (e.g., 01, 02, ..., 26)
    const sortedCodes = Object.keys(CHAPTER_NAMES).sort((a, b) => parseInt(a) - parseInt(b));

    sortedCodes.forEach(code => {
      if (seen[code]) {
        const opt = document.createElement('option');
        opt.value = code;
        // Show "1. Chapter Name" instead of "01. Chapter Name"
        let label = CHAPTER_NAMES[code];
        if (label.startsWith('0')) {
          label = label.substring(1);
        }
        opt.text = label;
        chapterSelect.add(opt);
      }
    });
  }
  initChapterSelect();

  // When chapter changes → repopulate verse dropdown
  chapterSelect.addEventListener('change', () => {
    const chapter = chapterSelect.value;
    verseSelect.innerHTML = '<option value="">-- ගාථාව තෝරන්න --</option>';
    currentVerse = null;
    if (!chapter) {
      verseSelect.disabled = true;
      checkReady();
      return;
    }
    // Fill verse options for this chapter
    Object.entries(VERSE_DATA)
      .filter(([k]) => k.startsWith(chapter + '.'))
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([key, v]) => {
        const opt = document.createElement('option');
        opt.value = key;
        // First Pali word(s) as label
        const firstLine = v.pali.split('\n')[0].split(' – ')[0];
        opt.textContent = `${key} – ${firstLine}`;
        verseSelect.appendChild(opt);
      });
    verseSelect.disabled = false;
    checkReady();
  });

  verseSelect.addEventListener('change', () => {
    const key = verseSelect.value;
    currentVerse = key ? VERSE_DATA[key] : null;
    checkReady();
  });

  function checkReady() {
    const ready = uploadedImage && currentVerse;
    generateBtn.disabled = !ready;
  }

  // ================================================
  // GENERATE POST
  // ================================================

  generateBtn.addEventListener('click', () => {
    if (!uploadedImage || !currentVerse) return;
    renderPost(uploadedImage, currentVerse);
    generateCaption(currentVerse);
  });

  function renderPost(img, verse) {
    const canvas = postCanvas;
    const ctx    = canvas.getContext('2d');
    const W = CANVAS_SIZE, H = CANVAS_SIZE;
    canvas.width  = W;
    canvas.height = H;

    // 1) Draw background image (cover-fit, with focal point for auto backgrounds)
    const focalX = usingAutoBg ? autoBgFocalX : 0.5;
    drawImageCover(ctx, img, 0, 0, W, H, focalX);

    // 2) Overlay darken gradient (left half darker for readability)
    const overlay = ctx.createLinearGradient(0, 0, W, 0);
    overlay.addColorStop(0,    'rgba(0,0,0,0.72)');
    overlay.addColorStop(0.5,  'rgba(0,0,0,0.48)');
    overlay.addColorStop(1,    'rgba(0,0,0,0.10)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, W, H);

    // 3) Title – "දහම් සිතුවිල්ල"
    drawTitle(ctx, W, H);

    // 4) Verse card (left side)
    drawVerseCard(ctx, verse, W, H);

    // 5) Number badge (drawn after card to sit on top)
    drawNumberBadge(ctx, verse.number, W, H);

    // 6) Logo area bottom
    drawLogo(ctx, W, H);

    // Show canvas / hide placeholder
    previewPlaceholder.style.display = 'none';
    canvas.style.display = 'block';
    downloadBtn.style.display = 'flex';
    captionSection.style.display = 'block';
  }

  // ---- Generate Caption ----
  function generateCaption(verse) {
    const template = `දහම් සිතුවිල්ල 🍃
.
.
.
.
"${verse.pali}"

${verse.sinhala}

${verse.source}
.
.
.
.
.
${HASHTAGS}`;

    postCaption.textContent = template;
  }

  // ---- Copy Caption ----
  copyCaptionBtn.addEventListener('click', () => {
    const text = postCaption.textContent;
    navigator.clipboard.writeText(text).then(() => {
      copyCaptionBtn.classList.add('copied');
      const originalHtml = copyCaptionBtn.innerHTML;
      copyCaptionBtn.innerHTML = '<span>✅ Copied!</span>';
      setTimeout(() => {
        copyCaptionBtn.classList.remove('copied');
        copyCaptionBtn.innerHTML = originalHtml;
      }, 2000);
    });
  });

  // ---- Draw image cover-fit ----
  // focalX (0-1): horizontal focal point of the image (default 0.5 = centre)
  // For auto backgrounds we pass the stored autoBgFocalX so the subject
  // is shifted to appear on the RIGHT of the card (which occupies left ~55%).
  function drawImageCover(ctx, img, x, y, w, h, focalX) {
    const imgAR = img.width  / img.height;
    const boxAR = w / h;
    let sw, sh, sx, sy;

    if (imgAR > boxAR) {
      // Image is wider → crop horizontally based on focalX
      sh = img.height;
      sw = sh * boxAR;
      const fX = (focalX !== undefined) ? focalX : 0.5;
      sx = Math.max(0, Math.min(img.width - sw, (img.width * fX) - sw / 2));
      sy = 0;
    } else {
      // Image is taller → centre-crop vertically
      sw = img.width;
      sh = sw / boxAR;
      sx = 0;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  // ---- Title (daham.png image) ----
  function drawTitle(ctx, W, H) {
    if (dahamImg.complete && dahamImg.naturalWidth > 0) {
      // Scale the image to fit in the top-left area
      // Target width = ~32% of canvas, height auto-scaled
      const targetW = Math.round(W * 0.32);
      const scale   = targetW / dahamImg.naturalWidth;
      const targetH = Math.round(dahamImg.naturalHeight * scale);

      // Center horizontally over the card (card center = W*0.038 + W*0.2475)
      const cardCenterX = W * 0.038 + W * 0.2475;
      const imgX = Math.round(cardCenterX - targetW / 2);
      // Position near top with a small top margin (moved slightly down)
      const imgY = Math.round(H * 0.039);

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur  = Math.round(W * 0.016);
      ctx.shadowOffsetY = Math.round(H * 0.003);
      ctx.drawImage(dahamImg, imgX, imgY, targetW, targetH);
      ctx.restore();
    } else {
      // Fallback: render text if image not loaded
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(201,150,58,0.9)';
      ctx.shadowBlur  = Math.round(W * 0.03);
      const titleSize = Math.round(W * 0.072);
      ctx.font = `700 ${titleSize}px "Noto Serif Sinhala", serif`;
      const grad = ctx.createLinearGradient(W * 0.1, 0, W * 0.6, 0);
      grad.addColorStop(0,   '#f0c060');
      grad.addColorStop(0.5, '#fff0b0');
      grad.addColorStop(1,   '#c9963a');
      ctx.fillStyle = grad;
      ctx.fillText('\u0daf\u0dc4\u0db8\u0dca \u0dc3\u0dd2\u0dad\u0dd4\u0dc0\u0dd2\u0dbd\u0dca\u0dbd', W * 0.32, H * 0.082);
      ctx.restore();
    }
  }

  // ---- Number badge ----
  function drawNumberBadge(ctx, number, W, H) {
    // Center of the verse card: cardX (0.038W) + cardW/2 (0.495W/2) = 0.2855W
    const cx = W * 0.2855;
    // Top edge of the verse card: cardY (0.215H)
    const cy = H * 0.215;
    const rx = W * 0.045; // Radius for circular shape
    const ry = W * 0.045; 

    ctx.save();

    // Badge shadow
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur  = Math.round(W * 0.011);

    // Badge fill (gold gradient)
    const bGrad = ctx.createRadialGradient(cx, cy - ry * 0.2, 0, cx, cy, rx);
    bGrad.addColorStop(0, '#f0c060');
    bGrad.addColorStop(1, '#a37a2a');
    ctx.fillStyle = bGrad;

    // Draw circular shape
    ctx.beginPath();
    ctx.arc(cx, cy, rx, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    // Badge text
    const badgeSize = Math.round(W * 0.026);
    ctx.font = `700 ${badgeSize}px "Inter", monospace`;
    ctx.fillStyle = '#1a1000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(number, cx, cy);

    ctx.restore();
  }

  // ---- Verse card ----
  function drawVerseCard(ctx, verse, W, H) {
    const cardX = W * 0.038;
    const cardY = H * 0.215;
    const cardW = W * 0.495;
    const cardH = H * 0.640;
    const r     = W * 0.022;

    ctx.save();

    // Card shadow
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur  = Math.round(W * 0.037);
    ctx.shadowOffsetX = Math.round(W * 0.0037);
    ctx.shadowOffsetY = Math.round(H * 0.0074);

    // Card background
    const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
    cardGrad.addColorStop(0,   'rgba(30,20,5,0.88)');
    cardGrad.addColorStop(1,   'rgba(15,10,3,0.92)');
    ctx.fillStyle = cardGrad;
    roundRect(ctx, cardX, cardY, cardW, cardH, r);
    ctx.fill();

    // Card border (golden)
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(201,150,58,0.45)';
    ctx.lineWidth   = Math.max(1, Math.round(W * 0.00185));
    roundRect(ctx, cardX, cardY, cardW, cardH, r);
    ctx.stroke();

    ctx.restore();

    // ---- Clip all subsequent drawing to the card bounds ----
    ctx.save();
    roundRect(ctx, cardX + 2, cardY + 2, cardW - 4, cardH - 4, r);
    ctx.clip();
    const padX = cardX + cardW * 0.07;
    const padW = cardW * 0.86;
    let   curY = cardY + cardH * 0.06;

    // Quote marks
    drawQuoteMarks(ctx, padX, curY, padW, cardH);

    // ---- Pali verse (split on \n and " – ", each phrase on own line) ----
    // Split \n first, then split each line by " – " to remove the dash separator
    const paliRawLines = verse.pali
      .split('\n')
      .flatMap(line => line.split(' – ').map(s => s.trim()))
      .filter(s => s.length > 0);
    // Auto-size font so the longest phrase fits within padW
    const paliSize = calcFontSize(paliRawLines, padW, W * 0.027, W * 0.018, ctx, 'Noto Serif Sinhala');
    ctx.save();
    ctx.font = `600 ${paliSize}px "Noto Serif Sinhala", serif`;
    ctx.fillStyle = '#f5ecd6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur  = Math.round(W * 0.0055);

    // Build final line list: word-wrap each \n segment
    const paliWrapped = [];
    for (const rawLine of paliRawLines) {
      const subLines = wrapText(ctx, rawLine, padW,
        `600 ${paliSize}px "Noto Serif Sinhala", serif`);
      paliWrapped.push(...subLines);
    }

    curY += cardH * 0.07; // space after top quote mark
    const paliLineH = paliSize * 1.55;
    for (const line of paliWrapped) {
      ctx.fillText(line, cardX + cardW / 2, curY);
      curY += paliLineH;
    }
    ctx.restore();

    // Bottom quote mark
    curY += cardH * 0.01;
    drawQuoteMarkBottom(ctx, padX + padW, curY, W);

    // Divider
    curY += cardH * 0.04;
    ctx.save();
    ctx.strokeStyle = 'rgba(201,150,58,0.25)';
    ctx.lineWidth   = Math.max(1, Math.round(W * 0.00092));
    ctx.beginPath();
    ctx.moveTo(cardX + cardW * 0.08, curY);
    ctx.lineTo(cardX + cardW * 0.92, curY);
    ctx.stroke();
    ctx.restore();

    curY += cardH * 0.04;

    // ---- Sinhala explanation (Auto-scaling to fit) ----
    let sinhalaSize = W * 0.0215; // Starting font size
    let sinhalaLines = [];
    let sinhalaLineH = 0;
    
    // Calculate available vertical space before the source reference
    const bottomLimitY = cardY + cardH - cardH * 0.14; 
    const maxSinhalaH = bottomLimitY - curY;

    // Decrease font size until all lines fit within the vertical space
    while (sinhalaSize > W * 0.012) {
      sinhalaLineH = sinhalaSize * 1.65;
      sinhalaLines = wrapText(ctx, verse.sinhala, padW, `${sinhalaSize}px "Noto Sans Sinhala", sans-serif`);
      if (sinhalaLines.length * sinhalaLineH <= maxSinhalaH) break;
      sinhalaSize -= 0.5; // Decrement font size
    }

    ctx.save();
    ctx.font = `400 ${sinhalaSize}px "Noto Sans Sinhala", sans-serif`;
    ctx.fillStyle = '#d4c09a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    let sinhalaY = curY;
    for (const line of sinhalaLines) {
      ctx.fillText(line, cardX + cardW / 2, sinhalaY);
      sinhalaY += sinhalaLineH;
    }
    ctx.restore();

    // ---- Source reference ----
    const srcY = cardY + cardH - cardH * 0.1;
    const srcSize = W * 0.019;
    const srcLines = wrapText(ctx, verse.source, padW * 0.92,
      `400 italic ${srcSize}px "Noto Sans Sinhala", sans-serif`);
    ctx.save();
    ctx.font = `400 italic ${srcSize}px "Noto Sans Sinhala", sans-serif`;
    ctx.fillStyle = '#a08858';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    let srcLineY = srcY;
    for (const line of srcLines) {
      ctx.fillText(line, cardX + cardW / 2, srcLineY);
      srcLineY += srcSize * 1.6;
    }
    ctx.restore();

    // ---- Close clip region ----
    ctx.restore();
  }

  // ---- Draw opening quote marks " ----
  function drawQuoteMarks(ctx, x, y, w, cardH) {
    ctx.save();
    ctx.font = `bold ${Math.round(w * 0.16)}px Georgia, serif`;
    ctx.fillStyle = 'rgba(201,150,58,0.7)';
    ctx.textBaseline = 'top';
    ctx.fillText('\u201C', x - w * 0.01, y + cardH * 0.01);
    ctx.restore();
  }

  // ---- Draw closing quote mark ----
  function drawQuoteMarkBottom(ctx, x, y, W) {
    ctx.save();
    ctx.font = `bold ${Math.round(W * 0.05)}px Georgia, serif`;
    ctx.fillStyle = 'rgba(201,150,58,0.7)';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'right';
    ctx.fillText('\u201D', x, y - W * 0.015);
    ctx.restore();
  }

  // ================================================
  // UTILITY: Sample average brightness of a canvas region
  // Returns 0 (black) – 255 (white)
  // ================================================
  function sampleBrightness(ctx, x, y, w, h) {
    try {
      const data = ctx.getImageData(x, y, w, h).data;
      let total = 0;
      const pixels = data.length / 4;
      for (let i = 0; i < data.length; i += 4) {
        // Perceived luminance (ITU-R BT.601)
        total += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      }
      return total / pixels;
    } catch (e) {
      return 0; // default to dark if CORS issue
    }
  }

  // ---- Logo at bottom (PNG image) ----
  function drawLogo(ctx, W, H) {
    ctx.save();

    // ---- Determine logo version based on bottom-strip brightness ----
    // Sample the bottom 12% of the canvas (after background was drawn)
    const stripY = Math.round(H * 0.88);
    const stripH = Math.round(H * 0.12);
    const brightness = sampleBrightness(ctx, 0, stripY, W, stripH);
    // Light background (brightness > 128) → use colored logo
    // Dark background                      → use white logo
    const logoImg = brightness > 128 ? logoPNG : logoWhite;

    // ---- Semi-transparent gradient bar ----
    const barGrad = ctx.createLinearGradient(0, H * 0.87, 0, H);
    if (brightness > 128) {
      // Light BG: slight white veil so colored logo pops
      barGrad.addColorStop(0, 'rgba(255,255,255,0)');
      barGrad.addColorStop(1, 'rgba(255,255,255,0.45)');
    } else {
      // Dark BG: slight dark veil so white logo pops
      barGrad.addColorStop(0, 'rgba(0,0,0,0)');
      barGrad.addColorStop(1, 'rgba(0,0,0,0.55)');
    }
    ctx.fillStyle = barGrad;
    ctx.fillRect(0, H * 0.87, W, H * 0.13);

    // ---- Draw the PNG logo -- centered within the verse card ----
    // Card occupies: cardX = W*0.038, cardW = W*0.495
    // => horizontal center of card = W*0.038 + W*0.2475 = W*0.2855
    const cardCenterX = W * 0.038 + W * 0.2475;

    if (logoImg.complete && logoImg.naturalWidth > 0) {
      // Max constraints: height = 35% canvas, width = 120% of card width
      const maxH = H * 0.33;
      const maxW = W * 0.495 * 1.20;   // allow logo to be wider than card if needed

      // Scale to fit within both limits (use the smaller scale)
      const scaleByH = maxH / logoImg.naturalHeight;
      const scaleByW = maxW / logoImg.naturalWidth;
      const scale    = Math.min(scaleByH, scaleByW);

      const targetW = Math.round(logoImg.naturalWidth  * scale);
      const targetH = Math.round(logoImg.naturalHeight * scale);

      // Horizontally centered within the card
      const logoX = Math.round(cardCenterX - targetW / 2);
      // Vertically centered within the bottom bar (bar: H*0.87 to H)
      const barMidY = H * 0.87 + (H * 0.13) / 2;
      const logoY   = Math.round(barMidY - targetH / 2);

      // Subtle drop-shadow so logo reads on any background
    ctx.shadowColor   = brightness > 128 ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.65)';
    ctx.shadowBlur    = Math.round(W * 0.0092);
    ctx.shadowOffsetY = Math.round(H * 0.00185);

    ctx.drawImage(logoImg, logoX, logoY, targetW, targetH);
    } else {
      // Fallback text centered within the card
      ctx.font = `700 ${Math.round(W * 0.036)}px "Noto Serif Sinhala", serif`;
      ctx.fillStyle = brightness > 128 ? '#1a1000' : '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('\u0dc3\u0dd2\u0dbb\u0dd2 \u0dc3\u0daf\u0dc4\u0db8\u0dca \u0dc0\u0dd2\u0dc4\u0dcf\u0dbb\u0dba', cardCenterX, H * 0.935);
    }

    ctx.restore();
  }

  // ================================================
  // UTILITY: Wrap text
  // ================================================
  function wrapText(ctx, text, maxWidth, font) {
    ctx.save();
    ctx.font = font;
    const words = text.split(' ');
    const lines = [];
    let current = '';

    for (const word of words) {
      const test = current ? current + ' ' + word : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    ctx.restore();
    return lines;
  }

  // ================================================
  // UTILITY: Auto-size font for Pali verse lines
  // ================================================
  function calcFontSize(lines, maxWidth, maxSize, minSize, ctx, fontFamily) {
    for (let size = maxSize; size >= minSize; size -= 1) {
      ctx.font = `600 ${size}px "${fontFamily}", serif`;
      const longest = lines.reduce((a, b) => a.length > b.length ? a : b, '');
      if (ctx.measureText(longest).width <= maxWidth) return size;
    }
    return minSize;
  }

  // ================================================
  // UTILITY: Rounded rectangle path
  // ================================================
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  // ================================================
  // DOWNLOAD
  // ================================================
  downloadBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    const verseNum = currentVerse ? currentVerse.number.replace('.', '_') : 'post';
    link.download = `dhamma_situwilla_${verseNum}.png`;
    link.href = postCanvas.toDataURL('image/png');
    link.click();
  });

})();
