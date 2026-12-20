import { Controller } from "mind-ar/dist/mindar-image.prod.js";
import { Matrix4 } from "three";

// MindAR's image anchor uses the marker width as the world unit.
export async function connect(session, video, anchor, onVisible) {
  const response = await fetch("./targets.mind", {
    signal: session.abort.signal,
  });
  if (!response.ok) throw Error("targets.mind HTTP " + response.status);
  const data = await response.arrayBuffer();
  session.abort.signal.throwIfAborted();
  video.width = video.videoWidth;
  video.height = video.videoHeight;
  const center = new Matrix4();
  const controller = (session.controller = new Controller({
    inputWidth: video.videoWidth,
    inputHeight: video.videoHeight,
    maxTrack: 1,
    warmupTolerance: 2,
    missTolerance: 4,
    onUpdate({ type, worldMatrix }) {
      if (type !== "updateMatrix" || session.abort.signal.aborted) return;
      if (worldMatrix) {
        anchor.matrix.fromArray(worldMatrix).multiply(center);
        anchor.matrixWorldNeedsUpdate = true;
      }
      if (anchor.visible !== Boolean(worldMatrix))
        onVisible(Boolean(worldMatrix));
    },
  }));
  const {
    dimensions: [[w, h]],
  } = controller.addImageTargetsFromBuffer(data);
  center.makeScale(w, w, w).setPosition(w / 2, h / 2, 0);
  await controller.dummyRun(video);
  session.abort.signal.throwIfAborted();
  controller.processVideo(video);
}
