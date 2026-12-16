// Données par défaut, thèmes prêts à l'emploi et profil de démo.
(function () {
  const THEMES = {
    classique: {
      label: "Classique 2006", accent: "#ff6600",
      page_bg: "#e5e5e5", bg_image: "", bg_repeat: "repeat", bg_attach: "scroll", bg_position: "top center",
      container_bg: "#ffffff", text: "#000000", link: "#003399", link_hover: "#ff6600",
      name_color: "#000000", heading_text: "#ff6600", heading_bg: "#ffcc99",
      box_border: "#6699cc", contact_bg: "#6698cb", contact_text: "#ffffff",
      table_label_bg: "#b1d0f0", table_value_bg: "#d5e8fb", label_text: "#336699",
      topbar_bg: "#003399", topbar_text: "#ffffff",
      font: "Verdana, Arial, sans-serif", font_size: 11, cursor: "", box_radius: 0, box_opacity: 100,
    },
    emo: {
      label: "Emo noir & rose", accent: "#ff3399",
      page_bg: "#000000", bg_image: "", bg_repeat: "repeat", bg_attach: "fixed", bg_position: "top center",
      container_bg: "#111111", text: "#e6e6e6", link: "#ff3399", link_hover: "#ffffff",
      name_color: "#ff3399", heading_text: "#000000", heading_bg: "#ff3399",
      box_border: "#ff3399", contact_bg: "#222222", contact_text: "#ff99cc",
      table_label_bg: "#330019", table_value_bg: "#1a1a1a", label_text: "#ff66b3",
      topbar_bg: "#1a1a1a", topbar_text: "#ff3399",
      font: "Tahoma, Verdana, sans-serif", font_size: 11, cursor: "", box_radius: 0, box_opacity: 100,
    },
    ciel: {
      label: "Ciel & paillettes", accent: "#ff66cc",
      page_bg: "#9fd3ff", bg_image: "", bg_repeat: "repeat", bg_attach: "fixed", bg_position: "top center",
      container_bg: "#ffffff", text: "#1f3b5a", link: "#0066cc", link_hover: "#ff66cc",
      name_color: "#ff66cc", heading_text: "#ffffff", heading_bg: "#66b3ff",
      box_border: "#66b3ff", contact_bg: "#ffccee", contact_text: "#cc0077",
      table_label_bg: "#cce6ff", table_value_bg: "#f0f8ff", label_text: "#0066cc",
      topbar_bg: "#3399ff", topbar_text: "#ffffff",
      font: "'Comic Sans MS', 'Comic Sans', cursive", font_size: 12, cursor: "", box_radius: 6, box_opacity: 95,
    },
    neon: {
      label: "Scene kid néon", accent: "#39ff14",
      page_bg: "#140028", bg_image: "", bg_repeat: "repeat", bg_attach: "fixed", bg_position: "top center",
      container_bg: "#1e0040", text: "#e8ffe8", link: "#39ff14", link_hover: "#ffff00",
      name_color: "#00ffff", heading_text: "#140028", heading_bg: "#39ff14",
      box_border: "#00ffff", contact_bg: "#2b0057", contact_text: "#ffff00",
      table_label_bg: "#3d0080", table_value_bg: "#25004d", label_text: "#00ffff",
      topbar_bg: "#000000", topbar_text: "#39ff14",
      font: "'Trebuchet MS', Verdana, sans-serif", font_size: 11, cursor: "", box_radius: 0, box_opacity: 100,
    },
  };

  const EMPTY = {
    site_name: "monespace",
    lang: "fr",
    name: "Ton nom",
    headline: "",
    photo: "",
    gender: "",
    age: "",
    city: "",
    region: "",
    country: "",
    online_now: true,
    mood: { text: "", emoji: "" },
    contact_email: "",
    contact_link: "",
    music: { tracks: [] },
    interests: { general: "", music: "", movies: "", television: "", books: "", heroes: "" },
    details: { status: "", here_for: "", hometown: "", zodiac: "", smoke_drink: "", children: "", education: "", occupation: "" },
    about_me: "",
    who_meet: "",
    blog: [],
    friends_count: "",
    top_count: 8,
    top: [],
    theme: Object.assign({}, THEMES.classique),
    effects: { sparkles: false, snow: false, glitter_name: false, marquee: "", show_views: true },
  };

  const DEMO = {
    site_name: "monespace",
    lang: "fr",
    name: "Ton pseudo",
    headline: "« La vie c'est comme un MP3, faut savoir la remixer »",
    photo: "",
    gender: "Homme",
    age: "",
    city: "Ta ville",
    region: "Ta région",
    country: "France",
    online_now: true,
    mood: { text: "nostalgique", emoji: "😎" },
    contact_email: "",
    contact_link: "",
    music: { tracks: [
      { title: "Ton morceau", artist: "Toi", type: "mp3", src: "" },
    ] },
    interests: {
      general: "Les layouts à paillettes, les soirées entre potes, le web d'avant",
      music: "Tout ce qui passait sur MSN en 2006",
      movies: "Tes films préférés ici",
      television: "Tes séries préférées ici",
      books: "",
      heroes: "Tom, mon premier ami 😉",
    },
    details: { status: "", here_for: "Amis, Réseau", hometown: "", zodiac: "", smoke_drink: "", children: "", education: "", occupation: "" },
    about_me: "<b>Bienvenue sur mon espace !</b><br><br>Ici tout est personnalisable comme à l'époque : couleurs, fond, musique, et même le <i>code</i>.<br><br><center><marquee scrollamount=\"4\" style=\"width:80%\">★ merci pour l'add ★</marquee></center>",
    who_meet: "Tous ceux qui se souviennent du Top 8 et des layouts à paillettes.",
    blog: [
      { title: "Premier article !", date: "2026-12-16", body: "Mon profil est en ligne. Laissez un com' ! ✨" },
    ],
    friends_count: "147",
    top_count: 8,
    top: [
      { name: "Tom", photo: "", link: "" },
      { name: "Ami 1", photo: "", link: "" },
      { name: "Ami 2", photo: "", link: "" },
      { name: "Ami 3", photo: "", link: "" },
      { name: "Ami 4", photo: "", link: "" },
      { name: "Ami 5", photo: "", link: "" },
      { name: "Ami 6", photo: "", link: "" },
      { name: "Ami 7", photo: "", link: "" },
    ],
    theme: Object.assign({}, THEMES.classique),
    effects: { sparkles: true, snow: false, glitter_name: false, marquee: "", show_views: true },
  };

  const DEMO_COMMENTS = [
    { id: 2, author: "Un pote", link: null, avatar: null, body: "<b>trop stylé le profil</b> mais change la musique 😂", created_at: "2026-12-16T18:20:00Z" },
    { id: 1, author: "Tom", link: null, avatar: null, body: "Thanks for the add! <font color=\"#ff6600\">★</font>", created_at: "2026-12-15T09:05:00Z" },
  ];

  // Fusion profonde : complète un profil sauvegardé avec les champs manquants
  function merge(base, over) {
    if (Array.isArray(base)) return Array.isArray(over) ? over : base;
    if (base && typeof base === "object") {
      const out = {};
      const src = over && typeof over === "object" && !Array.isArray(over) ? over : {};
      for (const k of Object.keys(base)) out[k] = merge(base[k], src[k]);
      for (const k of Object.keys(src)) if (!(k in out)) out[k] = src[k];
      return out;
    }
    return over === undefined || over === null ? base : over;
  }

  window.SPACE_DEFAULTS = { THEMES, EMPTY, DEMO, DEMO_COMMENTS, merge };
})();
