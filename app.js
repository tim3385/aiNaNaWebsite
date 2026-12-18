(function () {
  var config = window.AIXUEBA_CONFIG || {};
  var urls = config.productUrls || {};
  var episodes = Array.isArray(config.episodes) ? config.episodes : [];
  var ROUTE_CACHE_KEY = "ainana_video_route_v1";

  var activeSlot = null;
  var activeRestore = null;
  var preconnectedOrigin = "";

  function bindProductLinks() {
    var nodes = document.querySelectorAll("[data-product-link]");
    nodes.forEach(function (node) {
      var key = node.getAttribute("data-product-link");
      if (key && urls[key]) {
        node.setAttribute("href", urls[key]);
      }
    });
  }

  function unloadActiveVideo() {
    if (activeSlot && typeof activeRestore === "function") {
      activeRestore();
    }
    activeSlot = null;
    activeRestore = null;
  }

  // 僅針對勝出的可用線路動態建立 preconnect，避免中國大陸環境向被阻斷網域發起無效握手
  function preconnectWinningSource(source) {
    var origins =
      source === "bilibili"
        ? ["https://player.bilibili.com", "https://s1.hdslb.com"]
        : ["https://www.youtube-nocookie.com"];
    if (preconnectedOrigin === source || !document.head) return;
    preconnectedOrigin = source;

    origins.forEach(function (href) {
      var link = document.createElement("link");
      link.rel = "preconnect";
      link.href = href;
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
    });
  }

  // 頁面載入時靜默探測 YouTube 圖片載入（1.5 秒逾時），避免 no-cors 假陽性與舊 Session 快取殘留
  var sourceReadyPromise = (function detectVideoSource() {
    return new Promise(function (resolve) {
      var settled = false;
      var img = new Image();
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        img.src = "";
        preconnectWinningSource("bilibili");
        resolve("bilibili");
      }, 1500);

      img.onload = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        preconnectWinningSource("youtube");
        resolve("youtube");
      };

      img.onerror = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        preconnectWinningSource("bilibili");
        resolve("bilibili");
      };

      img.src = "https://i.ytimg.com/vi/7OaqKKmMYHY/default.jpg?t=" + Date.now();
    });
  })();

  function buildEmbedUrl(ep, source) {
    if (source === "bilibili" && ep.bvid) {
      return (
        "https://player.bilibili.com/player.html?bvid=" +
        encodeURIComponent(ep.bvid) +
        "&high_quality=1&autoplay=1"
      );
    }
    if (ep.youtubeId) {
      return (
        "https://www.youtube-nocookie.com/embed/" +
        encodeURIComponent(ep.youtubeId) +
        "?autoplay=1&rel=0"
      );
    }
    return "";
  }

  function createVideoSlot(ep, index) {
    var slot = document.createElement("div");
    slot.className = "video-slot";

    function renderFacade() {
      slot.innerHTML = "";
      var facade = document.createElement("button");
      facade.type = "button";
      facade.className = "yt-facade";
      facade.setAttribute("aria-label", "播放情景短片：" + ep.title);

      if (ep.poster) {
        var img = document.createElement("img");
        img.src = ep.poster;
        img.alt = ep.title;
        img.width = 768;
        img.height = 1376;
        img.decoding = "async";
        // 首排 4 張立即載入確保首屏滾動零閃白，第二排延遲載入節省首屏頻寬
        if (index >= 4) {
          img.loading = "lazy";
        } else if (index === 0) {
          img.fetchPriority = "high";
        }
        facade.appendChild(img);
      }

      var playBadge = document.createElement("span");
      playBadge.className = "play-badge";
      var labelSpan = document.createElement("span");
      labelSpan.textContent = "播放短片";
      playBadge.innerHTML =
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
      playBadge.appendChild(labelSpan);
      facade.appendChild(playBadge);

      facade.addEventListener("click", function () {
        if (facade.disabled) return;
        facade.disabled = true;
        labelSpan.textContent = "載入中…";

        sourceReadyPromise.then(function (source) {
          var embedUrl = buildEmbedUrl(ep, source);
          if (!embedUrl) {
            facade.disabled = false;
            labelSpan.textContent = "播放短片";
            return;
          }

          // 單實例播放：切換前先銷毀上一個 iframe 並還原封面佔位
          unloadActiveVideo();

          var iframe = document.createElement("iframe");
          iframe.src = embedUrl;
          iframe.title = ep.title;
          iframe.allow =
            "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
          iframe.allowFullscreen = true;
          iframe.referrerPolicy = "strict-origin-when-cross-origin";

          slot.innerHTML = "";
          slot.appendChild(iframe);
          activeSlot = slot;
          activeRestore = renderFacade;
        });
      });

      slot.appendChild(facade);
    }

    renderFacade();
    return slot;
  }

  function renderFeatures() {
    var grid = document.getElementById("features-grid");
    if (!grid) return;

    unloadActiveVideo();
    var frag = document.createDocumentFragment();
    episodes.forEach(function (ep, index) {
      var card = document.createElement("article");
      card.className = "feature-card";

      var head = document.createElement("div");
      head.className = "feature-card-head";
      head.innerHTML =
        '<span class="feature-meta">' +
        ep.num +
        " · " +
        ep.category +
        "</span>" +
        '<p class="feature-pain">' +
        ep.pain +
        "</p>" +
        '<h3 class="feature-title">' +
        ep.title +
        "</h3>" +
        '<p class="feature-desc">' +
        ep.feature +
        "</p>";

      card.appendChild(createVideoSlot(ep, index));
      card.appendChild(head);
      frag.appendChild(card);
    });

    grid.innerHTML = "";
    grid.appendChild(frag);
  }

  bindProductLinks();
  renderFeatures();
})();
