(() => {
  // 1. 同步產品入口設定
  const urls = window.AIXUEBA_CONFIG?.productUrls || {};
  const applyProductUrls = (root = document) => {
    root.querySelectorAll("[data-product]").forEach((link) => {
      const url = urls[link.dataset.product];
      if (url) link.href = url;
    });
  };
  applyProductUrls();

  // 2. 行動端漢堡選單折疊互動
  const menuToggle = document.getElementById("menuToggle");
  const siteNav = document.getElementById("siteNav");
  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  // 3. 1 分鐘場景實戰：YouTube 豎屏劇場（Click-to-Load Facade）
  const episodes = window.AIXUEBA_CONFIG?.episodes || [];
  const stage = document.getElementById("episodePlayerStage");
  const tablist = document.getElementById("episodeTablist");
  const detail = document.getElementById("episodeDetail");

  if (!stage || !tablist || !detail || episodes.length === 0) return;

  // 統一解析 11 位 YouTube Video ID（支援 Shorts / Watch / youtu.be / 純 ID）
  const extractYoutubeId = (input) => {
    const raw = (input || "").trim();
    if (!raw) return null;
    if (/^[0-9A-Za-z_-]{11}$/.test(raw)) return raw;
    try {
      const u = new URL(raw);
      if (u.hostname === "youtu.be") {
        const id = u.pathname.replace(/^\//, "").split("/")[0];
        return /^[0-9A-Za-z_-]{11}$/.test(id) ? id : null;
      }
      if (u.hostname.endsWith("youtube.com") || u.hostname.endsWith("youtube-nocookie.com")) {
        const v = u.searchParams.get("v");
        if (v && /^[0-9A-Za-z_-]{11}$/.test(v)) return v;
        const match = u.pathname.match(/^\/(?:shorts|embed)\/([0-9A-Za-z_-]{11})/);
        if (match) return match[1];
      }
    } catch {
      return null;
    }
    return null;
  };

  let activeIndex = 0;

  const renderFacade = (ep) => {
    stage.innerHTML = "";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "yt-facade";
    btn.setAttribute("aria-label", `播放場景短片：${ep.title}`);

    btn.innerHTML = `
      <img src="${ep.poster}" alt="${ep.title}" loading="lazy">
      <div class="yt-facade-scrim"></div>
      <span class="yt-duration">${ep.duration || "0:48"}</span>
      <span class="yt-play-btn" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>
      </span>
      <div class="yt-facade-caption">
        <small>${ep.tag}</small>
        <b>${ep.title}</b>
      </div>
    `;

    btn.addEventListener("click", () => {
      const videoId = extractYoutubeId(ep.youtubeUrl);
      if (!videoId) {
        // 誠實回饋：尚未設定 YouTube 連結時不假裝能播
        btn.classList.add("is-pending");
        const cap = btn.querySelector(".yt-facade-caption small");
        if (cap) cap.textContent = "YouTube 影片即將上線 · 請在 config.js 填入 youtubeUrl";
        return;
      }
      const iframe = document.createElement("iframe");
      iframe.className = "yt-iframe";
      iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`;
      iframe.title = ep.title;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      stage.innerHTML = "";
      stage.appendChild(iframe);
    });

    stage.appendChild(btn);
  };

  const renderDetail = (ep, tabId) => {
    detail.setAttribute("aria-labelledby", tabId);
    const chips = (ep.highlights || []).map((item) => `<li>${item}</li>`).join("");
    detail.innerHTML = `
      <span class="episode-badge">${ep.tag}</span>
      <h3>${ep.title}</h3>
      <div class="episode-story">
        <p><strong>真實卡點：</strong>${ep.pain}</p>
        <p><strong>1 分鐘解法：</strong>${ep.solution}</p>
      </div>
      <ul class="episode-chips">${chips}</ul>
      <div class="episode-actions">
        <a class="button" data-product="student" href="/login">${ep.ctaLabel || "立即體驗"} →</a>
      </div>
    `;
    applyProductUrls(detail);
  };

  const selectEpisode = (index, moveFocus = false) => {
    activeIndex = index;
    const tabs = [...tablist.querySelectorAll('[role="tab"]')];
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) tab.focus();
    });
    const ep = episodes[index];
    renderFacade(ep);
    renderDetail(ep, tabs[index].id);
  };

  // 构建 Tablist
  episodes.forEach((ep, index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.role = "tab";
    tab.id = `ep-tab-${ep.id}`;
    tab.className = "episode-tab";
    tab.setAttribute("aria-selected", index === 0 ? "true" : "false");
    tab.tabIndex = index === 0 ? 0 : -1;
    tab.innerHTML = `<small>${ep.tag}</small><span>${ep.title}</span>`;

    tab.addEventListener("click", () => selectEpisode(index));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        selectEpisode((activeIndex + 1) % episodes.length, true);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        selectEpisode((activeIndex - 1 + episodes.length) % episodes.length, true);
      }
    });

    tablist.appendChild(tab);
  });

  selectEpisode(0);
})();
