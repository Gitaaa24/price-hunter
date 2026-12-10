(() => {
  "use strict";

  const OPENVERSE_API = "https://api.openverse.org/v1/audio/";
  const CACHE_KEY = "price_hunter_openverse_sfx_v1";
  const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 jam agar hemat rate limit

  // Pemetaan event game -> query pencarian Openverse (CC0)
  const SFX_QUERIES = {
    click:    { q: "ui button click",      maxMs: 1500, vol: 0.45 },
    dialogue: { q: "pop blip",             maxMs: 1500, vol: 0.35 },
    hint:     { q: "magic chime sparkle",  maxMs: 3500, vol: 0.50 },
    correct:  { q: "success chime coin",   maxMs: 3500, vol: 0.60 },
    wrong:    { q: "error buzzer",         maxMs: 2500, vol: 0.50 },
    victory:  { q: "victory fanfare",      maxMs: 6000, vol: 0.65 }
  };

  let muted = false;
  let audioCtx = null;
  const loadedTracks = {}; // { name: { url, title, creator, license, attribution, vol } }

  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Fallback Web Audio API jika browser offline atau host audio eksternal gagal dimuat
  function playFallbackTone(name) {
    const ctx = getAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const playNote = (freq, start, dur, type = "triangle", gainVal = 0.14) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(gainVal, now + start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur);
    };

    switch (name) {
      case "click":
        playNote(680, 0, 0.06, "sine", 0.12);
        break;
      case "dialogue":
        playNote(520, 0, 0.05, "triangle", 0.10);
        break;
      case "hint":
        playNote(660, 0, 0.10, "sine", 0.12);
        playNote(880, 0.08, 0.16, "sine", 0.12);
        break;
      case "correct":
        playNote(523.25, 0, 0.10, "triangle", 0.16);
        playNote(659.25, 0.09, 0.10, "triangle", 0.16);
        playNote(783.99, 0.18, 0.22, "triangle", 0.16);
        break;
      case "wrong":
        playNote(240, 0, 0.14, "sawtooth", 0.12);
        playNote(180, 0.12, 0.20, "sawtooth", 0.12);
        break;
      case "victory":
        playNote(523.25, 0, 0.12, "triangle", 0.16);
        playNote(659.25, 0.11, 0.12, "triangle", 0.16);
        playNote(783.99, 0.22, 0.12, "triangle", 0.16);
        playNote(1046.5, 0.34, 0.35, "triangle", 0.18);
        break;
      default:
        playNote(600, 0, 0.06, "sine", 0.10);
    }
  }

  function isPlayableAudioUrl(url) {
    if (!url || typeof url !== "string") return false;
    return /\.(mp3|ogg|wav|m4a)(\?.*)?$/i.test(url) || url.includes("freesound") || url.includes("wikimedia");
  }

  function pickBestResult(results, maxMs) {
    if (!Array.isArray(results) || results.length === 0) return null;
    const playable = results.filter((r) => isPlayableAudioUrl(r.url));
    const pool = playable.length > 0 ? playable : results;

    // Prioritaskan durasi singkat sesuai maxMs
    const shortOnes = pool.filter((r) => typeof r.duration === "number" && r.duration > 50 && r.duration <= maxMs);
    if (shortOnes.length > 0) return shortOnes[0];

    // Jika tidak ada yang lebih pendek dari maxMs, ambil yang paling pendek durasinya
    return [...pool].sort((a, b) => (a.duration || 999999) - (b.duration || 999999))[0];
  }

  async function fetchFromOpenverse(name, cfg) {
    const params = new URLSearchParams({
      q: cfg.q,
      license: "cc0",
      page_size: "8"
    });

    const res = await fetch(`${OPENVERSE_API}?${params.toString()}`);
    if (!res.ok) throw new Error(`Openverse HTTP ${res.status}`);
    const data = await res.json();
    const best = pickBestResult(data.results, cfg.maxMs);
    if (!best || !best.url) return null;

    return {
      url: best.url,
      title: best.title || name,
      creator: best.creator || "Unknown",
      license: best.license || "cc0",
      attribution: best.attribution || "",
      vol: cfg.vol
    };
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return null;
      return parsed.tracks || null;
    } catch (_) {
      return null;
    }
  }

  function saveCache(tracks) {
    try {
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ timestamp: Date.now(), tracks })
      );
    } catch (_) {}
  }

  async function init() {
    const cached = loadCache();
    if (cached && Object.keys(cached).length > 0) {
      Object.assign(loadedTracks, cached);
      return loadedTracks;
    }

    const entries = Object.entries(SFX_QUERIES);
    await Promise.allSettled(
      entries.map(async ([name, cfg]) => {
        try {
          const track = await fetchFromOpenverse(name, cfg);
          if (track) loadedTracks[name] = track;
        } catch (err) {
          console.warn(`[OpenverseSFX] Gagal memuat "${name}", pakai fallback:`, err.message);
        }
      })
    );

    if (Object.keys(loadedTracks).length > 0) {
      saveCache(loadedTracks);
    }
    return loadedTracks;
  }

  function play(name) {
    if (muted) return;
    const track = loadedTracks[name];

    if (track && track.url) {
      try {
        const audio = new Audio(track.url);
        audio.volume = track.vol ?? 0.5;
        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => playFallbackTone(name));
        }
        return;
      } catch (_) {
        // Lanjut ke fallback
      }
    }
    playFallbackTone(name);
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function getCredits() {
    return Object.entries(loadedTracks).map(([key, t]) => ({
      event: key,
      title: t.title,
      creator: t.creator,
      license: t.license,
      attribution: t.attribution
    }));
  }

  window.OpenverseSFX = {
    init,
    play,
    toggleMute,
    isMuted,
    getCredits
  };
})();
