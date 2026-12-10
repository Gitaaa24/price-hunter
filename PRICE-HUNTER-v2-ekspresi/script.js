(() => {
  "use strict";

  const STORAGE_KEY = "price_hunter_save_v3";

  const CHAR_PATH = {
    hero: "assets/characters/main-character",
    tono: "assets/characters/tono",
    rani: "assets/characters/rani",
    genie: "assets/characters/genie"
  };

  const MOOD_LABEL = {
    idle: "Santai",
    happy: "Senang",
    confused: "Bingung",
    surprised: "Kaget",
    angry: "Kesal"
  };

  const EXPR_LIST = ["happy", "confused", "surprised", "angry"];

  function charSprite(id, expr = "idle") {
    return `${CHAR_PATH[id]}/${expr}.png`;
  }

  function playSfx(name) {
    if (window.OpenverseSFX) window.OpenverseSFX.play(name);
  }

  // Pasang gambar ekspresi + pemicu animasi emosi sesuai mood
  function setExpression(imgEl, charId, expr) {
    if (!imgEl) return;
    imgEl.src = charSprite(charId, expr);
    imgEl.classList.remove("anim-happy", "anim-angry", "anim-confused", "anim-surprised");
    void imgEl.offsetWidth; // paksa reflow agar animasi selalu berulang
    if (expr !== "idle") {
      imgEl.classList.add(`anim-${expr}`);
    }
  }

  // Naskah Dialog Cerita: seluruh 4 karakter bergantian menampilkan ekspresi (happy, confused, surprised, angry)
  const STORY_SCRIPT = [
    {
      speaker: "Petualang",
      portraitChar: "hero",
      portraitExpr: "confused",
      left: "hero",
      center: "tono",
      right: "rani",
      active: "left",
      bubbles: { left: "confused", center: "confused", right: "confused" },
      text: "Lho? Kenapa semua label harga di toko alat tulis ajaib ini berubah menjadi tanda tanya?!"
    },
    {
      speaker: "Tono",
      portraitChar: "tono",
      portraitExpr: "surprised",
      left: "hero",
      center: "tono",
      right: "rani",
      active: "center",
      bubbles: { left: "surprised", center: "surprised", right: "confused" },
      text: "Gawat! Aku mau beli buku tulis dan pensil untuk sekolah besok, tapi harganya hilang semua!"
    },
    {
      speaker: "Rani",
      portraitChar: "rani",
      portraitExpr: "angry",
      left: "hero",
      center: "tono",
      right: "rani",
      active: "right",
      bubbles: { left: "confused", center: "surprised", right: "angry" },
      text: "Tadi aku lihat asap ungu nakal di dekat meja kasir! Pasti ada yang sengaja mengerjai toko ini!"
    },
    {
      speaker: "Jin Penjaga Toko",
      portraitChar: "genie",
      portraitExpr: "happy",
      left: "hero",
      center: "tono",
      right: "genie",
      active: "right",
      bubbles: { left: "surprised", center: "surprised", right: "happy" },
      text: "Hahaha! Selamat datang, para pencari harga! Akulah Jin Penjaga Toko yang menyembunyikan semua harga barang!"
    },
    {
      speaker: "Tono",
      portraitChar: "tono",
      portraitExpr: "angry",
      left: "hero",
      center: "tono",
      right: "genie",
      active: "center",
      bubbles: { left: "angry", center: "angry", right: "happy" },
      text: "Hei Jin! Tidak lucu tahu! Bagaimana kami bisa belanja kalau tidak tahu harganya?!"
    },
    {
      speaker: "Petualang",
      portraitChar: "hero",
      portraitExpr: "angry",
      left: "hero",
      center: "rani",
      right: "genie",
      active: "left",
      bubbles: { left: "angry", center: "surprised", right: "surprised" },
      text: "Benar! Cepat kembalikan semua label harga alat tulisnya sekarang juga!"
    },
    {
      speaker: "Jin Penjaga Toko",
      portraitChar: "genie",
      portraitExpr: "surprised",
      left: "hero",
      center: "rani",
      right: "genie",
      active: "right",
      bubbles: { left: "confused", center: "confused", right: "surprised" },
      text: "Waduh, galak amat! Tenang... Aku akan mengembalikannya jika kamu bisa memecahkan minimal 3 harga barang memakai SPLDV!"
    },
    {
      speaker: "Rani",
      portraitChar: "rani",
      portraitExpr: "happy",
      left: "hero",
      center: "rani",
      right: "genie",
      active: "center",
      bubbles: { left: "happy", center: "happy", right: "confused" },
      text: "Asyik! Kalau pakai SPLDV pasti bisa! Aku dan Tono punya catatan belanja tadi untuk jadi petunjuk!"
    },
    {
      speaker: "Jin Penjaga Toko",
      portraitChar: "genie",
      portraitExpr: "angry",
      left: "hero",
      center: "tono",
      right: "genie",
      active: "right",
      bubbles: { left: "happy", center: "happy", right: "angry" },
      text: "Hmph! Jangan sombong dulu! Sebelum ke meja toko, coba selesaikan dulu latihan Kristal Biru dan Merah milikku!"
    },
    {
      speaker: "Petualang",
      portraitChar: "hero",
      portraitExpr: "happy",
      left: "hero",
      center: "tono",
      right: "genie",
      active: "left",
      bubbles: { left: "happy", center: "happy", right: "happy" },
      text: "Siap! Ayo kita taklukkan tantangan SPLDV dari Jin Penjaga Toko!"
    }
  ];

  // Tutorial SPLDV dengan reaksi Petualang & Jin pada tiap langkah
  const TUTORIAL_STEPS = [
    {
      heroExpr: "confused",
      genieExpr: "happy",
      moodLine: "Petualang tampak berpikir keras melihat petunjuk kristal, sementara Jin tersenyum usil.",
      html: `<strong>Langkah 1 — Buat Model Matematika:</strong><br/>
             Misalkan harga 1 Kristal Biru = <b>x</b> dan 1 Kristal Merah = <b>y</b>.<br/>
             Persamaan 1: <b>2x + y = 11.000</b><br/>
             Persamaan 2: <b>x + y = 7.000</b>`
    },
    {
      heroExpr: "surprised",
      genieExpr: "surprised",
      moodLine: "Aha! Petualang kaget karena ternyata variabel y bisa langsung dihilangkan!",
      html: `<strong>Langkah 2 — Eliminasi Variabel y:</strong><br/>
             Kurangkan Persamaan 1 dengan Persamaan 2:<br/>
             (2x + y) - (x + y) = 11.000 - 7.000<br/>
             <b>x = 4.000</b> (Harga 1 Kristal Biru adalah Rp 4.000!)`
    },
    {
      heroExpr: "happy",
      genieExpr: "confused",
      moodLine: "Petualang makin percaya diri, Jin mulai bingung melihat kecepatannya!",
      html: `<strong>Langkah 3 — Substitusi Nilai x:</strong><br/>
             Masukkan x = 4.000 ke Persamaan 2 (x + y = 7.000):<br/>
             4.000 + y = 7.000 → <b>y = 3.000</b><br/>
             (Harga 1 Kristal Merah adalah Rp 3.000!)`
    },
    {
      heroExpr: "happy",
      genieExpr: "angry",
      moodLine: "Jin menantangmu: jangan kira soal di meja toko semudah kristal latihan!",
      html: `<strong>Siap Berburu Harga!</strong><br/>
             Sekarang gunakan cara yang sama untuk menemukan harga <b>Buku Tulis, Pensil, Pulpen, Penghapus, dan Penggaris</b> di toko!`
    }
  ];

  // 5 Misi SPLDV (masing-masing didampingi Tono atau Rani)
  const MISSIONS = {
    buku: {
      id: "buku",
      friend: "tono",
      friendName: "Tono",
      title: "Misi Buku Tulis & Pensil",
      var1Key: "buku",
      var1Label: "Buku Tulis (Rp)",
      var1Answer: 5000,
      var2Key: "pensil",
      var2Label: "Pensil (Rp)",
      var2Answer: 2000,
      clue: "Tono membeli 2 Buku Tulis dan 1 Pensil seharga Rp 12.000. Rani membeli 1 Buku Tulis dan 1 Pensil seharga Rp 7.000. Berapa harga 1 Buku Tulis dan 1 Pensil?",
      hint: "2x + y = 12.000 dan x + y = 7.000. Kurangkan keduanya: x = 5.000, lalu y = 7.000 - 5.000."
    },
    pensil: {
      id: "pensil",
      friend: "tono",
      friendName: "Tono",
      title: "Misi Pensil & Penghapus",
      var1Key: "pensil",
      var1Label: "Pensil (Rp)",
      var1Answer: 2000,
      var2Key: "penghapus",
      var2Label: "Penghapus (Rp)",
      var2Answer: 1500,
      clue: "Di kasir tercatat 3 Pensil + 1 Penghapus = Rp 7.500, sedangkan 1 Pensil + 1 Penghapus = Rp 3.500. Berapa harga 1 Pensil dan 1 Penghapus?",
      hint: "3x + y = 7.500 dan x + y = 3.500. Selisihnya: 2x = 4.000 → x = 2.000."
    },
    pulpen: {
      id: "pulpen",
      friend: "rani",
      friendName: "Rani",
      title: "Misi Pulpen & Buku Tulis",
      var1Key: "pulpen",
      var1Label: "Pulpen (Rp)",
      var1Answer: 4000,
      var2Key: "buku",
      var2Label: "Buku Tulis (Rp)",
      var2Answer: 5000,
      clue: "2 Pulpen + 1 Buku Tulis = Rp 13.000, sedangkan 1 Pulpen + 1 Buku Tulis = Rp 9.000. Berapa harga 1 Pulpen dan 1 Buku Tulis?",
      hint: "(2x + y) - (x + y) = 13.000 - 9.000 → x = 4.000."
    },
    penghapus: {
      id: "penghapus",
      friend: "rani",
      friendName: "Rani",
      title: "Misi Penghapus & Penggaris",
      var1Key: "penghapus",
      var1Label: "Penghapus (Rp)",
      var1Answer: 1500,
      var2Key: "penggaris",
      var2Label: "Penggaris (Rp)",
      var2Answer: 3000,
      clue: "2 Penghapus + 1 Penggaris = Rp 6.000, sedangkan 1 Penghapus + 1 Penggaris = Rp 4.500. Berapa harga 1 Penghapus dan 1 Penggaris?",
      hint: "Kurangkan kedua persamaan: x = 6.000 - 4.500 = 1.500, lalu y = 4.500 - 1.500."
    },
    penggaris: {
      id: "penggaris",
      friend: "rani",
      friendName: "Rani",
      title: "Misi Penggaris & Pulpen",
      var1Key: "penggaris",
      var1Label: "Penggaris (Rp)",
      var1Answer: 3000,
      var2Key: "pulpen",
      var2Label: "Pulpen (Rp)",
      var2Answer: 4000,
      clue: "2 Penggaris + 1 Pulpen = Rp 10.000, sedangkan 1 Penggaris + 1 Pulpen = Rp 7.000. Berapa harga 1 Penggaris dan 1 Pulpen?",
      hint: "(2x + y) - (x + y) = 10.000 - 7.000 → x = 3.000."
    }
  };

  let state = {
    storyIndex: 0,
    tutorialIndex: 0,
    selectedItem: "buku",
    solvedItems: {},
    wrongStreak: 0,
    mainQuestShown: false,
    bonusQuestShown: false
  };

  const screens = {
    menu: document.getElementById("screen-menu"),
    story: document.getElementById("screen-story"),
    tutorial: document.getElementById("screen-tutorial"),
    store: document.getElementById("screen-store")
  };

  const els = {
    menuHeroReact: document.getElementById("menu-hero-reaction"),
    menuGenieReact: document.getElementById("menu-genie-reaction"),
    btnStart: document.getElementById("btn-start-game"),
    btnContinue: document.getElementById("btn-continue-game"),
    btnReset: document.getElementById("btn-reset-save"),
    btnSkipStory: document.getElementById("btn-skip-story"),
    btnPrevDlg: document.getElementById("btn-prev-dialogue"),
    btnNextDlg: document.getElementById("btn-next-dialogue"),
    stageLeft: document.getElementById("stage-char-left"),
    stageCenter: document.getElementById("stage-char-center"),
    stageRight: document.getElementById("stage-char-right"),
    bubbleLeft: document.getElementById("bubble-left"),
    bubbleCenter: document.getElementById("bubble-center"),
    bubbleRight: document.getElementById("bubble-right"),
    bubbleImgLeft: document.getElementById("bubble-img-left"),
    bubbleImgCenter: document.getElementById("bubble-img-center"),
    bubbleImgRight: document.getElementById("bubble-img-right"),
    dlgPortrait: document.getElementById("dialogue-portrait"),
    dlgMoodTag: document.getElementById("dialogue-mood-tag"),
    speakerName: document.getElementById("speaker-name"),
    dlgProgress: document.getElementById("dialogue-progress"),
    dlgText: document.getElementById("dialogue-text"),
    tutHeroExpr: document.getElementById("tutorial-hero-expr"),
    tutGenieExpr: document.getElementById("tutorial-genie-expr"),
    tutMoodLine: document.getElementById("tutorial-mood-line"),
    tutStepBox: document.getElementById("tutorial-step-box"),
    tutIndicator: document.getElementById("tutorial-step-indicator"),
    btnTutPrev: document.getElementById("btn-tut-prev"),
    btnTutNext: document.getElementById("btn-tut-next"),
    btnBackMenu: document.getElementById("btn-back-menu"),
    btnOpenTut: document.getElementById("btn-open-tutorial"),
    hudMain: document.getElementById("hud-main-progress"),
    hudBonus: document.getElementById("hud-bonus-progress"),
    storyMainCount: document.getElementById("story-main-count"),
    storyBonusCount: document.getElementById("story-bonus-count"),
    storeHeroExpr: document.getElementById("store-hero-expr"),
    storeFriendExpr: document.getElementById("store-friend-expr"),
    storeFriendName: document.getElementById("store-friend-name"),
    storeGenieExpr: document.getElementById("store-genie-expr"),
    quoteHero: document.getElementById("quote-hero"),
    quoteFriend: document.getElementById("quote-friend"),
    quoteGenie: document.getElementById("quote-genie"),
    missionBadge: document.getElementById("mission-badge"),
    missionClue: document.getElementById("mission-clue"),
    missionHint: document.getElementById("mission-hint"),
    btnShowHint: document.getElementById("btn-show-hint"),
    feedbackMsg: document.getElementById("feedback-msg"),
    answerForm: document.getElementById("answer-form"),
    labelVar1: document.getElementById("label-var1"),
    labelVar2: document.getElementById("label-var2"),
    inputVar1: document.getElementById("input-var1"),
    inputVar2: document.getElementById("input-var2"),
    modal: document.getElementById("victory-modal"),
    modalHeroImg: document.getElementById("modal-hero-img"),
    modalTonoImg: document.getElementById("modal-tono-img"),
    modalRaniImg: document.getElementById("modal-rani-img"),
    modalGenieImg: document.getElementById("modal-genie-img"),
    modalBadge: document.getElementById("modal-badge"),
    modalTitle: document.getElementById("modal-title"),
    modalDesc: document.getElementById("modal-desc"),
    btnModalContinue: document.getElementById("btn-modal-continue"),
    btnModalRestart: document.getElementById("btn-modal-restart")
  };

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        state = { ...state, ...JSON.parse(raw) };
        els.btnContinue.classList.remove("hidden");
        els.btnReset.classList.remove("hidden");
      }
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function showScreen(name) {
    Object.values(screens).forEach((s) => s.classList.remove("active"));
    screens[name].classList.add("active");
    if (name === "story") renderStory();
    if (name === "tutorial") renderTutorial();
    if (name === "store") renderStore("select");
  }

  function updateStoreReactions(moodMode) {
    const m = MISSIONS[state.selectedItem];
    const friendId = m.friend;
    const isSolved = state.solvedItems[m.var1Key] !== undefined && state.solvedItems[m.var2Key] !== undefined;
    const totalFound = Object.keys(state.solvedItems).length;
    els.storeFriendName.textContent = m.friendName;

    if (moodMode === "correct") {
      setExpression(els.storeHeroExpr, "hero", "happy");
      setExpression(els.storeFriendExpr, friendId, "happy");
      setExpression(els.storeGenieExpr, "genie", totalFound >= 3 ? "angry" : "surprised");
      els.quoteHero.textContent = "Yes! Perhitunganku tepat!";
      els.quoteFriend.textContent = "Hore! Harganya ketemu!";
      els.quoteGenie.textContent = totalFound >= 3 ? "Gawat! Sihirku mulai kalah!" : "Hah?! Kok bisa benar?!";
    } else if (moodMode === "wrong") {
      if (state.wrongStreak >= 2) {
        setExpression(els.storeHeroExpr, "hero", "angry");
        setExpression(els.storeFriendExpr, friendId, "surprised");
        setExpression(els.storeGenieExpr, "genie", "angry");
        els.quoteHero.textContent = "Aduh, aku harus lebih teliti!";
        els.quoteFriend.textContent = "Jangan menyerah, cek lagi!";
        els.quoteGenie.textContent = "Salah lagi! Periksa eliminasimu!";
      } else {
        setExpression(els.storeHeroExpr, "hero", "confused");
        setExpression(els.storeFriendExpr, friendId, "confused");
        setExpression(els.storeGenieExpr, "genie", "happy");
        els.quoteHero.textContent = "Hmm, mana yang keliru ya?";
        els.quoteFriend.textContent = "Kayaknya angkanya belum pas...";
        els.quoteGenie.textContent = "Hahaha! Tebakanmu meleset!";
      }
    } else if (moodMode === "hint") {
      setExpression(els.storeHeroExpr, "hero", "surprised");
      setExpression(els.storeFriendExpr, friendId, "happy");
      setExpression(els.storeGenieExpr, "genie", "angry");
      els.quoteHero.textContent = "Oh! Begitu cara eliminasinya!";
      els.quoteFriend.textContent = "Nah, sekarang makin jelas!";
      els.quoteGenie.textContent = "Hei! Jangan intip petunjuk terus!";
    } else if (moodMode === "typing") {
      setExpression(els.storeHeroExpr, "hero", "confused");
      setExpression(els.storeFriendExpr, friendId, "surprised");
      setExpression(els.storeGenieExpr, "genie", "confused");
      els.quoteHero.textContent = "Sebentar, aku hitung dulu...";
      els.quoteFriend.textContent = "Wah, cepat sekali menghitung!";
      els.quoteGenie.textContent = "Hmm... yakin dengan angka itu?";
    } else if (isSolved) {
      setExpression(els.storeHeroExpr, "hero", "happy");
      setExpression(els.storeFriendExpr, friendId, "happy");
      setExpression(els.storeGenieExpr, "genie", "surprised");
      els.quoteHero.textContent = "Misi ini sudah beres!";
      els.quoteFriend.textContent = "Terima kasih sudah membantu!";
      els.quoteGenie.textContent = "Coba pilih barang lain deh!";
    } else {
      setExpression(els.storeHeroExpr, "hero", "confused");
      setExpression(els.storeFriendExpr, friendId, "confused");
      setExpression(els.storeGenieExpr, "genie", "happy");
      els.quoteHero.textContent = "Berapa ya harga barang ini?";
      els.quoteFriend.textContent = "Ayo bantu aku hitung SPLDV-nya!";
      els.quoteGenie.textContent = "Hihi, coba pecahkan soal ini!";
    }
  }

  function renderStory() {
    const line = STORY_SCRIPT[state.storyIndex];
    els.speakerName.textContent = line.speaker;
    els.dlgText.textContent = line.text;
    els.dlgProgress.textContent = `${state.storyIndex + 1} / ${STORY_SCRIPT.length}`;

    setExpression(els.dlgPortrait, line.portraitChar, line.portraitExpr);
    els.dlgMoodTag.textContent = MOOD_LABEL[line.portraitExpr] || "Santai";

    const slots = [
      { el: els.stageLeft, bubble: els.bubbleLeft, bImg: els.bubbleImgLeft, char: line.left, key: "left" },
      { el: els.stageCenter, bubble: els.bubbleCenter, bImg: els.bubbleImgCenter, char: line.center, key: "center" },
      { el: els.stageRight, bubble: els.bubbleRight, bImg: els.bubbleImgRight, char: line.right, key: "right" }
    ];

    slots.forEach(({ el, bubble, bImg, char, key }) => {
      if (!char) {
        el.classList.add("hidden");
        bubble.classList.add("hidden");
      } else {
        el.classList.remove("hidden");
        el.src = charSprite(char, "idle");
        el.classList.toggle("speaking", line.active === key);
        el.classList.toggle("inactive", line.active !== key);

        const expr = line.bubbles && line.bubbles[key];
        if (expr) {
          bubble.classList.remove("hidden");
          setExpression(bImg, char, expr);
        } else {
          bubble.classList.add("hidden");
        }
      }
    });

    els.btnPrevDlg.disabled = state.storyIndex === 0;
    els.btnNextDlg.textContent =
      state.storyIndex === STORY_SCRIPT.length - 1 ? "Mulai Tutorial" : "Lanjut";

    updateProgressCounters();
  }

  function renderTutorial() {
    const step = TUTORIAL_STEPS[state.tutorialIndex];
    setExpression(els.tutHeroExpr, "hero", step.heroExpr);
    setExpression(els.tutGenieExpr, "genie", step.genieExpr);
    els.tutMoodLine.textContent = step.moodLine;
    els.tutStepBox.innerHTML = step.html;
    els.tutIndicator.textContent = `Langkah ${state.tutorialIndex + 1} / ${TUTORIAL_STEPS.length}`;
    els.btnTutPrev.disabled = state.tutorialIndex === 0;
    els.btnTutNext.textContent =
      state.tutorialIndex === TUTORIAL_STEPS.length - 1 ? "Masuk ke Toko" : "Lanjut";
  }

  function formatRupiah(num) {
    return "Rp " + Number(num).toLocaleString("id-ID");
  }

  function updateProgressCounters() {
    const foundCount = Object.keys(state.solvedItems).length;
    const mainCount = Math.min(3, foundCount);
    els.hudMain.textContent = mainCount;
    els.hudBonus.textContent = foundCount;
    els.storyMainCount.textContent = mainCount;
    els.storyBonusCount.textContent = foundCount;
  }

  function renderStore(moodMode = "select") {
    updateProgressCounters();

    document.querySelectorAll(".item-slot").forEach((btn) => {
      const key = btn.dataset.item;
      const isSolved = state.solvedItems[key] !== undefined;
      btn.classList.toggle("selected", key === state.selectedItem);
      btn.classList.toggle("solved", isSolved);
      const priceEl = document.getElementById(`price-${key}`);
      if (priceEl) {
        priceEl.textContent = isSolved ? formatRupiah(state.solvedItems[key]) : "Rp ????";
      }
    });

    const m = MISSIONS[state.selectedItem];
    els.missionBadge.textContent = m.title;
    els.missionClue.textContent = m.clue;
    els.missionHint.textContent = m.hint;
    els.missionHint.classList.add("hidden");
    els.labelVar1.textContent = m.var1Label;
    els.labelVar2.textContent = m.var2Label;
    els.inputVar1.value = state.solvedItems[m.var1Key] || "";
    els.inputVar2.value = state.solvedItems[m.var2Key] || "";

    if (moodMode !== "correct") {
      els.feedbackMsg.textContent = "";
      els.feedbackMsg.className = "feedback-msg";
    }
    updateStoreReactions(moodMode);
  }

  function checkVictoryMilestones() {
    const total = Object.keys(state.solvedItems).length;
    if (total >= 3 && !state.mainQuestShown) {
      state.mainQuestShown = true;
      saveState();
      openModal(
        "MISI UTAMA SELESAI (3/3)",
        "Kamu Berhasil Mengalahkan Tantangan Jin!",
        "Luar biasa! Kamu sudah menemukan 3 harga barang menggunakan SPLDV. Mau lanjutkan memecahkan sisa barang untuk Misi Bonus 5/5?",
        { hero: "happy", tono: "happy", rani: "happy", genie: "surprised" }
      );
    } else if (total >= 5 && !state.bonusQuestShown) {
      state.bonusQuestShown = true;
      saveState();
      openModal(
        "MISI BONUS SEMPURNA (5/5)",
        "Master Price Hunter!",
        "Semua 5 harga alat tulis berhasil dikembalikan! Tono, Rani, dan Jin Toko ikut mengapresiasi kehebatan SPLDV-mu.",
        { hero: "happy", tono: "happy", rani: "happy", genie: "happy" }
      );
    }
  }

  function openModal(badge, title, desc, moods) {
    els.modalBadge.textContent = badge;
    els.modalTitle.textContent = title;
    els.modalDesc.textContent = desc;
    setExpression(els.modalHeroImg, "hero", moods.hero);
    setExpression(els.modalTonoImg, "tono", moods.tono);
    setExpression(els.modalRaniImg, "rani", moods.rani);
    setExpression(els.modalGenieImg, "genie", moods.genie);
    els.modal.classList.remove("hidden");
    playSfx("victory");
  }

  // Interaksi lucu di Main Menu: klik gelembung ekspresi untuk berganti emosi
  let menuHeroIdx = 0;
  let menuGenieIdx = 0;
  if (els.menuHeroReact) {
    els.menuHeroReact.addEventListener("click", () => {
      menuHeroIdx = (menuHeroIdx + 1) % EXPR_LIST.length;
      setExpression(els.menuHeroReact, "hero", EXPR_LIST[menuHeroIdx]);
      playSfx("dialogue");
    });
  }
  if (els.menuGenieReact) {
    els.menuGenieReact.addEventListener("click", () => {
      menuGenieIdx = (menuGenieIdx + 1) % EXPR_LIST.length;
      setExpression(els.menuGenieReact, "genie", EXPR_LIST[menuGenieIdx]);
      playSfx("dialogue");
    });
  }

  els.btnStart.addEventListener("click", () => {
    playSfx("click");
    state.storyIndex = 0;
    showScreen("story");
  });

  els.btnContinue.addEventListener("click", () => {
    playSfx("click");
    showScreen("store");
  });

  els.btnReset.addEventListener("click", () => {
    playSfx("click");
    localStorage.removeItem(STORAGE_KEY);
    state = {
      storyIndex: 0,
      tutorialIndex: 0,
      selectedItem: "buku",
      solvedItems: {},
      wrongStreak: 0,
      mainQuestShown: false,
      bonusQuestShown: false
    };
    els.btnContinue.classList.add("hidden");
    els.btnReset.classList.add("hidden");
    showScreen("story");
  });

  els.btnSkipStory.addEventListener("click", () => {
    playSfx("click");
    showScreen("store");
  });

  els.btnPrevDlg.addEventListener("click", () => {
    if (state.storyIndex > 0) {
      playSfx("dialogue");
      state.storyIndex--;
      renderStory();
    }
  });

  els.btnNextDlg.addEventListener("click", () => {
    playSfx("dialogue");
    if (state.storyIndex < STORY_SCRIPT.length - 1) {
      state.storyIndex++;
      renderStory();
    } else {
      state.tutorialIndex = 0;
      showScreen("tutorial");
    }
  });

  els.btnTutPrev.addEventListener("click", () => {
    if (state.tutorialIndex > 0) {
      playSfx("dialogue");
      state.tutorialIndex--;
      renderTutorial();
    }
  });

  els.btnTutNext.addEventListener("click", () => {
    playSfx("hint");
    if (state.tutorialIndex < TUTORIAL_STEPS.length - 1) {
      state.tutorialIndex++;
      renderTutorial();
    } else {
      showScreen("store");
    }
  });

  els.btnBackMenu.addEventListener("click", () => {
    playSfx("click");
    showScreen("menu");
  });

  els.btnOpenTut.addEventListener("click", () => {
    playSfx("hint");
    state.tutorialIndex = 0;
    showScreen("tutorial");
  });

  document.querySelectorAll(".item-slot").forEach((btn) => {
    btn.addEventListener("click", () => {
      playSfx("click");
      state.selectedItem = btn.dataset.item;
      state.wrongStreak = 0;
      renderStore("select");
    });
  });

  // Reaksi karakter saat pemain mulai mengetik tebakan
  [els.inputVar1, els.inputVar2].forEach((inp) => {
    inp.addEventListener("focus", () => updateStoreReactions("typing"));
  });

  els.btnShowHint.addEventListener("click", () => {
    playSfx("hint");
    els.missionHint.classList.toggle("hidden");
    updateStoreReactions("hint");
  });

  els.answerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const m = MISSIONS[state.selectedItem];
    const v1 = parseInt(els.inputVar1.value, 10);
    const v2 = parseInt(els.inputVar2.value, 10);

    if (v1 === m.var1Answer && v2 === m.var2Answer) {
      state.solvedItems[m.var1Key] = m.var1Answer;
      state.solvedItems[m.var2Key] = m.var2Answer;
      state.wrongStreak = 0;
      saveState();

      playSfx("correct");
      renderStore("correct");

      els.feedbackMsg.textContent = `Benar! Harga ${m.var1Label.split(" (")[0]} (${formatRupiah(v1)}) dan ${m.var2Label.split(" (")[0]} (${formatRupiah(v2)}) berhasil terungkap!`;
      els.feedbackMsg.className = "feedback-msg ok";

      checkVictoryMilestones();
    } else {
      state.wrongStreak++;
      playSfx("wrong");
      updateStoreReactions("wrong");
      els.feedbackMsg.textContent = "Hmm, tebakanmu belum tepat. Coba periksa kembali perhitungan eliminasi/substitusinya!";
      els.feedbackMsg.className = "feedback-msg err";
    }
  });

  els.btnModalContinue.addEventListener("click", () => {
    playSfx("click");
    els.modal.classList.add("hidden");
  });

  els.btnModalRestart.addEventListener("click", () => {
    els.modal.classList.add("hidden");
    els.btnReset.click();
  });

  // Inisialisasi Openverse SFX & tombol Mute/Unmute
  const btnToggleSfx = document.getElementById("btn-toggle-sfx");
  if (btnToggleSfx && window.OpenverseSFX) {
    window.OpenverseSFX.init().then(() => {
      console.info("[OpenverseSFX] Siap digunakan:", window.OpenverseSFX.getCredits());
    });
    btnToggleSfx.addEventListener("click", () => {
      const isMuted = window.OpenverseSFX.toggleMute();
      btnToggleSfx.textContent = isMuted ? "SFX: OFF" : "SFX: ON";
      btnToggleSfx.classList.toggle("muted", isMuted);
      if (!isMuted) playSfx("click");
    });
  }

  loadSave();
})();
