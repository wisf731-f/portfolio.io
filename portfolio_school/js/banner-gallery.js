/* Banner case details — actual visual assets plus hypothetical creative briefs.
 * For future Photoshop screenshots: set processScreenshot to an image path, e.g.
 * 'assets/process/mellow-photoshop.webp'. The process section stays hidden otherwise.
 * Never present AI-generated work as a fully hand-built design.
 */
(() => {
  const el = (id) => document.getElementById(id);
  const dialog = el("banner-dialog");
  if (!dialog) return;
  const records = {
    mellow: {
      title: "MELLOW DONUTS",
      meta: "新商品広告 / Instagram想定 / 1080 × 1080px",
      image: "mellow",
      objective:
        "新作ドーナツの存在を知ってもらい、商品への興味を持ってもらうこと。",
      intent:
        "新商品を主役に、いちごを連想させる色と余白で、ひと目で味わいが伝わる構成を目指しました。",
      scope:
        "Photoshopでの素材作成・加工・色調調整、Illustratorでの文字組み・図形・曲線の制作",
      target: "カフェやスイーツに関心がある20〜30代を想定。",
      message:
        "新商品であること、いちごミルクの味わい、商品を食べてみたいと思える印象。",
      conditions:
        "Instagramの正方形広告。ブランド名、商品名、新商品表示、短いコピー、行動喚起を必須項目として設定。",
      processScreenshot: null,
      processCaption: "Photoshop・Illustratorを使用した制作時の作業画面。",
    },
    echoes: {
      title: "ECHOES 2026",
      meta: "ライブイベント告知 / Web広告想定 / 1200 × 628px",
      image: "echoes",
      objective:
        "音楽イベントを初めて知る人に、開催概要と雰囲気を短時間で伝えること。",
      intent:
        "ライブの高揚感を背景に残しながら、イベント名・日付・会場の順に情報を追えるレイアウトにしています。",
      scope:
        "Photoshopでの素材作成・加工・色調調整、Illustratorでの文字組み・図形・曲線の制作",
      target: "インディーロックやライブハウスに関心のある音楽好き。",
      message: "ライブの臨場感、イベント名、開催日・会場、詳細案内。",
      conditions:
        "横長Web広告。イベントの世界観と、必要情報の視認性を両立する想定。",
      processScreenshot: null,
      processCaption: "Photoshop・Illustratorを使用した制作時の作業画面。",
    },
    "web-start": {
      title: "WEB START LAB",
      meta: "体験講座の募集 / Web広告想定 / 1200 × 628px",
      image: "web-start",
      objective:
        "未経験者に講座の内容や参加条件を伝え、申込みを検討しやすくすること。",
      intent:
        "初心者が参加を検討しやすいように、講座の対象・開催情報・申込み案内の優先順位を整理しました。",
      scope:
        "Photoshopでの素材作成・加工・色調調整、Illustratorでの文字組み・図形・曲線の制作",
      target: "Web制作を始めてみたい未経験者・初学者。",
      message: "初心者向け、無料、オンライン開催、所要時間と開催日。",
      conditions:
        "横長Web広告。2時間のオンライン講座として、申込み前に必要な情報を整理する想定。",
      processScreenshot: null,
      processCaption: "Photoshop・Illustratorを使用した制作時の作業画面。",
    },
    "aster-coupon": {
      title: "ASTER ROASTERY",
      meta: "来店促進クーポン / ストーリーズ想定 / 1080 × 1920px",
      image: "aster-coupon",
      objective:
        "お店に興味のある人に、実店舗を訪れるきっかけとしてクーポンを提案すること。",
      intent:
        "ブランドの落ち着いた印象を保ちながら、割引内容と利用条件を分けて読み取れるようにしました。",
      scope:
        "Photoshopでの素材作成・加工・色調調整、Illustratorでの文字組み・図形・曲線の制作",
      target: "コーヒーや自家焙煎店に関心があり、来店を検討する人。",
      message: "店内ドリンク100円OFF、期限、提示方法、利用条件。",
      conditions:
        "縦長ストーリーズ広告。100円OFFの告知、利用期間と条件の見せ方を考える想定。",
      processScreenshot: null,
      processCaption: "画像制作とレイアウト編集の作業画面。",
    },
  };

  const close = el("banner-close");
  const image = el("banner-dialog-image");
  const imageNote = el("banner-dialog-image-note");
  const fullDialog = el("banner-full-dialog");
  const fullImage = el("banner-full-image");
  const fullTitle = el("banner-full-title");
  const fullClose = el("banner-full-close");
  const title = el("banner-dialog-title");
  const download = el("banner-dialog-download");
  const details = el("banner-dialog-brief");
  const process = el("banner-dialog-process");
  const processImage = el("banner-dialog-process-image");
  const processLink = el("banner-dialog-process-link");
  const updates = {
    "banner-dialog-description": "meta",
    "banner-dialog-objective": "objective",
    "banner-dialog-intent": "intent",
    "banner-dialog-scope": "scope",
    "banner-dialog-target": "target",
    "banner-dialog-message": "message",
    "banner-dialog-conditions": "conditions",
    "banner-dialog-process-caption": "processCaption",
  };
  let priorFocus = null;

  function openBanner(key) {
    const item = records[key];
    if (!item) return;
    priorFocus = document.activeElement;
    title.textContent = item.title;
    for (const [id, prop] of Object.entries(updates)) {
      const target = el(id);
      if (target) target.textContent = item[prop];
    }
    image.src = `assets/banners/${item.image}_s.webp`;
    image.alt = `${item.title} の編集作業画面のスクリーンショット`;
    if (imageNote) imageNote.textContent = "編集作業画面のスクリーンショット";
    download.href = `assets/banners/${item.image}.png`;
    download.download = `${item.image}.png`;
    details.open = false;
    process.open = false;
    // Screenshots are not published yet; never display broken placeholder links.
    if (item.processScreenshot) {
      processImage.src = item.processScreenshot;
      processImage.alt = `${item.title} のPhotoshop制作画面`;
      processLink.href = item.processScreenshot;
      process.hidden = false;
    } else {
      process.hidden = true;
      processImage.removeAttribute("src");
      processLink.removeAttribute("href");
    }
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    document.body.classList.add("has-banner-dialog");
    dialog.scrollTop = 0;
  }
  // Card image and new button open the finished PNG without navigating away.
  let fullPriorFocus = null;
  function openFullBanner(key) {
    const item = records[key];
    if (!item || !fullDialog) return;
    fullPriorFocus = document.activeElement;
    fullImage.src = `assets/banners/${item.image}.png`;
    fullImage.alt = `${item.title} の完成画像`;
    fullTitle.textContent = `${item.title} / 完成画像`;
    if (typeof fullDialog.showModal === "function") fullDialog.showModal();
    else fullDialog.setAttribute("open", "");
    fullClose?.focus();
  }
  document.querySelectorAll("[data-banner-full]").forEach((button) => {
    button.addEventListener("click", () => openFullBanner(button.dataset.bannerFull));
  });
  fullClose?.addEventListener("click", () => {
    if (typeof fullDialog.close === "function") fullDialog.close();
    else fullDialog.removeAttribute("open");
  });
  fullDialog?.addEventListener("click", (event) => {
    if (event.target === fullDialog) {
      if (typeof fullDialog.close === "function") fullDialog.close();
      else fullDialog.removeAttribute("open");
    }
  });
  fullDialog?.addEventListener("close", () => fullPriorFocus?.focus?.());

  document.querySelectorAll("[data-banner]").forEach((button) => {
    button.addEventListener("click", () => openBanner(button.dataset.banner));
  });
  function closeDialog() {
    if (dialog.open && typeof dialog.close === "function") dialog.close();
    else {
      dialog.removeAttribute("open");
      document.body.classList.remove("has-banner-dialog");
      priorFocus?.focus?.();
    }
  }
  close.addEventListener("click", closeDialog);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog();
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("has-banner-dialog");
    priorFocus?.focus?.();
  });
})();
