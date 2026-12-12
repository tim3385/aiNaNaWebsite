(function () {
  var config = window.AIXUEBA_CONFIG || {};
  var urls = config.productUrls || {};
  var episodes = Array.isArray(config.episodes) ? config.episodes : [];

  var resolvedSource = "youtube";
  var activeSlot = null;
  var activeRestore = null;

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

  // 頁面載入時靜默探測 YouTube 連通性（1.5 秒逾時），不通則自動切為 B 站線路
  var sourceReadyPromise = (function detectVideoSource() {
    if (typeof AbortController === "undefined") {
      return Promise.resolve("youtube");
    }
    var ctrl = new AbortController();
    var timer = setTimeout(function () {
      ctrl.abort();
    }, 1500);

    return fetch("https://www.youtube.com/favicon.ico", {
      mode: "no-cors",
      cache: "no-store",
      signal: ctrl.signal,
    })
      .then(function () {
        clearTimeout(timer);
        resolvedSource = "youtube";
        return resolvedSource;
      })
      .catch(function () {
        clearTimeout(timer);
        resolvedSource = "bilibili";
        return resolvedSource;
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

  function createVideoSlot(ep) {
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
        img.loading = "lazy";
        facade.appendChild(img);
      }

      var playBadge = document.createElement("span");
      playBadge.className = "play-badge";
      playBadge.innerHTML =
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' +
        "<span>播放短片</span>";
      facade.appendChild(playBadge);

      facade.addEventListener("click", function () {
        sourceReadyPromise.then(function (source) {
          var embedUrl = buildEmbedUrl(ep, source);
          if (!embedUrl) return;

          // 單實例播放：切換前先銷毀上一個 iframe 並還原封面佔位
          unloadActiveVideo();

          var iframe = document.createElement("iframe");
          iframe.src = embedUrl;
          iframe.title = ep.title;
          iframe.allow =
            "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
          iframe.allowFullscreen = true;
          iframe.referrerPolicy = "strict-origin-when-cross-origin";
          iframe.loading = "lazy";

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
    grid.innerHTML = "";
    episodes.forEach(function (ep) {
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

      card.appendChild(createVideoSlot(ep));
      card.appendChild(head);
      grid.appendChild(card);
    });
  }

  bindProductLinks();
  renderFeatures();
})();
