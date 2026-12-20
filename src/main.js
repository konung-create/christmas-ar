import * as T from "three";
import { createModel } from "./model.js";

const $ = (s) => document.querySelector(s);
const video = $("video"),
  stage = $("#stage"),
  status = $("#status"),
  diag = $("#diag"),
  info = $("output");
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(42, 1, 0.01, 100);
const renderer = new T.WebGLRenderer({
  alpha: true,
  antialias: false,
  powerPreference: "low-power",
});
stage.append(renderer.domElement);
const anchor = new T.Group(),
  model = createModel();
scene.add(anchor, new T.HemisphereLight(0xfffaff, 0x95b5e1, 1.5));
anchor.add(model.root);
const key = new T.DirectionalLight(0xfff4dd, 1.86);
key.position.set(-2, 4, 5);
scene.add(key);
const rim = new T.DirectionalLight(0x71d6ff, 1.52);
rim.position.set(3, 2, -3);
scene.add(rim);
let session = null,
  frames = 0,
  stamp = 0,
  last = -100,
  day = "";
const dateFormat = new Intl.DateTimeFormat("ru", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
import { Story, Midnight, levels, cast, effects } from "./show.js";

const labels = [...cast, ...effects];
const story = new Story(),
  midnight = new Midnight();
const music = new Audio();
music.preload = "none";
music.src = "./grieg.ogg";
music.volume = 0.56;
let musicWanted = false,
  playId = 0;
function silence() {
  playId++;
  musicWanted = false;
  music.pause();
  $("#music").textContent = "▶ Слушать";
}
function playMusic(restart = true) {
  const token = ++playId;
  if (restart) music.currentTime = 0;
  musicWanted = true;
  music.muted = false;
  music
    .play()
    .then(() => {
      if (playId === token) $("#music").textContent = "Ⅱ Остановить";
    })
    .catch(() => {
      if (playId !== token) return;
      silence();
      $("#music").textContent = "Повторить запуск звука";
    });
}
music.onended = silence;
$("#music").onclick = () => (musicWanted ? silence() : playMusic());
$("#sound").onchange = () => {
  if (!$("#sound").checked) silence();
  else if (story.mode === "party") playMusic();
};
function party() {
  story.party();
  if ($("#sound").checked && anchor.visible) playMusic();
}
function run(action) {
  silence();
  if (action === "party") party();
  else if (action === "intro") story.reset(true);
  else if (action === "clock") story.reset(false);
  else story.call(action);
  panel(null);
}
function panel(name) {
  const open = name && ($("#panel").hidden || $("#" + name).hidden);
  $("#panel").hidden = !open;
  $("#panel").classList.toggle("book", name === "book");
  for (const [key, btn] of [
    ["options", "settings"],
    ["book", "magic"],
  ]) {
    $("#" + key).hidden = key !== name;
    $("#" + btn).setAttribute("aria-expanded", String(!!open && key === name));
  }
}
$("#settings").onclick = () => panel("options");
$("#magic").onclick = () => panel("book");
$("#close").onclick = $("#stage").onclick = () => panel(null);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") panel(null);
});
$("#party").onclick = () => run("party");
$("#intro").onclick = () => run("intro");
$("#quiet").onclick = () => run("clock");
labels.forEach((name, id) => {
  const button = document.createElement("button");
  button.textContent = name;
  button.onclick = () => run(id);
  $(id < 6 ? "#cast" : "#effects").append(button);
});
const settingKeys = ["level", "scale", "orientation", "sound"];
function settings() {
  $("#percent").textContent = $("#scale").value + "%";
  $("#tip").textContent =
    $("#orientation").value === "floor"
      ? "Положите маркер надписью к себе. Смотрите немного сверху, держа весь лист в кадре."
      : "Направьте камеру на весь квадрат.";
  resize();
}
for (const key of settingKeys) {
  const input = $("#" + key);
  try {
    const saved = localStorage.getItem("winter:" + key);
    if (saved !== null) {
      if (key === "sound") input.checked = saved === "true";
      else if (
        key === "scale" ||
        [...input.options].some((o) => o.value === saved)
      )
        input.value = saved;
    }
  } catch {}
  input.addEventListener("input", () => {
    try {
      localStorage.setItem(
        "winter:" + key,
        key === "sound" ? input.checked : input.value,
      );
    } catch {}
    settings();
  });
}
settings();

function resize() {
  const w = stage.clientWidth,
    h = stage.clientHeight;
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      1.5,
      Math.sqrt(levels[+$("#level").value].pixels / (w * h)),
    ),
  );
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const tracker = session?.controller;
  if (tracker) {
    const p = tracker.getProjectionMatrix();
    const cover = Math.min(
      1,
      tracker.inputWidth / tracker.inputHeight / camera.aspect,
    );
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(cover / p[5]));
    camera.near = p[14] / (p[10] - 1);
    camera.far = p[14] / (p[10] + 1);
    camera.position.set(0, 0, 0);
  } else {
    camera.near = 0.01;
    camera.far = 100;
    camera.fov = 42;
    const wide = h <= 530;
    const diameter = Math.min(
      w * (wide ? 0.44 : 0.87),
      h * (wide ? 0.78 : h < 710 ? 0.425 : 0.449),
      540,
    );
    const span = (1.13 * h) / diameter;
    camera.position.set(
      wide ? ((0.22 * w) / h) * span : 0,
      wide ? 0 : -0.035 * span,
      0.16 + span / (2 * Math.tan((Math.PI * 42) / 360)),
    );
  }
  camera.updateProjectionMatrix();
}
function visible(found) {
  anchor.visible = found;
  if (!found && musicWanted) {
    playId++;
    music.pause();
  }
  if (found) {
    if (musicWanted) playMusic(false);
    else if (story.mode === "party" && story.age === 0 && $("#sound").checked)
      playMusic();
  }
  status.textContent = found ? "Маркер распознан" : "Наведите камеру на маркер";
  stage.dataset.tracking = found ? "found" : "search";
  stage.dispatchEvent(new CustomEvent(found ? "targetfound" : "targetlost"));
}
function release(stream) {
  stream?.getTracks().forEach((track) => track.stop());
}
function stop(message = "Часы без камеры") {
  silence();
  story.reset(false);
  model.clear();
  panel(null);
  const old = session;
  session = null;
  old?.abort.abort();
  release(old?.stream);
  video.srcObject = null;
  old?.controller?.dispose();
  old?.controller?.worker?.terminate();
  document.body.classList.remove("ar");
  anchor.matrixAutoUpdate = true;
  anchor.matrix.identity();
  anchor.visible = true;
  stage.dataset.tracking = "off";
  stage.dataset.mode = "clock";
  status.textContent = message;
  $("#toggle span").textContent = "Включить камеру";
  resize();
}
async function start() {
  if (!navigator.mediaDevices?.getUserMedia)
    return stop("Для камеры нужен HTTPS или localhost");
  silence();
  panel(null);
  story.reset(true);
  const current = (session = { abort: new AbortController() });
  document.body.classList.add("ar");
  $("#toggle span").textContent = "Остановить камеру";
  status.textContent = "Разрешите доступ к камере";
  stage.dataset.tracking = "loading";
  anchor.visible = false;
  anchor.matrixAutoUpdate = false;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 640 },
        height: { ideal: 480 },
        frameRate: { ideal: 24, max: 30 },
      },
    });
    if (session !== current) return release(stream);
    current.stream = video.srcObject = stream;
    stream.getVideoTracks()[0].onended = () => {
      if (current === session) stop("Камера отключена");
    };
    status.textContent = "Подготовка распознавания…";
    await video.play();
    const { connect } = await import("./tracking.js");
    if (current !== session) return;
    await connect(current, video, anchor, visible);
    if (current !== session) return;
    resize();
    visible(false);
  } catch (e) {
    if (session !== current) return;
    console.warn(e);
    stop(
      {
        NotAllowedError: "Нет разрешения на камеру",
        NotFoundError: "Камера не найдена",
        NotReadableError: "Камера занята",
      }[e.name] || "Ошибка запуска AR. Проверьте WebGL и загрузку маркера.",
    );
  }
}
$("#toggle").onclick = () => (session ? stop() : start());
diag.onclick = () => {
  info.hidden = !info.hidden;
  diag.setAttribute("aria-pressed", String(!info.hidden));
  frames = 0;
  stamp = performance.now();
};
window.addEventListener("resize", resize);
video.onresize = () => {
  const c = session?.controller;
  if (
    c &&
    (c.inputWidth !== video.videoWidth || c.inputHeight !== video.videoHeight)
  )
    stop("Формат изменился. Запустите камеру снова.");
};
window.addEventListener("pagehide", () => stop());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    silence();
    if (session) stop();
  }
});
stop();
renderer.setAnimationLoop((t) => {
  if (t - last < 32) return;
  const dt = Math.min(0.25, (t - last) * 0.001);
  last = t;
  const now = new Date();
  if (day !== now.toDateString()) {
    day = now.toDateString();
    $("#date").textContent = dateFormat.format(now);
  }
  if (midnight.check(now) && story.mode !== "party" && !document.hidden)
    party();
  if (anchor.visible && !document.hidden) {
    const prev = story.mode;
    story.advance(dt);
    if (prev === "party" && story.mode !== "party") silence();
    const floor = !!session && $("#orientation").value === "floor";
    const scale = session ? $("#scale").value / 100 : 1;
    model.update(now, story, +$("#level").value, floor, scale, dt);
    const label = labels[story.id];
    if (label || session || stage.dataset.mode !== "clock") {
      const msg = label
        ? (story.mode === "party" ? "Праздник · " : "") + label
        : session
          ? "Маркер распознан"
          : "Часы без камеры";
      if (status.textContent !== msg) status.textContent = msg;
    }
    if (stage.dataset.mode !== story.mode) stage.dataset.mode = story.mode;
  }
  renderer.render(scene, camera);
  if (info.hidden) return;
  frames++;
  if (t - stamp >= 1000) {
    info.textContent =
      Math.round((1000 * frames) / (t - stamp)) +
      " FPS · " +
      stage.dataset.tracking +
      " · " +
      now.toLocaleTimeString("ru") +
      "\nКамера " +
      video.videoWidth +
      "×" +
      video.videoHeight +
      " · " +
      renderer.info.render.triangles +
      " треуг. · " +
      renderer.info.render.calls +
      " выз.";
    stamp = t;
    frames = 0;
  }
});
