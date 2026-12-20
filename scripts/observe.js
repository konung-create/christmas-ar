// Test-only hook: compare the actual frame to a second rendering of the
// identical pose without the character. Read the framebuffer before swap.
export function observe() {
  window.__THREE_DEVTOOLS__ = new EventTarget();
  window.__THREE_DEVTOOLS__.addEventListener("observe", ({ detail: r }) => {
    if (!r.isWebGLRenderer) return;
    const render = r.render.bind(r);
    r.render = (scene, cam) => {
      render(scene, cam);
      if (!window.probe) return;
      const world = scene.children[0].children[0]?.children[0];
      const actor = world?.children.at(-1);
      if (!actor?.isGroup || !actor.visible || actor.scale.x < 0.3) return;
      const gl = r.getContext(),
        w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight;
      function pixels() {
        const a = new Uint8Array(w * h * 4);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a);
        return a;
      }
      const frame = pixels();
      actor.visible = false;
      render(scene, cam);
      const clean = pixels();
      actor.visible = true;
      render(scene, cam);
      const masks = [
        ...document.querySelectorAll(
          "header,footer,output:not([hidden]),#force:not([hidden]),aside:not([hidden])",
        ),
      ].map((e) => e.getBoundingClientRect());
      let count = 0,
        x0 = w,
        x1 = 0,
        y0 = h,
        y1 = 0;
      for (let j = 0; j < frame.length; j += 4) {
        const x = ((((j / 4) % w) + 0.5) * innerWidth) / w,
          y = ((h - 0.5 - Math.floor(j / 4 / w)) * innerHeight) / h;
        let d = 0;
        for (let k = 0; k < 4; k++) d += Math.abs(frame[j + k] - clean[j + k]);
        if (
          d < 48 ||
          frame[j + 3] < 128 ||
          masks.some(
            (m) => x >= m.left && x < m.right && y >= m.top && y < m.bottom,
          )
        )
          continue;
        count++;
        x0 = Math.min(x, x0);
        x1 = Math.max(x, x1);
        y0 = Math.min(y, y0);
        y1 = Math.max(y, y1);
      }
      window.result = {
        area: Math.round((count * innerWidth * innerHeight) / w / h),
        width: Math.max(0, Math.round(x1 - x0)),
        height: Math.max(0, Math.round(y1 - y0)),
        name: actor.name,
        skinned: !!actor.getObjectByProperty("isSkinnedMesh", true),
        webgl: gl.getParameter(gl.VERSION),
      };
      window.probe = false;
    };
  });
}
