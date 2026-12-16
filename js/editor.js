// Éditeur privé : connexion, formulaires, aperçu en direct, sauvegarde Supabase.
(function () {
  const D = window.SPACE_DEFAULTS;
  const cfg = window.SPACE_CONFIG || {};
  const configured = cfg.SUPABASE_URL && !/TON-PROJET/.test(cfg.SUPABASE_URL) && window.supabase;
  const sb = configured ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const state = { row: null, comments: [], dirty: false };

  // ------------------------------------------------------------ chemins
  const get = (path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), state.row);
  function set(path, val) {
    const keys = path.split("."); let o = state.row;
    keys.slice(0, -1).forEach((k) => { if (o[k] == null || typeof o[k] !== "object") o[k] = {}; o = o[k]; });
    o[keys[keys.length - 1]] = val;
    markDirty();
  }

  // ------------------------------------------------------------ petits constructeurs HTML
  const text = (k, label, ph = "", hint = "") => `<label>${label}</label><input type="text" data-k="${k}" placeholder="${esc(ph)}">${hint ? `<div class="hint">${hint}</div>` : ""}`;
  const area = (k, label, hint = "", toolbar = false, cls = "") =>
    `<label>${label}</label>${toolbar ? htmlToolbar(k) : ""}<textarea data-k="${k}" class="${cls}" spellcheck="${cls ? "false" : "true"}"></textarea>${hint ? `<div class="hint">${hint}</div>` : ""}`;
  const check = (k, label) => `<label class="check"><input type="checkbox" data-k="${k}"> ${label}</label>`;
  const select = (k, label, opts) => `<label>${label}</label><select data-k="${k}">${opts.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select>`;
  const upload = (k, label, accept, hint = "") =>
    `<label>${label}</label><div class="upload"><input type="text" data-k="${k}" placeholder="https://… ou envoie un fichier"><button class="btn small" data-upload="${k}" data-accept="${accept}">Envoyer…</button><button class="btn small" data-clear="${k}" title="Vider">✕</button></div>${hint ? `<div class="hint">${hint}</div>` : ""}`;
  const color = (k, label) => `<label><input type="color" data-k="${k}"> ${label}</label>`;
  function htmlToolbar(k) {
    const b = [["b", "<b>G</b>"], ["i", "<i>I</i>"], ["u", "<u>S</u>"], ["center", "Centrer"], ["marquee", "Défiler"], ["font", "Couleur"], ["a", "Lien"], ["img", "Image"], ["br", "↵"]];
    return `<div class="toolbar">${b.map(([t, l]) => `<button class="btn small" data-tag="${t}" data-for="${k}">${l}</button>`).join("")}</div>`;
  }

  const MOODS = [["", "—"], ["joyeux|😊", "joyeux 😊"], ["nostalgique|🥲", "nostalgique 🥲"], ["cool|😎", "cool 😎"], ["amoureux|😍", "amoureux 😍"], ["fatigué|😴", "fatigué 😴"],
    ["énervé|😠", "énervé 😠"], ["triste|😢", "triste 😢"], ["excité|🤩", "excité 🤩"], ["affamé|🍔", "affamé 🍔"], ["créatif|🎨", "créatif 🎨"], ["chill|😌", "chill 😌"], ["malade|🤒", "malade 🤒"], ["en mode fête|🎉", "en mode fête 🎉"]];
  const FONTS = [["Verdana, Arial, sans-serif", "Verdana"], ["Arial, Helvetica, sans-serif", "Arial"], ["Tahoma, Verdana, sans-serif", "Tahoma"], ["'Trebuchet MS', Verdana, sans-serif", "Trebuchet MS"],
    ["'Comic Sans MS', 'Comic Sans', cursive", "Comic Sans MS"], ["Georgia, 'Times New Roman', serif", "Georgia"], ["'Times New Roman', Times, serif", "Times New Roman"],
    ["'Courier New', Courier, monospace", "Courier New"], ["Impact, 'Arial Black', sans-serif", "Impact"], ["'Lucida Console', Monaco, monospace", "Lucida Console"]];

  // ------------------------------------------------------------ onglets
  const SECTIONS = [
    ["profil", "Profil", () => `
      <h2>En-tête</h2>
      ${text("data.name", "Nom affiché")}
      ${text("data.headline", "Petite phrase sous le nom", "« Ta citation préférée »")}
      ${upload("data.photo", "Photo de profil", "image/*")}
      <div class="row"><div>${text("data.gender", "Genre", "Homme")}</div><div>${text("data.age", "Âge", "")}</div></div>
      <div class="row"><div>${text("data.city", "Ville")}</div><div>${text("data.region", "Région")}</div></div>
      ${text("data.country", "Pays", "France")}
      ${check("data.online_now", "Afficher « En ligne ! »")}
      <h2>Humeur</h2>
      ${select("_mood", "Humeur toute prête", MOODS)}
      <div class="row"><div>${text("data.mood.text", "Humeur (texte)")}</div><div>${text("data.mood.emoji", "Smiley", "😎")}</div></div>
      <h2>Bloc « Contacter »</h2>
      ${text("data.contact_email", "E-mail pour « Envoyer un message » (facultatif)", "", "Laisse vide pour que le bouton envoie vers le formulaire de commentaires.")}
      ${text("data.contact_link", "Lien pour « Messagerie instantanée » (facultatif)", "https://instagram.com/…")}
      <h2>Le site</h2>
      ${text("data.site_name", "Nom du site (barre du haut)", "monespace")}
      ${select("data.lang", "Langue des libellés", [["fr", "Français"], ["en", "English (comme le vrai)"]])}`],
    ["infos", "Intérêts", () => `
      <h2>Centres d'intérêt</h2>
      <div class="hint">Comme à l'époque, ces cases acceptent du HTML (liens, images, couleurs…).</div>
      ${area("data.interests.general", "Général", "", true)}
      ${area("data.interests.music", "Musique", "", true)}
      ${area("data.interests.movies", "Films", "", true)}
      ${area("data.interests.television", "Télévision", "", true)}
      ${area("data.interests.books", "Livres", "", true)}
      ${area("data.interests.heroes", "Héros", "", true)}
      <h2>Détails</h2>
      <div class="hint">Les champs vides ne s'affichent pas.</div>
      <div class="row"><div>${text("data.details.status", "Statut")}</div><div>${text("data.details.here_for", "Ici pour")}</div></div>
      <div class="row"><div>${text("data.details.hometown", "Ville natale")}</div><div>${text("data.details.zodiac", "Signe astrologique")}</div></div>
      <div class="row"><div>${text("data.details.smoke_drink", "Fumer / boire")}</div><div>${text("data.details.children", "Enfants")}</div></div>
      <div class="row"><div>${text("data.details.education", "Études")}</div><div>${text("data.details.occupation", "Profession")}</div></div>`],
    ["blurbs", "Présentations", () => `
      <h2>À propos de moi</h2>
      ${area("data.about_me", "Texte (HTML autorisé)", "Astuce : sélectionne du texte puis clique sur un bouton.", true)}
      <h2>Qui j'aimerais rencontrer</h2>
      ${area("data.who_meet", "Texte (HTML autorisé)", "", true)}`],
    ["blog", "Blog", () => `<h2>Articles</h2><div id="list-blog"></div><button class="btn" data-add="blog">+ Nouvel article</button>`],
    ["amis", "Top amis", () => `
      <h2>Friend Space</h2>
      <div class="row"><div>${select("data.top_count", "Nombre d'amis affichés", [["4", "Top 4"], ["8", "Top 8"], ["12", "Top 12"], ["16", "Top 16"], ["24", "Top 24"]])}</div>
      <div>${text("data.friends_count", "« a N amis » (nombre affiché)", "ex. 147")}</div></div>
      <div class="hint">Range tes amis avec ▲ ▼ : l'ordre du Top, c'est sacré.</div>
      <div id="list-top" style="margin-top:8px"></div><button class="btn" data-add="top">+ Ajouter un ami</button>`],
    ["musique", "Musique", () => `
      <h2>Lecteur</h2>
      <div class="hint">MP3/M4A : envoie ton fichier (50 Mo max). YouTube / SoundCloud : colle simplement le lien du morceau. Plusieurs morceaux = une playlist.</div>
      <div id="list-tracks" style="margin-top:8px"></div><button class="btn" data-add="tracks">+ Ajouter un morceau</button>`],
    ["look", "Look", () => `
      <h2>Thèmes tout prêts</h2>
      <div class="presets">${Object.entries(D.THEMES).map(([k, t]) => `<button class="btn" data-preset="${k}">${esc(t.label)}</button>`).join("")}</div>
      <div class="hint">Un thème remplace les couleurs et la police. Ton fond, ton curseur et ton CSS perso sont gardés.</div>
      <h2>Fond de page</h2>
      <div class="colors">${color("custom_theme.page_bg", "Couleur du fond")}</div>
      ${upload("data.theme.bg_image", "Image de fond", "image/*", "Un GIF qui se répète, c'est encore plus 2006.")}
      <div class="row">
        <div>${select("data.theme.bg_repeat", "Répétition", [["repeat", "Mosaïque"], ["no-repeat", "Une seule fois"], ["repeat-x", "Horizontale"], ["repeat-y", "Verticale"]])}</div>
        <div>${select("data.theme.bg_attach", "Défilement", [["scroll", "Défile avec la page"], ["fixed", "Fixe"]])}</div>
      </div>
      ${select("data.theme.bg_position", "Position", [["top center", "En haut au centre"], ["top left", "En haut à gauche"], ["center center", "Au centre"], ["bottom center", "En bas"]])}
      <h2>Couleurs</h2>
      <div class="colors">
        ${color("custom_theme.container_bg", "Fond des cadres")}
        ${color("custom_theme.text", "Texte")}
        ${color("custom_theme.link", "Liens")}
        ${color("custom_theme.link_hover", "Liens au survol")}
        ${color("custom_theme.name_color", "Ton nom")}
        ${color("custom_theme.accent", "Titres secondaires")}
        ${color("custom_theme.heading_bg", "Fond des titres")}
        ${color("custom_theme.heading_text", "Texte des titres")}
        ${color("custom_theme.box_border", "Bordures")}
        ${color("custom_theme.contact_bg", "Fond « Contacter »")}
        ${color("custom_theme.contact_text", "Texte « Contacter »")}
        ${color("custom_theme.table_label_bg", "Cases titres (tableaux)")}
        ${color("custom_theme.label_text", "Texte cases titres")}
        ${color("custom_theme.table_value_bg", "Cases valeurs (tableaux)")}
        ${color("custom_theme.topbar_bg", "Barre du haut")}
        ${color("custom_theme.topbar_text", "Texte barre du haut")}
      </div>
      <label>Transparence des cadres : <span id="opv"></span>%</label><input type="range" min="0" max="100" data-k="data.theme.box_opacity" data-num>
      <label>Coins arrondis : <span id="radv"></span>px</label><input type="range" min="0" max="16" data-k="data.theme.box_radius" data-num>
      <h2>Texte</h2>
      ${select("data.theme.font", "Police", FONTS)}
      <label>Taille : <span id="fsv"></span>px</label><input type="range" min="9" max="16" data-k="data.theme.font_size" data-num>
      <h2>Curseur & effets</h2>
      ${upload("data.theme.cursor", "Curseur perso (image .png/.cur 32×32 max)", "image/*")}
      ${check("data.effects.sparkles", "Paillettes qui suivent la souris ✨")}
      ${check("data.effects.snow", "Neige qui tombe ❄")}
      ${check("data.effects.glitter_name", "Nom en dégradé arc-en-ciel animé")}
      ${check("data.effects.show_views", "Compteur de visites en bas de page")}
      ${text("data.effects.marquee", "Texte qui défile en haut de page", "★ Bienvenue sur mon profil ★")}`],
    ["code", "Code", () => `
      <h2>CSS perso</h2>
      <div class="hint">Colle un layout trouvé en ligne ou écris le tien : il passe après tout le reste, donc il écrase tout.</div>
      <textarea class="code" data-k="custom_css" spellcheck="false" placeholder="body { background: url(...) }"></textarea>
      <div class="toolbar" style="margin-top:6px">
        <button class="btn small" data-snippet="hide-contact">Cacher « Contacter »</button>
        <button class="btn small" data-snippet="round-top8">Top 8 en ronds</button>
        <button class="btn small" data-snippet="big-name">Nom géant</button>
        <button class="btn small" data-snippet="transparent">Cadres transparents</button>
      </div>
      <div class="hint classes">Classes utiles : <code>.topbar</code> <code>.container</code> <code>.profile</code> <code>.col.left</code> <code>.col.right</code> <code>.name</code> <code>.profile-pic</code> <code>.mood</code> <code>.online</code> <code>.contact</code> <code>.url-info</code> <code>.table-section</code> <code>.interests</code> <code>.details</code> <code>.music</code> <code>.extended</code> <code>.blog-preview</code> <code>.blurbs</code> <code>.about-me</code> <code>.who-meet</code> <code>.friends</code> <code>.friends-grid</code> <code>.comments</code> <code>.comments-table</code> <code>.comment-form</code> <code>.heading</code> <code>.inner</code> <code>.footer</code></div>
      <h2>HTML en haut de page</h2>
      <div class="hint">Bannière, GIF, compteur, texte… inséré juste sous la barre du haut.</div>
      <textarea class="code html" data-k="custom_html" spellcheck="false" placeholder="&lt;center&gt;&lt;img src=&quot;…&quot;&gt;&lt;/center&gt;"></textarea>`],
    ["comms", "Commentaires", () => `<h2>Commentaires reçus</h2><div class="hint">Ils apparaissent tout de suite sur ton profil. Supprime ceux que tu ne veux pas garder.</div><div id="cmtList" style="margin-top:8px"></div>`],
  ];

  const LISTS = {
    blog: { path: "data.blog", title: (x, i) => x.title || `Article ${i + 1}`, fresh: () => ({ title: "", date: new Date().toISOString().slice(0, 10), body: "" }),
      fields: [["title", "Titre", "text"], ["date", "Date", "date"], ["body", "Texte (HTML autorisé)", "textarea"]] },
    top: { path: "data.top", title: (x, i) => `#${i + 1} ${x.name || ""}`, fresh: () => ({ name: "", photo: "", link: "" }),
      fields: [["name", "Nom", "text"], ["photo", "Photo", "upload", "image/*"], ["link", "Lien (Insta, TikTok, site…)", "text"]] },
    tracks: { path: "data.music.tracks", title: (x, i) => `${i + 1}. ${x.title || "Morceau"}`, fresh: () => ({ type: "mp3", title: "", artist: "", src: "" }),
      fields: [["type", "Type", "select", [["mp3", "Fichier audio (MP3/M4A)"], ["youtube", "YouTube"], ["soundcloud", "SoundCloud"]]], ["title", "Titre", "text"], ["artist", "Artiste", "text"], ["src", "Fichier ou lien", "upload", "audio/*"]] },
  };

  const SNIPPETS = {
    "hide-contact": ".contact { display: none; }",
    "round-top8": ".friends-grid img, .friends-grid .silhouette { border-radius: 50%; border: 3px solid hotpink; }",
    "big-name": ".general-about h1.name { font-size: 34px; text-shadow: 2px 2px 0 #000; }",
    transparent: ".container, .contact, .table-section, .url-info, .blurbs, .friends, .comments, .blog-preview { background: transparent !important; }",
  };

  // ------------------------------------------------------------ construction
  function build() {
    $("#tabs").innerHTML = SECTIONS.map(([id, l], i) => `<button data-tab="${id}" class="${i ? "" : "on"}">${l}</button>`).join("");
    $("#pane").innerHTML = SECTIONS.map(([id, , html], i) => `<section id="sec-${id}" class="${i ? "" : "on"}">${html()}</section>`).join("");
    $("#tabs").addEventListener("click", (e) => {
      const b = e.target.closest("[data-tab]"); if (!b) return;
      document.querySelectorAll("#tabs button").forEach((x) => x.classList.toggle("on", x === b));
      document.querySelectorAll("#pane section").forEach((s) => s.classList.toggle("on", s.id === "sec-" + b.dataset.tab));
      $("#pane").scrollTop = 0;
      if (b.dataset.tab === "comms") renderComments();
    });
    fillAll();
    Object.keys(LISTS).forEach(renderList);

    const pane = $("#pane");
    pane.addEventListener("input", onField);
    pane.addEventListener("change", onField);
    pane.addEventListener("click", onClick);
  }

  function inputValue(el) {
    if (el.type === "checkbox") return el.checked;
    if ("num" in el.dataset) return Number(el.value);
    return el.value;
  }
  function themePath(k) { return k.replace(/^custom_theme\./, "data.theme."); }

  function fillAll() {
    document.querySelectorAll("#pane [data-k]").forEach((el) => {
      const k = el.dataset.k;
      if (k === "_mood") return;
      const v = get(themePath(k));
      if (el.type === "checkbox") el.checked = !!v;
      else if (el.type === "color") el.value = /^#[0-9a-f]{6}$/i.test(v || "") ? v : "#000000";
      else el.value = v ?? "";
    });
    if (String(get("data.top_count"))) { const s = document.querySelector('[data-k="data.top_count"]'); if (s) s.value = String(get("data.top_count")); }
    rangeLabels();
  }
  function rangeLabels() {
    $("#opv").textContent = get("data.theme.box_opacity"); $("#radv").textContent = get("data.theme.box_radius"); $("#fsv").textContent = get("data.theme.font_size");
  }

  function onField(e) {
    const el = e.target;
    if (el.dataset.k === "_mood") {
      if (el.value) { const [t, em] = el.value.split("|"); set("data.mood.text", t); set("data.mood.emoji", em); fillAll(); }
      schedulePreview(); return;
    }
    if (el.dataset.k) {
      let v = inputValue(el);
      if (el.dataset.k === "data.top_count") v = Number(v);
      set(themePath(el.dataset.k), v);
      if (el.type === "range") rangeLabels();
      schedulePreview();
      return;
    }
    if (el.dataset.li !== undefined) {
      const L = LISTS[el.dataset.list]; const arr = get(L.path);
      arr[+el.dataset.li][el.dataset.f] = el.value;
      markDirty(); schedulePreview();
      if (el.dataset.f === "title" || el.dataset.f === "name") {
        const t = el.closest(".item").querySelector(".bar b"); if (t) t.textContent = L.title(arr[+el.dataset.li], +el.dataset.li);
      }
    }
  }

  function onClick(e) {
    const b = e.target.closest("button"); if (!b) return;
    e.preventDefault();
    if (b.dataset.preset) {
      const t = D.THEMES[b.dataset.preset]; const cur = get("data.theme");
      set("data.theme", Object.assign({}, cur, t, { bg_image: cur.bg_image, cursor: cur.cursor, bg_repeat: cur.bg_repeat, bg_attach: cur.bg_attach, bg_position: cur.bg_position }));
      fillAll(); schedulePreview();
    } else if (b.dataset.upload) {
      pickFile(b.dataset.accept, (url) => {
        if (b.dataset.list) { const arr = get(LISTS[b.dataset.list].path); arr[+b.dataset.li][b.dataset.upload] = url; renderList(b.dataset.list); markDirty(); }
        else { set(b.dataset.upload, url); fillAll(); }
        schedulePreview();
      }, b);
    } else if (b.dataset.clear) {
      if (b.dataset.list) { get(LISTS[b.dataset.list].path)[+b.dataset.li][b.dataset.clear] = ""; renderList(b.dataset.list); markDirty(); }
      else { set(b.dataset.clear, ""); fillAll(); }
      schedulePreview();
    } else if (b.dataset.add) {
      const L = LISTS[b.dataset.add]; const arr = get(L.path) || []; arr.push(L.fresh()); set(L.path, arr); renderList(b.dataset.add); schedulePreview();
    } else if (b.dataset.move) {
      const [name, i, dir] = b.dataset.move.split(":"); const arr = get(LISTS[name].path); const j = +i + +dir;
      if (j < 0 || j >= arr.length) return;
      [arr[+i], arr[j]] = [arr[j], arr[+i]]; markDirty(); renderList(name); schedulePreview();
    } else if (b.dataset.remove) {
      const [name, i] = b.dataset.remove.split(":");
      if (!confirm("Supprimer cet élément ?")) return;
      get(LISTS[name].path).splice(+i, 1); markDirty(); renderList(name); schedulePreview();
    } else if (b.dataset.tag) {
      insertTag(b.dataset.for, b.dataset.tag);
    } else if (b.dataset.snippet) {
      const cur = get("custom_css") || ""; set("custom_css", (cur ? cur.replace(/\s*$/, "\n\n") : "") + SNIPPETS[b.dataset.snippet] + "\n"); fillAll(); schedulePreview();
    } else if (b.dataset.delc) {
      deleteComment(b.dataset.delc);
    }
  }

  function insertTag(k, tag) {
    const ta = document.querySelector(`textarea[data-k="${k}"]`); if (!ta) return;
    const s = ta.selectionStart, e = ta.selectionEnd, sel = ta.value.slice(s, e);
    let ins;
    if (tag === "br") ins = "<br>";
    else if (tag === "img") { const u = prompt("Adresse de l'image (https://…) :"); if (!u) return; ins = `<img src="${u}">`; }
    else if (tag === "a") { const u = prompt("Adresse du lien (https://…) :"); if (!u) return; ins = `<a href="${u}" target="_blank">${sel || u}</a>`; }
    else if (tag === "font") { const c = prompt("Couleur (ex. #ff00cc ou hotpink) :", "#ff00cc"); if (!c) return; ins = `<font color="${c}">${sel}</font>`; }
    else if (tag === "marquee") ins = `<marquee scrollamount="4">${sel}</marquee>`;
    else ins = `<${tag}>${sel}</${tag}>`;
    ta.setRangeText(ins, s, e, "end"); ta.focus();
    set(k, ta.value); schedulePreview();
  }

  function renderList(name) {
    const L = LISTS[name]; const arr = get(L.path) || [];
    const box = $("#list-" + name); if (!box) return;
    box.innerHTML = arr.length ? arr.map((x, i) => `<div class="item">
      <div class="bar"><b>${esc(L.title(x, i))}</b>
        <button class="btn small" data-move="${name}:${i}:-1" title="Monter">▲</button>
        <button class="btn small" data-move="${name}:${i}:1" title="Descendre">▼</button>
        <button class="btn small danger" data-remove="${name}:${i}">Supprimer</button></div>
      ${L.fields.map(([f, label, type, extra]) => {
        const attrs = `data-list="${name}" data-li="${i}" data-f="${f}"`;
        const v = esc(x[f] ?? "");
        if (type === "textarea") return `<label>${label}</label><textarea ${attrs}>${v}</textarea>`;
        if (type === "date") return `<label>${label}</label><input type="date" ${attrs} value="${v}">`;
        if (type === "select") return `<label>${label}</label><select ${attrs}>${extra.map(([o, l]) => `<option value="${o}" ${x[f] === o ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
        if (type === "upload") return `<label>${label}</label><div class="upload"><input type="text" ${attrs} value="${v}" placeholder="https://…"><button class="btn small" data-upload="${f}" data-list="${name}" data-li="${i}" data-accept="${extra}">Envoyer…</button><button class="btn small" data-clear="${f}" data-list="${name}" data-li="${i}">✕</button></div>`;
        return `<label>${label}</label><input type="text" ${attrs} value="${v}">`;
      }).join("")}</div>`).join("") : `<div class="hint">Rien pour l'instant.</div>`;
  }

  // ------------------------------------------------------------ envoi de fichiers
  function pickFile(accept, done, btn) {
    const inp = document.createElement("input"); inp.type = "file"; inp.accept = accept;
    inp.onchange = async () => {
      const file = inp.files[0]; if (!file) return;
      if (file.size > 50 * 1024 * 1024) return alert("Fichier trop lourd (50 Mo max).");
      const old = btn.textContent; btn.textContent = "Envoi…"; btn.disabled = true;
      try {
        if (!sb) { done(URL.createObjectURL(file)); status("Mode démo : le fichier n'est visible que dans cet aperçu."); }
        else {
          const safe = file.name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w.-]+/g, "-").toLowerCase();
          const path = `${Date.now()}-${safe}`;
          const { error } = await sb.storage.from("media").upload(path, file, { contentType: file.type || undefined, cacheControl: "31536000" });
          if (error) throw error;
          done(sb.storage.from("media").getPublicUrl(path).data.publicUrl);
        }
      } catch (err) { alert("Envoi impossible : " + (err.message || err)); }
      btn.textContent = old; btn.disabled = false;
    };
    inp.click();
  }

  // ------------------------------------------------------------ commentaires
  function renderComments() {
    const box = $("#cmtList"); if (!box) return;
    box.innerHTML = state.comments.length ? state.comments.map((c) => `<div class="cmt">
      <div class="bar" style="display:flex;justify-content:space-between"><span class="who">${esc(c.author)}</span><button class="btn small danger" data-delc="${esc(c.id)}">Supprimer</button></div>
      <div class="when">${esc(new Date(c.created_at).toLocaleString("fr-FR"))}${c.link ? ` · <a href="${esc(c.link)}" target="_blank" rel="noopener nofollow">${esc(c.link)}</a>` : ""}</div>
      <div class="body">${esc(c.body)}</div></div>`).join("") : `<div class="hint">Aucun commentaire pour l'instant.</div>`;
  }
  async function loadComments() {
    if (!sb) { state.comments = D.DEMO_COMMENTS.slice(); return; }
    const { data } = await sb.from("comments").select("*").order("created_at", { ascending: false }).limit(500);
    state.comments = data || [];
  }
  async function deleteComment(id) {
    if (!confirm("Supprimer ce commentaire ?")) return;
    if (sb) { const { error } = await sb.from("comments").delete().eq("id", id); if (error) return alert("Suppression impossible : " + error.message); }
    state.comments = state.comments.filter((c) => String(c.id) !== String(id));
    renderComments(); schedulePreview();
  }

  // ------------------------------------------------------------ aperçu
  let previewReady = false, pTimer = null;
  window.addEventListener("message", (e) => {
    if (e.origin === location.origin && e.data && e.data.type === "space-preview-ready") { previewReady = true; pushPreview(); }
  });
  function schedulePreview() { clearTimeout(pTimer); pTimer = setTimeout(pushPreview, 250); }
  function pushPreview() {
    if (!previewReady || !state.row) return;
    const profileUrl = new URL("index.html", location.href).href.replace(/index\.html$/, "");
    $("#preview").contentWindow.postMessage({ type: "space-preview", row: JSON.parse(JSON.stringify(state.row)), comments: state.comments, profileUrl }, location.origin);
  }
  document.querySelectorAll(".sizes [data-size]").forEach((b) => b.addEventListener("click", () => $("#previewBox").classList.toggle("mobile", b.dataset.size === "mobile")));

  // ------------------------------------------------------------ sauvegarde
  function status(t) { $("#status").textContent = t; }
  function markDirty() { state.dirty = true; document.body.classList.add("dirty"); status("Modifications non enregistrées"); }
  async function save() {
    if (!sb) { status("Mode démo : rien n'est enregistré"); return; }
    const btn = $("#saveBtn"); btn.disabled = true; status("Enregistrement…");
    const { data, error } = await sb.from("profile").update({ data: state.row.data, custom_css: state.row.custom_css, custom_html: state.row.custom_html }).eq("id", 1).select().maybeSingle();
    btn.disabled = false;
    if (error || !data) { status("Erreur : " + ((error && error.message) || "pas le droit de modifier ce profil")); return; }
    state.row.updated_at = data.updated_at;
    state.dirty = false; document.body.classList.remove("dirty");
    status("Enregistré à " + new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
  }
  $("#saveBtn").addEventListener("click", save);
  document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save(); } });
  window.addEventListener("beforeunload", (e) => { if (state.dirty) { e.preventDefault(); e.returnValue = ""; } });

  // ------------------------------------------------------------ démarrage
  async function openEditor(row) {
    state.row = { data: D.merge(D.EMPTY, row.data || {}), custom_css: row.custom_css || "", custom_html: row.custom_html || "", views: row.views, updated_at: row.updated_at };
    await loadComments();
    $("#loginView").hidden = true; $("#editorView").hidden = false;
    $("#saveBtn").hidden = false; $("#viewLink").hidden = false; $("#logoutBtn").hidden = !sb;
    build();
    try { if ($("#preview").contentDocument.readyState === "complete") previewReady = true; } catch (_) {}
    $("#preview").addEventListener("load", () => { previewReady = true; pushPreview(); });
    pushPreview();
    status(sb ? "Connecté" : "Mode démo : branche Supabase dans js/config.js pour enregistrer");
  }

  async function loadAndOpen() {
    const { data, error } = await sb.from("profile").select("*").eq("id", 1).maybeSingle();
    if (error || !data) { $("#loginMsg").textContent = "Profil introuvable : exécute la dernière étape de schema.sql."; return; }
    const { data: u } = await sb.auth.getUser();
    if (!u.user || u.user.id !== data.owner) { $("#loginMsg").textContent = "Ce compte n'est pas le propriétaire du profil."; await sb.auth.signOut(); showLogin(); return; }
    openEditor(data);
  }
  function showLogin() { $("#loginView").hidden = false; $("#editorView").hidden = true; }

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    $("#loginMsg").textContent = "";
    const { error } = await sb.auth.signInWithPassword({ email: fd.get("email"), password: fd.get("password") });
    if (error) { $("#loginMsg").textContent = "E-mail ou mot de passe incorrect."; return; }
    loadAndOpen();
  });
  $("#logoutBtn").addEventListener("click", async () => { if (state.dirty && !confirm("Quitter sans enregistrer ?")) return; state.dirty = false; await sb.auth.signOut(); location.reload(); });

  (async () => {
    if (!sb) { openEditor({ data: D.DEMO, custom_css: "", custom_html: "", views: 1337, updated_at: new Date().toISOString() }); return; }
    const { data } = await sb.auth.getSession();
    if (data.session) loadAndOpen(); else showLogin();
  })();
})();
