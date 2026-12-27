/**
 * V29.0 「丹青拓印 · 宋锦装裱博物馆藏画签」
 * - Composites live WebGL renderer canvas onto an offline 1600x960 museum scroll card
 * - Dual mounting themes: 「宣纸金镶玉」 (Xuan Paper) & 「玄金紫檀装」 (Imperial Dark Gold)
 * - Includes hall title, classical poem quote, curator rank, custom wish, and vermilion seal
 */
function wrapTextLines(ctx, text, maxWidth) {
  const chars = Array.from(text || '');
  const lines = [];
  let cur = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === '\n') {
      lines.push(cur);
      cur = '';
      continue;
    }
    const test = cur + ch;
    if (ctx.measureText(test).width > maxWidth && cur.length > 0) {
      lines.push(cur);
      cur = ch;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawVermilionSeal(g, x, y, size, line1, line2) {
  g.save();
  g.translate(x, y);
  g.fillStyle = '#a8261a';
  g.strokeStyle = '#d84534';
  g.lineWidth = 2.5;
  g.fillRect(0, 0, size, size);
  g.strokeRect(4, 4, size - 8, size - 8);
  g.fillStyle = '#fcf0d8';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `700 ${Math.round(size * 0.30)}px "Songti SC","Noto Serif SC","STSong","SimSun",serif`;
  g.fillText(line1, size / 2, size * 0.32);
  g.fillText(line2, size / 2, size * 0.69);
  g.restore();
}

export function createPostcardUI(app, renderer) {
  const modal = document.getElementById('postcard-modal');
  const openBtn = document.getElementById('btn-postcard');
  const closeBtn = document.getElementById('btn-close-postcard');
  const previewCanvas = document.getElementById('postcard-canvas');
  const wishInput = document.getElementById('postcard-wish-input');
  const themeBtns = Array.from(document.querySelectorAll('#postcard-theme-group .pill-btn'));
  const downloadBtn = document.getElementById('btn-download-postcard');
  const statusEl = document.getElementById('postcard-status');

  let activeTheme = 'xuan'; // 'xuan' | 'obsidian'

  function renderCard() {
    if (!previewCanvas || !renderer) return;
    const W = 1600, H = 960;
    previewCanvas.width = W;
    previewCanvas.height = H;
    const g = previewCanvas.getContext('2d');
    const isXuan = activeTheme === 'xuan';

    // 1. Mount Background (Song-Silk Xuan Paper vs Obsidian Zitan Gold)
    if (isXuan) {
      const bg = g.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#f6eedc');
      bg.addColorStop(0.5, '#ede1c4');
      bg.addColorStop(1, '#e6d5b2');
      g.fillStyle = bg;
    } else {
      const bg = g.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#12151e');
      bg.addColorStop(0.5, '#191416');
      bg.addColorStop(1, '#0e1017');
      g.fillStyle = bg;
    }
    g.fillRect(0, 0, W, H);

    // Subtle paper fibers / silk grain lines
    g.strokeStyle = isXuan ? 'rgba(130, 96, 48, 0.055)' : 'rgba(238, 198, 122, 0.045)';
    g.lineWidth = 1;
    for (let y = 18; y < H; y += 22) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }

    // Double outer gold border frame + classical corner frets
    const goldStroke = isXuan ? '#a87d36' : '#e4bc6c';
    const inkMain = isXuan ? '#251a10' : '#fceec4';
    const inkSub = isXuan ? '#5e4426' : '#c9b489';
    const inkRed = isXuan ? '#a62619' : '#e25942';

    g.strokeStyle = goldStroke;
    g.lineWidth = 4;
    g.strokeRect(24, 24, W - 48, H - 48);
    g.lineWidth = 1.5;
    g.strokeRect(36, 36, W - 72, H - 72);

    const drawCorner = (cx, cy, sx, sy) => {
      g.strokeStyle = goldStroke;
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(cx, cy + sy * 28);
      g.lineTo(cx, cy);
      g.lineTo(cx + sx * 28, cy);
      g.stroke();
      g.strokeRect(cx + (sx > 0 ? 6 : -18), cy + (sy > 0 ? 6 : -18), 12, 12);
    };
    drawCorner(46, 46, 1, 1);
    drawCorner(W - 46, 46, -1, 1);
    drawCorner(46, H - 46, 1, -1);
    drawCorner(W - 46, H - 46, -1, -1);

    // 2. Capture & Draw Live 3D WebGL Artwork Heart (画心 1100 x 808)
    try { app.renderFrame(); } catch (e) { /* keep current frame */ }
    const ax = 68, ay = 76, aw = 1100, ah = 808;
    // Silk brocade mat around artwork
    g.fillStyle = isXuan ? '#d8c398' : '#241e18';
    g.fillRect(ax - 10, ay - 10, aw + 20, ah + 20);
    g.strokeStyle = goldStroke;
    g.lineWidth = 2.2;
    g.strokeRect(ax - 10, ay - 10, aw + 20, ah + 20);

    try {
      const src = renderer.domElement;
      const srcAspect = src.width / Math.max(1, src.height);
      const dstAspect = aw / ah;
      let sx = 0, sy = 0, sw = src.width, sh = src.height;
      if (srcAspect > dstAspect) {
        sw = src.height * dstAspect;
        sx = (src.width - sw) * 0.5;
      } else {
        sh = src.width / dstAspect;
        sy = (src.height - sh) * 0.5;
      }
      g.drawImage(src, sx, sy, sw, sh, ax, ay, aw, ah);
    } catch (e) {
      g.fillStyle = '#1b2230';
      g.fillRect(ax, ay, aw, ah);
    }
    g.strokeStyle = goldStroke;
    g.lineWidth = 1.6;
    g.strokeRect(ax, ay, aw, ah);

    // Delicate inner plaque watermark bottom-left of artwork
    const hall = app.getCurrentHall();
    const styleLabel = app.getStyleMode() === 'gongbi' ? '工笔三渲二' : '纯3D博物馆雕塑';
    g.fillStyle = 'rgba(10, 12, 18, 0.56)';
    g.fillRect(ax + 18, ay + ah - 46, 260, 30);
    g.fillStyle = '#f8e5b8';
    g.font = '500 15px "Songti SC","Noto Serif SC",serif';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(`华夏数字博物馆 · ${styleLabel}`, ax + 30, ay + ah - 31);

    // 3. Right Colophon / Inscription Column (题跋栏)
    const rx = 1212, rw = 320;
    g.fillStyle = inkRed;
    g.font = '700 16px "Songti SC","Noto Serif SC",serif';
    g.textAlign = 'left';
    g.fillText('华夏历史三维数字博物馆 · 藏画签', rx, 102);

    g.fillStyle = goldStroke;
    g.fillRect(rx, 122, rw, 1.5);

    g.fillStyle = inkSub;
    g.font = '600 18px "Songti SC","Noto Serif SC",serif';
    g.fillText(`${hall.num || '卷'}  ·  ${hall.era || ''}`, rx, 160);

    g.fillStyle = inkMain;
    g.font = '700 38px "Songti SC","Noto Serif SC","STSong",serif';
    const titleLines = wrapTextLines(g, hall.shortName || hall.title, rw);
    let ty = 218;
    titleLines.slice(0, 2).forEach((ln) => {
      g.fillText(ln, rx, ty);
      ty += 50;
    });

    // Classical Poem Quote
    const quoteObj = hall.history && hall.history.quote ? hall.history.quote : { text: '江山留胜迹，我辈复登临。', source: '唐·孟浩然' };
    g.fillStyle = isXuan ? 'rgba(168, 125, 54, 0.12)' : 'rgba(228, 188, 108, 0.08)';
    g.fillRect(rx, ty + 14, rw, 198);
    g.fillStyle = inkRed;
    g.fillRect(rx, ty + 14, 3.5, 198);

    g.fillStyle = inkMain;
    g.font = '500 22px "Songti SC","Noto Serif SC","STSong",serif';
    const qLines = wrapTextLines(g, quoteObj.text, rw - 36);
    let qy = ty + 52;
    qLines.slice(0, 4).forEach((ln) => {
      g.fillText(ln, rx + 20, qy);
      qy += 34;
    });
    g.fillStyle = inkSub;
    g.font = '500 15px "Songti SC","Noto Serif SC",serif';
    g.textAlign = 'right';
    g.fillText(`—— ${quoteObj.source}`, rx + rw - 16, ty + 190);

    // Custom Wish Inscription
    g.textAlign = 'left';
    const wish = (wishInput && wishInput.value.trim()) || '海晏河清 · 岁岁安澜';
    g.fillStyle = inkSub;
    g.font = '600 14px "Songti SC","Noto Serif SC",serif';
    g.fillText('观展题识', rx, 560);
    g.fillStyle = inkMain;
    g.font = '700 24px "Songti SC","Noto Serif SC",serif';
    const wLines = wrapTextLines(g, wish, rw);
    wLines.slice(0, 2).forEach((ln, idx) => g.fillText(ln, rx, 598 + idx * 34));

    // Curator Rank & Progress Stamp Box
    const prog = app.gameplay && app.gameplay.getProgressSummary ? app.gameplay.getProgressSummary() : { rankTitle: '游方学子', solved: 0, total: 20 };
    g.strokeStyle = isXuan ? 'rgba(168, 125, 54, 0.45)' : 'rgba(228, 188, 108, 0.35)';
    g.lineWidth = 1.2;
    g.strokeRect(rx, 670, rw, 84);
    g.fillStyle = inkSub;
    g.font = '500 14px "Songti SC","Noto Serif SC",serif';
    g.fillText('守藏官阶', rx + 16, 698);
    g.fillStyle = inkMain;
    g.font = '700 20px "Songti SC","Noto Serif SC",serif';
    g.fillText(`${prog.rankTitle} · 遗珍 ${prog.solved}/${prog.total}`, rx + 16, 730);

    // Vermilion Seals & Date Line
    const today = new Date();
    const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日 · 丙午岁`;
    g.fillStyle = inkSub;
    g.font = '500 14px "Songti SC","Noto Serif SC",serif';
    g.fillText(dateStr, rx, 858);

    drawVermilionSeal(g, rx + rw - 88, 784, 86, '华夏', '珍藏');
    drawVermilionSeal(g, rx + rw - 160, 804, 60, hall.seal || '华', '印');
  }

  function open(show) {
    if (!modal) return;
    const willOpen = typeof show === 'boolean' ? show : modal.classList.contains('hidden');
    if (willOpen && typeof app.closeFloatingPanels === 'function') {
      app.closeFloatingPanels('postcard');
    }
    modal.classList.toggle('hidden', !willOpen);
    if (willOpen) {
      renderCard();
      if (statusEl) statusEl.textContent = '已拓印当前三维实景 · 可切换装裱主题或保存高清 PNG';
    }
  }

  if (openBtn) openBtn.addEventListener('click', () => open(true));
  if (closeBtn) closeBtn.addEventListener('click', () => open(false));
  if (wishInput) wishInput.addEventListener('input', () => { if (!modal.classList.contains('hidden')) renderCard(); });
  themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTheme = btn.dataset.theme === 'obsidian' ? 'obsidian' : 'xuan';
      themeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderCard();
    });
  });
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      if (!previewCanvas) return;
      renderCard();
      const hall = app.getCurrentHall();
      const a = document.createElement('a');
      a.href = previewCanvas.toDataURL('image/png');
      a.download = `华夏数字博物馆_${(hall.shortName || '典藏').replace(/\s+/g, '_')}_丹青藏画签.png`;
      a.click();
      if (statusEl) statusEl.textContent = '已导出高清丹青藏画签 PNG！';
    });
  }

  return {
    open,
    close: () => open(false),
    renderCard,
    setTheme(t) {
      activeTheme = t === 'obsidian' ? 'obsidian' : 'xuan';
      themeBtns.forEach((b) => b.classList.toggle('active', b.dataset.theme === activeTheme));
      renderCard();
    },
    isOpen: () => modal ? !modal.classList.contains('hidden') : false
  };
}
