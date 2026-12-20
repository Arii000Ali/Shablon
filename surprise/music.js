// Одна песня на всех страницах сайта.
// Положите mp3 рядом с HTML-файлами и впишите его имя ниже.
(function () {
  var SRC = "song.mp3";
  var KEY = "birthday-music";

  var audio = new Audio(SRC);
  audio.loop = true;
  audio.preload = "auto";

  // Состояние с прошлой страницы: позиция, играла ли музыка, громкость
  var state = { time: 0, playing: true, volume: 0.5 };
  try {
    var saved = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (saved) state = Object.assign(state, saved);
  } catch (_) {}
  audio.volume = state.volume;

  function save() {
    try {
      sessionStorage.setItem(KEY, JSON.stringify({
        time: audio.currentTime,
        playing: state.playing,
        volume: audio.volume
      }));
    } catch (_) {}
  }

  // Панель управления: кнопка + громкость
  var box = document.createElement("div");
  box.style.cssText =
    "position:fixed;bottom:max(10px,env(safe-area-inset-bottom));right:max(10px,env(safe-area-inset-right));" +
    "z-index:9999;display:flex;align-items:center;gap:8px;padding:4px 10px;" +
    "background:rgba(255,255,255,.85);border-radius:50px;box-shadow:0 2px 10px rgba(0,0,0,.25);";

  var btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "▶️";
  btn.setAttribute("aria-label", "Включить музыку");
  btn.style.cssText =
    "background:none;border:none;font-size:1.5rem;line-height:1;min-width:44px;min-height:44px;cursor:pointer;";

  var vol = document.createElement("input");
  vol.type = "range";
  vol.min = 0; vol.max = 1; vol.step = 0.1;
  vol.value = state.volume;
  vol.setAttribute("aria-label", "Громкость");
  vol.style.cssText = "width:90px;accent-color:#ff1493;";
  if (window.innerWidth <= 480) vol.style.display = "none";

  box.appendChild(btn);
  box.appendChild(vol);
  function mount() { document.body.appendChild(box); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);

  audio.addEventListener("play", function () {
    btn.textContent = "⏸️";
    btn.setAttribute("aria-label", "Поставить на паузу");
  });
  audio.addEventListener("pause", function () {
    btn.textContent = "▶️";
    btn.setAttribute("aria-label", "Включить музыку");
  });

  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (audio.paused) { state.playing = true; audio.play().catch(function () {}); }
    else { state.playing = false; audio.pause(); }
    save();
  });

  vol.addEventListener("input", function () {
    audio.volume = Number(vol.value);
    save();
  });

  // Продолжаем с того места, где песня остановилась на прошлой странице
  audio.addEventListener("loadedmetadata", function () {
    if (state.time && audio.duration) audio.currentTime = state.time % audio.duration;
  });

  // Автозапуск; если браузер не разрешил, включаем при первом касании
  function start() {
    if (state.playing === false) return;
    audio.play().catch(function () {
      var events = ["pointerdown", "keydown", "touchstart"];
      var unlock = function () {
        audio.play().catch(function () {});
        events.forEach(function (ev) { window.removeEventListener(ev, unlock); });
      };
      events.forEach(function (ev) { window.addEventListener(ev, unlock); });
    });
  }
  start();

  setInterval(save, 1000);
  window.addEventListener("pagehide", save);
})();