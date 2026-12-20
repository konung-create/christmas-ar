import { Compiler, Controller } from "mind-ar/dist/mindar-image.prod.js";
import { Matrix4 } from "three";

// The standard marker always has index zero. Each additional group follows the same three-scene order.
export function readPack(bytes) {
  const targets = new Compiler().importData(bytes);
  if (
    targets.length !== 3 ||
    targets.some(
      (t) =>
        ![t.targetImage.width, t.targetImage.height].every(
          (v) => Number.isInteger(v) && v >= 100 && v <= 4096,
        ) ||
        !Array.isArray(t.matchingData) ||
        !t.matchingData.length ||
        t.trackingData?.length !== 2 ||
        t.trackingData.some(
          (l) => !l.points?.length || l.data?.length !== l.width * l.height,
        ),
    )
  )
    throw Error("Invalid marker set");
  return targets;
}

function combine(data, photos) {
  if (!photos?.length) return data;
  const compiler = new Compiler();
  compiler.importData(data).push(...photos);
  return compiler.exportData();
}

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
  let active = -1;
  const controller = (session.controller = new Controller({
    inputWidth: video.videoWidth,
    inputHeight: video.videoHeight,
    maxTrack: 1,
    warmupTolerance: 2,
    missTolerance: 4,
    onUpdate({ type, targetIndex, worldMatrix }) {
      if (type !== "updateMatrix" || session.abort.signal.aborted) return;
      if (!worldMatrix) {
        if (active === targetIndex) {
          active = -1;
          onVisible(false);
        }
        return;
      }
      // During missTolerance MindAR still emits the previous pose.
      if (controller.trackingStates[targetIndex]?.isTracking === false) return;
      anchor.matrix.fromArray(worldMatrix).multiply(centers[targetIndex]);
      anchor.matrixWorldNeedsUpdate = true;
      if (active !== targetIndex) {
        active = targetIndex;
        onVisible(true, targetIndex);
      }
    },
  }));
  const { dimensions } = controller.addImageTargetsFromBuffer(
    combine(data, session.photos),
  );
  const centers = dimensions.map(([w, h]) =>
    new Matrix4().makeScale(w, w, w).setPosition(w / 2, h / 2, 0),
  );
  await controller.dummyRun(video);
  session.abort.signal.throwIfAborted();
  controller.processVideo(video);
}
