export async function syntheticCamera(page) {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      if (window.deny) throw new DOMException("Denied", "NotAllowedError");
      const c = document.createElement("canvas");
      c.width = 480;
      c.height = 640;
      const g = c.getContext("2d");
      const img = new Image();
      img.src = "./marker.png";
      await img.decode();
      window.drawTarget = (show) => {
        g.fillStyle = "#eee";
        g.fillRect(0, 0, 480, 640);
        if (show === "tilt") {
          // Project a 42 degree floor tilt using one source strip per row.
          for (let j = 0; j < 320; j++) {
            const v = j / 320 - 0.5,
              zoom = 264 / (1 - v * 0.229);
            g.drawImage(
              img,
              0,
              (j * 1800) / 320,
              1800,
              1800 / 320,
              240 - zoom / 2,
              360 + v * zoom * 0.743,
              zoom,
              1.3,
            );
          }
        } else if (show === "right") g.drawImage(img, 180, 170, 300, 300);
        else if (show) g.drawImage(img, 120, 200, 240, 240);
      };
      window.drawTarget(true);
      const stream = c.captureStream(24);
      setInterval(() => g.fillRect(0, 0, 1, 1), 100);
      window.track = stream.getVideoTracks()[0];
      return stream;
    };
  });
}
