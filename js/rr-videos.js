// New Riverstone videos from the Ready Reel desk. As soon as an approved video is live on YouTube,
// it shows here by itself: on the Videos page (top of Shorts / Full-length) and in a strip on the blog.
(function () {
  var FEED = "https://readyreel.app/api/feed/riverstone";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var play = '<span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>';
  function onPage(id) { return !!document.querySelector('[data-yt="' + id + '"]') || document.documentElement.innerHTML.indexOf("/embed/" + id) > -1; }
  function card(v) {
    if (v.short) return '<li class="vcard" id="short-' + esc(v.yt) + '"><button class="vmedia short" data-yt="' + esc(v.yt) + '" aria-label="Play: ' + esc(v.title) + '"><img src="https://i.ytimg.com/vi/' + esc(v.yt) + '/oar2.jpg" alt="" loading="lazy" width="480" height="360">' + play + '</button><p>' + esc(v.title) + '</p></li>';
    return '<article class="vcard" id="video-' + esc(v.yt) + '"><button class="vmedia" data-yt="' + esc(v.yt) + '" aria-label="Play: ' + esc(v.title) + '"><img src="https://i.ytimg.com/vi/' + esc(v.yt) + '/hqdefault.jpg" alt="" loading="lazy" width="480" height="360">' + play + '</button><div class="vtxt"><h3>' + esc(v.title) + '</h3><p>' + esc(v.desc) + '</p></div></article>';
  }
  function schema(list) {
    if (!list.length) return;
    var s = document.createElement("script"); s.type = "application/ld+json";
    s.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": list.map(function (v) {
      return { "@type": "VideoObject", name: v.title, description: v.desc || v.title, thumbnailUrl: "https://i.ytimg.com/vi/" + v.yt + "/hqdefault.jpg", uploadDate: v.date, embedUrl: "https://www.youtube.com/embed/" + v.yt, contentUrl: "https://www.youtube.com/" + (v.short ? "shorts/" : "watch?v=") + v.yt, publisher: { "@type": "Organization", name: "Riverstone Homes" } };
    }) });
    document.head.appendChild(s);
  }
  function videosPage(vids) {
    var fresh = vids.filter(function (v) { return !onPage(v.yt); });
    var shorts = fresh.filter(function (v) { return v.short; }), longs = fresh.filter(function (v) { return !v.short; });
    if (shorts.length) {
      var host = document.getElementById("shorts-tours");
      if (host) host.insertAdjacentHTML("beforebegin", '<div class="sgroup" id="shorts-new"><h3>Newest from Riverstone</h3><ul class="shorts">' + shorts.map(card).join("") + "</ul></div>");
    }
    if (longs.length) { var g = document.querySelector("#walkthroughs .vgrid"); if (g) g.insertAdjacentHTML("afterbegin", longs.map(card).join("")); }
    schema(fresh);
  }
  function blogStrip(vids) {
    var box = document.getElementById("blog-vids"); if (!box || !vids.length) return;
    box.querySelector(".bv-row").innerHTML = vids.slice(0, 6).map(function (v) {
      return '<button class="bv" data-yt="' + esc(v.yt) + '" aria-label="Play: ' + esc(v.title) + '"><img src="https://i.ytimg.com/vi/' + esc(v.yt) + '/' + (v.short ? "oar2" : "hqdefault") + '.jpg" alt="" loading="lazy">' + play + '<span class="bvt">' + esc(v.title) + "</span></button>";
    }).join("");
    box.hidden = false;
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button.bv"); if (!b) return;
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + b.getAttribute("data-yt") + "?autoplay=1&rel=0";
      f.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"; f.allowFullscreen = true; f.title = b.getAttribute("aria-label");
      f.className = "bvf"; b.replaceWith(f);
    });
  }
  fetch(FEED, { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : { videos: [] }; }).then(function (d) {
    var vids = (d && d.videos) || [];
    if (document.getElementById("shorts")) videosPage(vids);
    blogStrip(vids);
  }).catch(function () {});
})();
