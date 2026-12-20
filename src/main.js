import { loadHome } from "./home-pack.js";
import { Quality, presets } from "./quality.js";
import * as T from "three";
import { createCinema } from "./cinema.js";
import { createModel } from "./model.js";

const $ = (s) => document.querySelector(s);
const video = $("video"),
  stage = $("#stage"),
  status = $("#status"),
  diag = $("#diag"),
  info = $("output");
const cinema = !new URLSearchParams(location.search).has("classic");
document.body.classList.toggle("cinematic", cinema);
for (const id of ["film", "cinemaNav", "edition"]) $("#" + id).hidden = !cinema;
$("#classicNav").hidden = cinema;
$("#toCinema").hidden = cinema;
$("#classic").onclick = () => (location.search = "?classic");
$("#toCinema").onclick = () => (location.href = location.pathname);
$("#browse").onclick = () => $("#clip").click();
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(42, 1, 0.01, 100);
const renderer = new T.WebGLRenderer({
  alpha: true,
  antialias: false,
  powerPreference: "low-power",
});
stage.append(renderer.domElement);
const canvas = renderer.domElement;
canvas.addEventListener("webglcontextlost", () =>
  window.reportFault("Потерян контекст WebGL"),
);
renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
  window.reportFault(
    "WebGL: " +
      (gl.getProgramInfoLog(program) ||
        gl.getShaderInfoLog(vertex) ||
        gl.getShaderInfoLog(fragment) ||
        "шейдер"),
  );
};
const area = { left: -0.94, right: 0.94, bottom: -0.94, top: 0.94 };
function viewport() {
  const h = stage.clientHeight,
    w = stage.clientWidth;
  const wide = h <= 530;
  area.right = wide
    ? (2 * $("footer").getBoundingClientRect().left) / w - 1.02
    : 0.94;
  area.bottom = wide
    ? -0.93
    : (2 * ($("footer").getBoundingClientRect().height + 24)) / h - 1;
  area.top = 1 - (2 * (info.hidden || wide ? 62 : Math.min(196, h * 0.28))) / h;
}
const modes = {
  intro: "вступление",
  manual: "вручную",
  random: "случайно",
  party: "шоу",
  clock: "часы",
  test: "тест",
};
$("#force").onclick = () => {
  run("test");
  model.clear();
};

const anchor = new T.Group(),
  model = cinema ? createCinema(video) : createModel();
$("#voice").onclick = () => model.media.greet();
$("#repeat").onclick = () => {
  model.media.rewind();
  model.clear();
};
if (cinema) {
  $("#force").textContent = "Повтор сцены";
  $("#force").onclick = () => model.clear();
  $("#date").hidden = true;
  $("#sound").closest("label").hidden = true;
}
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
import { Story, Midnight, scenes, levels, cast, effects } from "./show.js";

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
  if (session) session.pending = false;
  if (action === "test") story.force();
  else if (action === "party") party();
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
  $(id < cast.length ? "#cast" : "#effects").append(button);
});
const builtin = $("#builtin"),
  homeState = $("#homeState");
let homeRequest, homeTargets;
function preload() {
  homeState.textContent = "Загрузка домашних сцен…";
  homeRequest = loadHome()
    .then((bytes) => {
      homeState.textContent = "Готовы звезда, игрушка, часы и печатный маркер.";
      return bytes;
    })
    .catch(() => {
      homeState.textContent =
        "Пакет недоступен. Повтор при следующем запуске камеры.";
      homeRequest = null;
      return null;
    });
  return homeRequest;
}
preload();
let photos = null;
const file = $("#pack"),
  localState = $("#localState");
function lockPack(locked) {
  $("#packHint").hidden = !locked;
  builtin.disabled = $("#choose").disabled = $("#forget").disabled = locked;
}
$("#choose").onclick = () => file.click();
$("#forget").onclick = () => {
  photos = null;
  $("#forget").hidden = true;
  localState.textContent = "Свой пакет отключён.";
};
file.onchange = async () => {
  const selected = file.files[0];
  file.value = "";
  if (!selected || session) return;
  lockPack(true);
  $("#toggle").disabled = true;
  localState.textContent = "Проверка файла…";
  try {
    if (!/\.mind$/i.test(selected.name) || selected.size > 8388608)
      throw Error("File format");
    const { readPack } = await import("./tracking.js");
    photos = readPack(await selected.arrayBuffer());
    $("#forget").hidden = false;
    localState.textContent = "Включены три дополнительные цели.";
  } catch {
    localState.textContent =
      "Нужен .mind с тремя целями. " +
      (photos ? "Сохранён прежний пакет." : "Свой пакет не добавлен.");
  } finally {
    lockPack(!!session);
    $("#toggle").disabled = false;
  }
};
const quality = new Quality();
const settingKeys = ["preset", "level", "scale", "orientation", "sound"];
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
    const saved = localStorage.getItem("winter3:" + key);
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
    if (key === "level") quality.reset(+input.value);
    if (key === "preset" && presets[input.value]) {
      $("#scale").value = presets[input.value];
      $("#orientation").value = input.value === "theatre" ? "wall" : "floor";
    }
    if (key === "scale" || key === "orientation") $("#preset").value = "custom";
    try {
      for (const k of ["preset", "scale", "orientation"])
        localStorage.setItem("winter3:" + k, $("#" + k).value);
    } catch {}
    try {
      localStorage.setItem(
        "winter3:" + key,
        key === "sound" ? input.checked : input.value,
      );
    } catch {}
    settings();
  });
}
quality.reset(+$("#level").value);
settings();

function resize() {
  viewport();
  const w = stage.clientWidth,
    h = stage.clientHeight;
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      1.5,
      Math.sqrt(levels[quality.level].pixels / (w * h)),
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
function visible(found, target = 0) {
  const index = target ? 1 + ((target - 1) % 3) : 0;
  anchor.visible = found;
  if (cinema && !found) model.media.pause();
  if (!found && musicWanted) {
    playId++;
    music.pause();
  }
  if (found) {
    const changed = session.target !== undefined && session.target !== target;
    if (changed) {
      silence();
      model.clear();
    }
    if (session.pending || changed) story.reset(!cinema, index);
    else story.target = index;
    session.pending = false;
    session.target = target;
    stage.dataset.target = String(target);
    if (musicWanted) playMusic(false);
    else if (story.mode === "party" && story.age === 0 && $("#sound").checked)
      playMusic();
  }
  status.textContent = found
    ? "Маркер распознан"
    : session.photos.length
      ? "Найдите звезду, игрушку, часы или маркер"
      : builtin.checked
        ? "Нет пакета · наведите на печатный маркер"
        : "Наведите камеру на маркер";
  if (found && index)
    status.textContent =
      scenes[index].title + " · " + (story.name || "распознано");
  stage.dataset.tracking = found ? "found" : "search";
  stage.dispatchEvent(new CustomEvent(found ? "targetfound" : "targetlost"));
}
function release(stream) {
  stream?.getTracks().forEach((track) => track.stop());
}
function stop(message = "Часы без камеры") {
  silence();
  story.reset(false, 0);
  model.clear();
  panel(null);
  quality.reset(+$("#level").value);
  const old = session;
  session = null;
  lockPack(false);
  delete stage.dataset.target;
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
  if (cinema && message === "Часы без камеры") status.textContent = model.label;
  resize();
}
async function start() {
  if (!navigator.mediaDevices?.getUserMedia)
    return stop("Для камеры нужен HTTPS или localhost");
  silence();
  panel(null);
  story.reset(false);
  quality.reset(+$("#level").value);
  if (cinema) model.clear();
  lockPack(true);
  const current = (session = {
    photos: [],
    pending: true,
    abort: new AbortController(),
  });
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
    const { connect, readPack } = await import("./tracking.js");
    if (current !== session) return;
    if (builtin.checked) {
      const bytes = await (homeRequest ?? preload());
      if (current !== session) return;
      if (bytes) {
        homeTargets ??= readPack(bytes);
        current.photos.push(...homeTargets);
      }
    }
    if (photos) current.photos.push(...photos);
    if (current !== session) return;
    await connect(current, video, anchor, visible);
    if (current !== session) return;
    resize();
    if (!anchor.visible) visible(false);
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
  $("#force").hidden = info.hidden;
  viewport();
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
    else if (cinema) model.media.pause();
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
  if (
    !cinema &&
    midnight.check(now) &&
    story.mode !== "party" &&
    !document.hidden
  )
    party();
  if (anchor.visible && !document.hidden) {
    const prev = story.mode;
    story.advance(dt);
    if (prev === "party" && story.mode !== "party") silence();
    const floor =
      !!session && !story.target && $("#orientation").value === "floor";
    if (session && quality.sample(dt)) resize();
    const scale = session ? $("#scale").value / 100 : 1;
    model.update(
      now,
      story,
      quality.level,
      floor,
      scale,
      dt,
      session ? camera : null,
      area,
    );
    const label = labels[story.id];
    if (cinema) {
      stage.dataset.mode = "cinematic";
      if (status.textContent !== model.label) status.textContent = model.label;
    } else if (label || session || stage.dataset.mode !== "clock") {
      const msg = label
        ? (story.mode === "party" ? "Праздник · " : "") + label
        : session
          ? "Маркер распознан"
          : "Часы без камеры";
      const line = story.target
        ? scenes[story.target].title + " · " + (label ? msg : "распознано")
        : msg;
      if (status.textContent !== line) status.textContent = line;
    }
    if (!cinema && stage.dataset.mode !== story.mode)
      stage.dataset.mode = story.mode;
  }
  renderer.render(scene, camera);
  if (info.hidden) return;
  frames++;
  if (t - stamp >= 500) {
    let objects = 0,
      meshes = 0;
    scene.traverse(() => objects++);
    model.character?.traverse((o) => {
      if (o.isMesh) meshes++;
    });
    const tracking = {
      off: "выкл",
      loading: "запуск",
      found: "найден",
      search: "поиск",
    }[stage.dataset.tracking];
    const name =
      (model.character?.name ?? "—") +
      (model.character?.userData.detail ? " GLB" : "");
    const engine = session?.pending
      ? "ожидание"
      : cinema
        ? "кино"
        : modes[story.mode];
    info.textContent = [
      "v" +
        __VERSION__ +
        " · " +
        Math.round((1000 * frames) / (t - stamp)) +
        " FPS · " +
        now.toLocaleTimeString("ru"),
      scenes[story.target].title +
        ": " +
        tracking +
        " " +
        video.videoWidth +
        "×" +
        video.videoHeight,
      "Сценарий: " +
        engine +
        " " +
        (anchor.visible ? Math.floor(story.age) + "с" : "пауза"),
      "Герой: " + name + " · " + meshes + " ч.",
      "Объекты: " + objects + " · " + renderer.info.render.calls + " выз.",
      "Масштаб: " +
        Math.round(model.scale * 100) +
        "% · " +
        (renderer.capabilities.isWebGL2 ? "WebGL2" : "WebGL1"),
      renderer.info.render.triangles +
        " треуг. · " +
        ["низк.", "сред.", "выс."][quality.level],
      "Ошибки: " + (window.lastFault || "нет"),
    ].join("\n");
    frames = 0;
    stamp = t;
  }
});
