// Rendu du profil — utilisé par la page publique ET par l'aperçu de l'éditeur.
(function () {
  const L = {
    fr: {
      nav: ["Accueil", "Parcourir", "Rechercher", "Inviter", "Mail", "Blog", "Favoris", "Forum", "Groupes", "Événements", "Vidéos", "Musique"],
      lastLogin: "Dernière connexion :", online: "En ligne !", mood: "Humeur :", viewMy: "Afficher :", blogLink: "Blog", musicLink: "Musique", commentsLink: "Commentaires",
      contacting: "Contacter", sendMsg: "Envoyer un message", forward: "Transférer à un ami", addFriend: "Ajouter aux amis", addFav: "Ajouter aux favoris",
      im: "Messagerie instantanée", block: "Bloquer", group: "Ajouter au groupe", rank: "Classer",
      url: "URL du profil :", interests: "Centres d'intérêt de", details: "Détails de",
      i: { general: "Général", music: "Musique", movies: "Films", television: "Télévision", books: "Livres", heroes: "Héros" },
      d: { status: "Statut :", here_for: "Ici pour :", hometown: "Ville natale :", zodiac: "Signe astrologique :", smoke_drink: "Fumer / boire :", children: "Enfants :", education: "Études :", occupation: "Profession :" },
      extended: "fait partie de ton réseau étendu", latestBlog: "Derniers articles de blog de", subscribe: "S'abonner", viewMore: "voir plus", allBlog: "Voir tous les articles",
      blurbs: "Les présentations de", about: "À propos de moi :", meet: "Qui j'aimerais rencontrer :",
      friendSpace: "Espace amis de", has: "a", friends: "amis.", allFriends: "Voir tous les amis",
      comments: "Commentaires des amis de", showing: (n, m) => `Affichage de ${n} sur ${m} commentaires`, addComment: "Ajouter un commentaire",
      noComments: "Aucun commentaire pour l'instant. Sois le premier !",
      fName: "Ton pseudo", fLink: "Ton site / profil (facultatif)", fAvatar: "Lien de ta photo (facultatif, https://…)", fBody: "Ton commentaire",
      fHint: "Tu peux utiliser un peu de HTML : <b> <i> <u> <br> <img> <font> <center> <marquee>",
      post: "Poster le commentaire", sending: "Envoi…", posted: "Commentaire posté, merci !", backProfile: "« Retour au profil",
      views: "Ce profil a été vu", times: "fois", noTrack: "Aucun morceau", del: "supprimer",
      toastFriend: "Demande d'ami envoyée ! (pour de faux 😄)", toastFav: "Ajouté aux favoris ★", toastCopied: "Lien du profil copié !", toastNope: "Fonction de 2006, purement décorative 😉",
    },
    en: {
      nav: ["Home", "Browse", "Search", "Invite", "Mail", "Blog", "Favorites", "Forum", "Groups", "Events", "Videos", "Music"],
      lastLogin: "Last Login:", online: "Online Now!", mood: "Mood:", viewMy: "View My:", blogLink: "Blog", musicLink: "Music", commentsLink: "Comments",
      contacting: "Contacting", sendMsg: "Send Message", forward: "Forward to Friend", addFriend: "Add to Friends", addFav: "Add to Favorites",
      im: "Instant Message", block: "Block User", group: "Add to Group", rank: "Rank User",
      url: "Profile URL:", interests: "Interests of", details: "Details of",
      i: { general: "General", music: "Music", movies: "Movies", television: "Television", books: "Books", heroes: "Heroes" },
      d: { status: "Status:", here_for: "Here for:", hometown: "Hometown:", zodiac: "Zodiac Sign:", smoke_drink: "Smoke / Drink:", children: "Children:", education: "Education:", occupation: "Occupation:" },
      extended: "is in your extended network", latestBlog: "Latest Blog Entries of", subscribe: "Subscribe", viewMore: "view more", allBlog: "View All Blog Entries",
      blurbs: "Blurbs of", about: "About me:", meet: "Who I'd like to meet:",
      friendSpace: "Friend Space of", has: "has", friends: "friends.", allFriends: "View All Friends",
      comments: "Friends Comments of", showing: (n, m) => `Displaying ${n} of ${m} comments`, addComment: "Add Comment",
      noComments: "No comments yet. Be the first!",
      fName: "Your name", fLink: "Your site / profile (optional)", fAvatar: "Your picture link (optional, https://…)", fBody: "Your comment",
      fHint: "A little HTML is allowed: <b> <i> <u> <br> <img> <font> <center> <marquee>",
      post: "Post Comment", sending: "Sending…", posted: "Comment posted, thanks!", backProfile: "« Back to profile",
      views: "This profile has been viewed", times: "times", noTrack: "No track", del: "delete",
      toastFriend: "Friend request sent! (just kidding 😄)", toastFav: "Added to favorites ★", toastCopied: "Profile link copied!", toastNope: "A 2006 feature, purely for show 😉",
    },
  };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Isole un bout de HTML écrit à la main : une balise oubliée (<div>, <table>, <center>…)
  // est refermée DANS sa case au lieu d'avaler tout le reste de la page.
  function contain(html) {
    const box = document.createElement("div");
    box.innerHTML = String(html || "");
    return box.innerHTML;
  }
  const safeUrl = (u) => (/^(https?:|mailto:)/i.test(String(u || "").trim()) ? String(u).trim() : "");

  // ---- nettoyage du HTML des commentaires (visiteurs) : liste blanche ----
  const ALLOWED = { B: [], I: [], U: [], S: [], STRONG: [], EM: [], BR: [], CENTER: [], SMALL: [], BIG: [],
    IMG: ["src", "alt", "width", "height"], FONT: ["color", "size", "face"], MARQUEE: ["scrollamount", "direction", "behavior"] };
  function sanitize(html) {
    const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
    const out = document.createElement("div");
    (function walk(src, dst) {
      for (const n of src.childNodes) {
        if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.textContent)); continue; }
        if (n.nodeType !== 1) continue;
        const allowed = ALLOWED[n.tagName];
        if (!allowed) { walk(n, dst); continue; }
        const el = document.createElement(n.tagName.toLowerCase());
        for (const a of allowed) {
          let v = n.getAttribute(a);
          if (v == null) continue;
          if (a === "src") { if (!/^https?:\/\//i.test(v.trim())) continue; }
          else if (a === "color") { if (!/^#?[0-9a-z]{1,20}$/i.test(v.trim())) continue; }
          else if (!/^[\w\s.,-]{0,40}$/.test(v)) continue;
          el.setAttribute(a, v);
        }
        if (el.tagName === "IMG" && !el.getAttribute("src")) continue;
        if (el.tagName === "IMG") { el.setAttribute("loading", "lazy"); el.setAttribute("referrerpolicy", "no-referrer"); }
        dst.appendChild(el);
        walk(n, el);
      }
    })(doc.body.firstChild, out);
    return out.innerHTML;
  }

  function hexToRgba(hex, alpha) {
    const m = String(hex || "").replace("#", "").match(/^([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return hex;
    let h = m[1]; if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
  }

  function themeCss(t) {
    const cssUrl = (u) => (u ? `url("${String(u).replace(/["\\\n]/g, "")}")` : "none");
    const alpha = Math.max(0, Math.min(100, Number(t.box_opacity ?? 100))) / 100;
    const cursor = t.cursor ? `${cssUrl(t.cursor)}, auto` : "auto";
    const cursorLink = t.cursor ? `${cssUrl(t.cursor)}, pointer` : "pointer";
    const v = {
      "page-bg": t.page_bg, "bg-image": cssUrl(t.bg_image), "bg-repeat": t.bg_repeat, "bg-attach": t.bg_attach, "bg-position": t.bg_position,
      "container-bg": t.container_bg, "container-bg-a": hexToRgba(t.container_bg, alpha), text: t.text, link: t.link, "link-hover": t.link_hover,
      "name-color": t.name_color, "heading-text": t.heading_text, "heading-bg": t.heading_bg, "heading-text-strong": t.accent || t.heading_text,
      "box-border": t.box_border, "contact-bg": t.contact_bg, "contact-text": t.contact_text,
      "table-label-bg": t.table_label_bg, "table-value-bg": t.table_value_bg, "label-text": t.label_text,
      "topbar-bg": t.topbar_bg, "topbar-text": t.topbar_text, font: t.font, "font-size": `${Number(t.font_size) || 11}px`,
      cursor, "cursor-link": cursorLink, radius: `${Number(t.box_radius) || 0}px`,
    };
    return ":root{" + Object.entries(v).map(([k, val]) => `--t-${k}:${String(val ?? "").replace(/[;{}<]/g, "")};`).join("") + "}";
  }

  const SILHOUETTE = `<svg class="silhouette" viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#d8d8d8"/><circle cx="45" cy="34" r="16" fill="#a9a9a9"/><path d="M14 90c3-20 16-30 31-30s28 10 31 30z" fill="#a9a9a9"/></svg>`;
  const ONLINE_ICON = `<svg viewBox="0 0 14 14"><circle cx="7" cy="4" r="3" fill="#ffcc00" stroke="#996600"/><path d="M2 14c0-4 2-6 5-6s5 2 5 6z" fill="#33cc33" stroke="#1a661a"/></svg>`;

  const img = (src, alt, cls) => (safeUrl(src) ? `<img class="${cls || ""}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy">` : SILHOUETTE);

  function fmtDate(d, lang, withTime) {
    const date = d ? new Date(d) : new Date();
    if (isNaN(date)) return esc(d);
    const loc = lang === "en" ? "en-US" : "fr-FR";
    return withTime ? date.toLocaleString(loc, { dateStyle: "short", timeStyle: "short" }) : date.toLocaleDateString(loc);
  }

  function ytId(u) {
    const m = String(u).match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
    return m ? m[1] : null;
  }

  // ------------------------------------------------------------------
  function render(root, row, comments, opts) {
    opts = opts || {};
    const p = window.SPACE_DEFAULTS.merge(window.SPACE_DEFAULTS.EMPTY, row.data || {});
    const T = L[p.lang] || L.fr;
    const name = esc(p.name);
    if (window.__spaceAudio) { window.__spaceAudio.pause(); window.__spaceAudio = null; }
    const lastLogin = row.updated_at || new Date().toISOString();

    // CSS thème + CSS perso
    setStyle("theme-css", themeCss(p.theme));
    setStyle("custom-css", row.custom_css || "");
    document.body.classList.toggle("glitter", !!p.effects.glitter_name);
    document.title = `${p.name} — ${p.site_name}`;

    const navHtml = T.nav.map((n) => `<a href="#">${esc(n)}</a>`).join('<span class="sep">|</span>');

    const info = [p.gender, p.age ? `${p.age} ${p.lang === "en" ? "years old" : "ans"}` : "", p.city && (p.region || p.country) ? p.city + "," : p.city, p.region, p.country]
      .filter((x) => String(x || "").trim()).map(esc).join("<br>");

    const contactItems = [
      ["sendMsg", "✉️", "msg"], ["forward", "➡️", "forward"], ["addFriend", "➕", "friend"], ["addFav", "⭐", "fav"],
      ["im", "💬", "im"], ["block", "🚫", "nope"], ["group", "👥", "nope"], ["rank", "🏅", "nope"],
    ].map(([k, ico, act]) => `<a href="#" data-act="${act}"><span class="ico">${ico}</span>${esc(T[k])}</a>`).join("");

    const tableRows = (obj, labels) => Object.keys(labels)
      .filter((k) => String(obj[k] || "").trim())
      .map((k) => `<tr><td class="label">${esc(labels[k])}</td><td class="value">${contain(obj[k])}</td></tr>`).join("");
    // NB : intérêts = HTML autorisé (c'est toi qui les écris, comme sur Myspace) ; détails = texte simple
    const interestsRows = tableRows(p.interests, T.i);
    const detailsRows = Object.keys(T.d).filter((k) => String(p.details[k] || "").trim())
      .map((k) => `<tr><td class="label">${esc(T.d[k])}</td><td class="value">${esc(p.details[k])}</td></tr>`).join("");

    const blogSorted = (p.blog || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const blogPreview = blogSorted.slice(0, 4).map((b) => {
      const i = p.blog.indexOf(b);
      return `<p>${esc(b.title || "Sans titre")} <a href="#blog-${i}">(${esc(T.viewMore)})</a></p>`;
    }).join("");

    const topN = Math.max(4, Math.min(24, Number(p.top_count) || 8));
    const tops = (p.top || []).slice(0, topN);
    const friendsCount = String(p.friends_count || "").trim() || String((p.top || []).length);
    const friendsHtml = tops.map((f) => {
      const link = safeUrl(f.link);
      const inner = `<p>${esc(f.name)}</p>${img(f.photo, f.name)}`;
      return `<div class="person">${link ? `<a href="${esc(link)}" target="_blank" rel="noopener">${inner}</a>` : inner}</div>`;
    }).join("");

    const commentsHtml = (comments || []).map((c) => {
      const link = safeUrl(c.link);
      const who = link ? `<a href="${esc(link)}" target="_blank" rel="noopener nofollow ugc">${esc(c.author)}</a>` : `<span class="n">${esc(c.author)}</span>`;
      const pic = safeUrl(c.avatar) ? `<img src="${esc(c.avatar)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : SILHOUETTE;
      const del = opts.canDelete ? `<a href="#" class="del" data-del="${esc(c.id)}">[${esc(T.del)}]</a>` : "";
      return `<tr><td class="who">${who}${pic}</td><td class="what">${del}<span class="date">${esc(fmtDate(c.created_at, p.lang, true))}</span>${sanitize(c.body)}</td></tr>`;
    }).join("");

    const hasMusic = (p.music.tracks || []).some((t) => String(t.src || "").trim());
    const effectsMarquee = String(p.effects.marquee || "").trim();

    const profileUrl = opts.profileUrl || location.href.split("#")[0];

    root.innerHTML = `
      ${opts.demo ? `<div class="demo-banner">Mode démo : rien n'est enregistré. Remplis <b>js/config.js</b> pour brancher Supabase.</div>` : ""}
      <div class="topbar"><div class="inner">
        <div class="logo">${esc(p.site_name)}<small>.com</small></div>
        <nav>${navHtml}</nav>
      </div></div>
      ${effectsMarquee ? `<div class="marquee-bar"><span>${esc(effectsMarquee)}</span></div>` : ""}
      ${row.custom_html ? `<div class="custom-top">${contain(row.custom_html)}</div>` : ""}
      <main class="container">
        <div id="view-profile" class="profile">
          <div class="col left">
            <div class="general-about">
              <h1 class="name">${name}</h1>
              <div class="profile-pic-row">
                ${img(p.photo, p.name, "profile-pic")}
                <div class="profile-info">
                  ${p.headline ? `<span class="headline">${esc(p.headline)}</span>` : ""}
                  ${info}
                  <br><br>${esc(T.lastLogin)}<br>${esc(fmtDate(lastLogin, p.lang))}
                  ${p.online_now ? `<br><span class="online">${ONLINE_ICON}${esc(T.online)}</span>` : ""}
                </div>
              </div>
              ${p.mood.text || p.mood.emoji ? `<div class="mood"><b>${esc(T.mood)}</b> ${esc(p.mood.text)} ${esc(p.mood.emoji)}</div>` : ""}
              <div class="view-my"><b>${esc(T.viewMy)}</b> <a href="#blog">${esc(T.blogLink)}</a> | <a href="#music">${esc(T.musicLink)}</a> | <a href="#comments">${esc(T.commentsLink)}</a></div>
            </div>
            <div class="contact"><div class="heading">${esc(T.contacting)} ${name}</div><div class="inner">${contactItems}</div></div>
            <div class="url-info"><b>${esc(T.url)}</b><br><a href="${esc(profileUrl)}">${esc(profileUrl)}</a></div>
            ${interestsRows ? `<div class="table-section interests"><div class="heading">${esc(T.interests)} ${name}</div><table>${interestsRows}</table></div>` : ""}
            ${detailsRows ? `<div class="table-section details"><div class="heading">${esc(T.details)} ${name}</div><table>${detailsRows}</table></div>` : ""}
          </div>
          <div class="col right">
            ${hasMusic ? `<div class="music" id="music"></div>` : ""}
            <div class="extended">${name} ${esc(T.extended)}</div>
            ${blogSorted.length ? `<div class="blog-preview"><div class="heading">${esc(T.latestBlog)} ${name} [<a href="#blog">${esc(T.subscribe)}</a>]</div><div class="inner">${blogPreview}<p style="text-align:right"><a href="#blog">[${esc(T.allBlog)}]</a></p></div></div>` : ""}
            <div class="blurbs"><div class="heading">${esc(T.blurbs)} ${name}</div><div class="inner">
              <h4>${esc(T.about)}</h4><div class="about-me">${contain(p.about_me)}</div>
              <h4>${esc(T.meet)}</h4><div class="who-meet">${contain(p.who_meet)}</div>
            </div></div>
            <div class="friends"><div class="heading">${esc(T.friendSpace)} ${name}</div><div class="inner">
              <b>${name} ${esc(T.has)} <span class="count">${esc(friendsCount)}</span> ${esc(T.friends)}</b>
              <div class="friends-grid">${friendsHtml}</div>
            </div></div>
            <div class="comments" id="comments"><div class="heading">${esc(T.comments)} ${name}</div><div class="inner">
              <b>${esc(T.showing((comments || []).length, (comments || []).length))}</b>
              ${commentsHtml ? `<table class="comments-table">${commentsHtml}</table>` : `<p>${esc(T.noComments)}</p>`}
              <form class="comment-form" autocomplete="off">
                <b>${esc(T.addComment)}</b>
                <label>${esc(T.fName)}</label><input name="author" maxlength="40" required>
                <label>${esc(T.fLink)}</label><input name="link" maxlength="300" placeholder="https://">
                <label>${esc(T.fAvatar)}</label><input name="avatar" maxlength="500" placeholder="https://">
                <label>${esc(T.fBody)}</label><textarea name="body" maxlength="2000" required></textarea>
                <input class="hp" name="website" tabindex="-1" aria-hidden="true">
                <div class="hint">${esc(T.fHint)}</div>
                <button type="submit">${esc(T.post)}</button>
                <div class="msg" aria-live="polite"></div>
              </form>
            </div></div>
          </div>
        </div>
        <div id="view-blog" class="blog-full" hidden>
          <div class="heading">${esc(T.latestBlog)} ${name}</div>
          <div class="inner"><a href="#">${esc(T.backProfile)}</a></div>
          ${blogSorted.map((b) => `<div class="post" id="post-${p.blog.indexOf(b)}"><h3>${esc(b.title || "Sans titre")}</h3><div class="date">${esc(fmtDate(b.date, p.lang))}</div><div>${contain(b.body)}</div></div>`).join("")}
        </div>
      </main>
      <div class="footer">
        ${p.effects.show_views && row.views != null ? `<div>${esc(T.views)}</div><div class="counter">${String(row.views).padStart(6, "0").split("").map((d) => `<b>${d}</b>`).join("")}</div><div>${esc(T.times)}</div>` : ""}
        <div class="copy">© 2003-2006 ${esc(p.site_name)}.com · fait maison avec nostalgie</div>
      </div>`;

    // ---------- interactions ----------
    const toast = (msg) => {
      const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t);
      setTimeout(() => t.remove(), 2200);
    };
    root.querySelectorAll(".contact a[data-act]").forEach((a) => a.addEventListener("click", async (e) => {
      e.preventDefault();
      const act = a.dataset.act;
      if (act === "msg" || act === "im") {
        const link = safeUrl(p.contact_link) || (p.contact_email ? `mailto:${p.contact_email}` : "");
        if (act === "msg" && p.contact_email) location.href = `mailto:${p.contact_email}`;
        else if (link) window.open(link, "_blank", "noopener");
        else { root.querySelector("#comments")?.scrollIntoView({ behavior: "smooth" }); root.querySelector(".comment-form input")?.focus(); }
      } else if (act === "forward") {
        try { if (navigator.share) await navigator.share({ title: p.name, url: profileUrl }); else { await navigator.clipboard.writeText(profileUrl); toast(T.toastCopied); } } catch (_) {}
      } else if (act === "friend") toast(T.toastFriend);
      else if (act === "fav") toast(T.toastFav);
      else toast(T.toastNope);
    }));
    root.querySelectorAll(".topbar nav a").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); toast(T.toastNope); }));

    // formulaire de commentaire
    const form = root.querySelector(".comment-form");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      if (fd.get("website")) return; // robot
      const msg = form.querySelector(".msg");
      const btn = form.querySelector("button");
      const c = {
        author: String(fd.get("author")).trim().slice(0, 40),
        link: safeUrl(fd.get("link")) || null,
        avatar: /^https:\/\//i.test(String(fd.get("avatar")).trim()) ? String(fd.get("avatar")).trim() : null,
        body: String(fd.get("body")).trim().slice(0, 2000),
      };
      if (!c.author || !c.body) return;
      btn.disabled = true; msg.textContent = T.sending;
      try {
        if (opts.onComment) await opts.onComment(c);
        msg.textContent = T.posted; form.reset();
      } catch (err) { msg.textContent = (err && err.message) || "Erreur"; }
      btn.disabled = false;
    });
    if (opts.canDelete && opts.onDelete) root.querySelectorAll("[data-del]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); opts.onDelete(a.dataset.del); }));

    // vue blog via #blog / #blog-3
    const route = () => {
      const h = location.hash;
      const blog = h.startsWith("#blog");
      root.querySelector("#view-profile").hidden = blog;
      root.querySelector("#view-blog").hidden = !blog;
      if (blog) {
        const m = h.match(/^#blog-(\d+)/);
        const el = m && root.querySelector(`#post-${m[1]}`);
        (el || root.querySelector("#view-blog")).scrollIntoView();
      } else if (h === "#music" || h === "#comments") root.querySelector(h)?.scrollIntoView();
    };
    window.onhashchange = route; route();

    // lecteur
    if (hasMusic) buildPlayer(root.querySelector("#music"), p.music.tracks.filter((t) => String(t.src || "").trim()), T);

    // effets
    setupEffects(p.effects);
  }

  function setStyle(id, css) {
    let el = document.getElementById(id);
    if (!el) { el = document.createElement("style"); el.id = id; document.head.appendChild(el); }
    // le CSS perso va toujours en dernier pour pouvoir tout écraser
    document.head.appendChild(el);
    el.textContent = css;
  }

  // ---------- lecteur musique façon 2006 ----------
  function buildPlayer(box, tracks, T) {
    let idx = 0;
    const audio = new Audio(); audio.preload = "metadata"; window.__spaceAudio = audio;
    const fmt = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");
    function show() {
      const t = tracks[idx]; audio.pause();
      const meta = `<div class="meta"><div class="t">${esc(t.title || "Sans titre")}</div><div class="a">${esc(t.artist || "")}</div>`;
      const list = tracks.length > 1 ? `<ul class="tracklist">${tracks.map((x, i) => `<li data-i="${i}" class="${i === idx ? "on" : ""}">${i + 1}. ${esc(x.artist ? x.artist + " – " : "")}${esc(x.title || "Sans titre")}</li>`).join("")}</ul>` : "";
      const src = String(t.src).trim();
      let body = "";
      const yid = (t.type === "youtube" || /youtu/.test(src)) && ytId(src);
      if (yid) {
        body = `<div class="player">${meta}</div></div><div class="embed-wrap"><iframe height="170" src="https://www.youtube-nocookie.com/embed/${yid}" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy" title="YouTube"></iframe></div>`;
      } else if (t.type === "soundcloud" || /soundcloud\.com/.test(src)) {
        body = `<div class="player">${meta}</div></div><div class="embed-wrap"><iframe height="120" scrolling="no" allow="autoplay" loading="lazy" title="SoundCloud" src="https://w.soundcloud.com/player/?url=${encodeURIComponent(src)}&color=%23ff6600&auto_play=false&hide_related=true&show_comments=false&visual=false"></iframe></div>`;
      } else {
        audio.src = safeUrl(src);
        body = `<div class="player">
          <button class="btn" data-a="prev" title="Précédent">⏮</button>
          <button class="btn" data-a="play" title="Lecture">▶</button>
          <button class="btn" data-a="next" title="Suivant">⏭</button>
          ${meta}<div class="bar"><i></i></div></div>
          <span class="time">0:00 / 0:00</span>
          <input type="range" min="0" max="1" step="0.05" value="0.8" title="Volume">
        </div>`;
      }
      box.innerHTML = body + list;
      box.querySelectorAll(".tracklist li").forEach((li) => li.addEventListener("click", () => { idx = +li.dataset.i; show(); }));
      const play = box.querySelector('[data-a="play"]');
      if (!play) return;
      audio.volume = 0.8;
      play.onclick = () => (audio.paused ? audio.play() : audio.pause());
      box.querySelector('[data-a="prev"]').onclick = () => { idx = (idx - 1 + tracks.length) % tracks.length; show(); audio.play().catch(() => {}); };
      box.querySelector('[data-a="next"]').onclick = () => { idx = (idx + 1) % tracks.length; show(); audio.play().catch(() => {}); };
      box.querySelector("input[type=range]").oninput = (e) => (audio.volume = +e.target.value);
      const bar = box.querySelector(".bar");
      bar.onclick = (e) => { if (audio.duration) audio.currentTime = ((e.offsetX) / bar.clientWidth) * audio.duration; };
      audio.onplay = () => (play.textContent = "❚❚");
      audio.onpause = () => (play.textContent = "▶");
      audio.ontimeupdate = () => {
        bar.firstElementChild.style.width = audio.duration ? `${(audio.currentTime / audio.duration) * 100}%` : "0";
        box.querySelector(".time").textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration)}`;
      };
      audio.onended = () => { if (tracks.length > 1) { idx = (idx + 1) % tracks.length; show(); audio.play().catch(() => {}); } };
    }
    show();
  }

  // ---------- paillettes & neige ----------
  let effectsState = { sparkles: false, snow: null };
  function onMove(e) {
    if (Math.random() > 0.45) return;
    const s = document.createElement("span"); s.className = "sparkle";
    s.textContent = ["✦", "✧", "★", "·", "✨"][Math.floor(Math.random() * 5)];
    s.style.left = e.clientX + (Math.random() * 16 - 8) + "px"; s.style.top = e.clientY + (Math.random() * 16 - 8) + "px";
    s.style.color = ["#ff66cc", "#ffff66", "#66ffff", "#ffffff", "#ffcc00"][Math.floor(Math.random() * 5)];
    document.body.appendChild(s); setTimeout(() => s.remove(), 900);
  }
  function setupEffects(fx) {
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (fx.sparkles && !reduce && !effectsState.sparkles) { document.addEventListener("mousemove", onMove); effectsState.sparkles = true; }
    if ((!fx.sparkles || reduce) && effectsState.sparkles) { document.removeEventListener("mousemove", onMove); effectsState.sparkles = false; }
    if (fx.snow && !reduce && !effectsState.snow) {
      effectsState.snow = setInterval(() => {
        const f = document.createElement("span"); f.className = "flake"; f.textContent = "❄";
        f.style.left = Math.random() * 100 + "vw"; f.style.fontSize = 8 + Math.random() * 12 + "px";
        f.style.setProperty("--drift", (Math.random() * 80 - 40) + "px");
        const d = 6 + Math.random() * 6; f.style.animationDuration = d + "s";
        document.body.appendChild(f); setTimeout(() => f.remove(), d * 1000);
      }, 350);
    }
    if (!fx.snow && effectsState.snow) { clearInterval(effectsState.snow); effectsState.snow = null; }
  }

  window.SpaceRender = { render, sanitize, esc, ytId, themeCss };
})();
