(function () {
  var config = window.AIXUEBA_CONFIG || {};
  var urls = config.productUrls || {};
  var playlistId = config.playlistId || "";
  var episodes = Array.isArray(config.episodes) ? config.episodes : [];

  function bindProductLinks() {
    var nodes = document.querySelectorAll("[data-product-link]");
    nodes.forEach(function (node) {
      var key = node.getAttribute("data-product-link");
      if (key && urls[key]) {
        node.setAttribute("href", urls[key]);
      }
    });
  }

  function extractYoutubeId(input) {
    if (!input) return "";
    var trimmed = String(input).trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    var match = trimmed.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : "";
  }

  function buildEmbedUrl(ep) {
    var vid = extractYoutubeId(ep.youtubeUrl);
    if (vid) {
      return (
        "https://www.youtube-nocookie.com/embed/" +
        encodeURIComponent(vid) +
        "?autoplay=1&rel=0"
      );
    }
    if (playlistId) {
      var idx = typeof ep.playlistIndex === "number" ? ep.playlistIndex : 0;
      return (
        "https://www.youtube-nocookie.com/embed/videoseries?list=" +
        encodeURIComponent(playlistId) +
        "&index=" +
        encodeURIComponent(String(idx)) +
        "&autoplay=1&rel=0"
      );
    }
    return "";
  }

  function createVideoSlot(ep) {
    var slot = document.createElement("div");
    slot.className = "video-slot";

    var facade = document.createElement("button");
    facade.type = "button";
    facade.className = "yt-facade" + (ep.poster ? "" : " yt-facade--graphic");
    facade.setAttribute("aria-label", "播放情景短片：" + ep.title);

    if (ep.poster) {
      var img = document.createElement("img");
      img.src = ep.poster;
      img.alt = ep.title;
      img.loading = "lazy";
      facade.appendChild(img);
    } else {
      var graphic = document.createElement("div");
      graphic.className = "facade-graphic";
      graphic.innerHTML =
        '<span class="facade-num">' +
        ep.num +
        "</span>" +
        '<span class="facade-cat">' +
        ep.category +
        "</span>";
      facade.appendChild(graphic);
    }

    var playBadge = document.createElement("span");
    playBadge.className = "play-badge";
    playBadge.innerHTML =
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' +
      "<span>播放短片</span>";
    facade.appendChild(playBadge);

    facade.addEventListener("click", function () {
      var embedUrl = buildEmbedUrl(ep);
      if (!embedUrl) return;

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
    });

    slot.appendChild(facade);
    return slot;
  }

  function renderFeatures() {
    var grid = document.getElementById("features-grid");
    if (!grid) return;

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
