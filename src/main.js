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
scene.add(anchor, new T.HemisphereLight(0xfffaff, 0xdbeae2, 1.8));
anchor.add(model.root);
const key = new T.DirectionalLight(0xfff4dd, 2.1);
key.position.set(-2, 4, 5);
scene.add(key);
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
function resize() {
  const w = stage.clientWidth,
    h = stage.clientHeight;
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, 1.5, Math.sqrt(950000 / (w * h))),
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
    const wide = h <= 500;
    const diameter = Math.min(
      w * (wide ? 0.44 : 0.87),
      h * (wide ? 0.73 : 0.45),
      540,
    );
    const span = (0.88 * h) / diameter;
    camera.position.set(
      wide ? ((0.22 * w) / h) * span : 0,
      wide ? 0 : -0.018 * span,
      0.125 + span / (2 * Math.tan((Math.PI * 42) / 360)),
    );
  }
  camera.updateProjectionMatrix();
}
function visible(found) {
  anchor.visible = found;
  status.textContent = found ? "Маркер распознан" : "Наведите камеру на маркер";
  stage.dataset.tracking = found ? "found" : "search";
  stage.dispatchEvent(new CustomEvent(found ? "targetfound" : "targetlost"));
}
function release(stream) {
  stream?.getTracks().forEach((track) => track.stop());
}
function stop(message = "Часы без камеры") {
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
  status.textContent = message;
  $("#toggle span").textContent = "Включить камеру";
  resize();
}
async function start() {
  if (!navigator.mediaDevices?.getUserMedia)
    return stop("Для камеры нужен HTTPS или localhost");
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
  if (document.hidden && session) stop();
});
stop();
renderer.setAnimationLoop((t) => {
  if (t - last < 32) return;
  last = t;
  const now = new Date();
  if (day !== now.toDateString()) {
    day = now.toDateString();
    $("#date").textContent = dateFormat.format(now);
  }
  model.update(now, t * 0.001, !!session);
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
      " треуг.";
    stamp = t;
    frames = 0;
  }
});
