import * as T from "three";
import still from "./father-winter.png";

export function createMedia() {
  const ui = document.querySelector("#clipState");
  const source = document.createElement("video");
  source.muted = source.playsInline = source.loop = true;
  source.preload = "auto";
  const portrait = new T.TextureLoader().load(
    still,
    undefined,
    undefined,
    () => {
      ui.textContent = "Портрет не загрузился. Повторите запуск.";
    },
  );
  const uniforms = {
    picture: { value: portrait },
    green: { value: false },
    reveal: { value: 0 },
    light: { value: 1 },
    warmth: { value: 0 },
    time: { value: 0 },
  };
  // Sample display-space video for chroma separation, then grade for the scene.
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 vUv;
    void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vUv;
    uniform sampler2D picture;
    uniform bool green;
    uniform float reveal, light, warmth, time;
    void main(){
      vec4 c=texture2D(picture,vUv);
      if(green){
        float spill=c.g-max(c.r,c.b);
        c.a*=1.-smoothstep(.055,.235,spill);
        c.g-=max(0.,spill)*.93;
      }
      float edge = reveal*1.35-.16-vUv.y+.025*sin(23.*vUv.x+time*3.);
      c.a*=smoothstep(-.075,.075,edge);
      if(c.a<.01)discard;
      vec3 grade=vec3(1.+warmth,.99,1.-warmth);
      c.rgb*=light*grade;
      c.rgb+=vec3(.11,.06,.015)*pow(vUv.x,3.)+vec3(.04,.08,.15)*pow(1.-vUv.x,4.);
      c.rgb+=vec3(1.,.76,.39)*exp(-25.*abs(edge));
      gl_FragColor=c;
    }`,
  });
  const actor = new T.Mesh(new T.PlaneGeometry(1, 1), material);
  actor.renderOrder = 3;
  actor.name = "Портрет";
  let clip,
    url,
    playing = false,
    visible = false,
    voice;
  const choose = document.querySelector("#clip"),
    key = document.querySelector("#keying");
  const mute = () => {
    if (voice) window.speechSynthesis?.cancel();
    voice = null;
    source.muted = true;
  };
  function pause() {
    document.querySelector("#caption").hidden = true;
    visible = playing = false;
    source.pause();
    mute();
  }
  function reset() {
    pause();
    if (url) URL.revokeObjectURL(url);
    url = null;
    source.removeAttribute("src");
    source.load();
    clip?.dispose();
    clip = null;
    uniforms.picture.value = portrait;
    uniforms.green.value = false;
    actor.name = "Портрет";
    ui.textContent = "Статичный портрет · анимация света и кристалла";
    document.querySelector("#removeClip").hidden = true;
  }
  document.querySelector("#removeClip").onclick = reset;
  source.onerror = () => {
    if (!url || !source.error) return;
    reset();
    ui.textContent = "Ошибка видео. Выберите совместимый WebM или MP4.";
  };
  source.onloadeddata = () => {
    if (!url || !source.videoWidth) return;
    clip?.dispose();
    clip = new T.VideoTexture(source);
    uniforms.picture.value = clip;
    uniforms.green.value = key.value === "green";
    actor.name = "Видео";
    ui.textContent = "Видео готово · звук по кнопке «Голос»";
  };
  key.onchange = () => {
    uniforms.green.value = !!clip && key.value === "green";
  };
  choose.onchange = () => {
    const file = choose.files[0];
    choose.value = "";
    if (!file) return;
    reset();
    url = URL.createObjectURL(file);
    source.src = url;
    document.querySelector("#removeClip").hidden = false;
    ui.textContent = "Открываю видео…";
  };
  function greet() {
    const label = document.querySelector("#caption");
    if (clip && visible) {
      source.muted = !source.muted;
      if (!source.muted) source.currentTime = 0;
      source.play().catch(() => {
        ui.textContent = "Не удалось воспроизвести видео";
      });
      return;
    }
    const text =
      "С Новым годом! Пусть в вашем доме всегда будет тепло, а заветные мечты исполняются!";
    label.hidden = false;
    label.textContent = text;
    clearTimeout(label.timer);
    label.timer = setTimeout(() => (label.hidden = true), 9000);
    if (!window.speechSynthesis) return;
    mute();
    voice = new SpeechSynthesisUtterance(text);
    voice.lang = "ru-RU";
    voice.rate = 0.89;
    voice.pitch = 0.78;
    const ru = speechSynthesis
      .getVoices()
      .filter((v) => v.lang.startsWith("ru"));
    voice.voice =
      ru.find((v) => /pavel|dmitry|yuri|павел/i.test(v.name)) ?? ru[0] ?? null;
    speechSynthesis.speak(voice);
  }
  function update(show, age, t, ambient, tint) {
    if (!show && visible) pause();
    actor.visible = visible = show;
    if (!show) return;
    if (clip && !playing) {
      playing = true;
      source.play().catch(() => {
        if (url && visible)
          ui.textContent = "Нажмите «Голос» для запуска видео";
      });
    }
    const ratio = clip ? source.videoWidth / source.videoHeight : 2 / 3;
    const height = Math.min(0.966, 1.06 / ratio);
    actor.scale.set(height * ratio, height, 1);
    actor.position.set(0, -0.453 + height / 2, 0.017);
    uniforms.reveal.value = Math.min(1, age / 1.85);
    uniforms.light.value = ambient;
    uniforms.warmth.value = tint;
    uniforms.time.value = t;
  }
  return {
    actor,
    update,
    pause,
    rewind() {
      if (clip) source.currentTime = 0;
    },
    greet,
    get video() {
      return !!clip;
    },
  };
}
