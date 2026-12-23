import type { site } from "@/content/site";

type Project = typeof site.work.projects[number];

// Draw once per project at texture creation, never in the animation loop.
export function drawBanner(c: CanvasRenderingContext2D, project: Project, preview?: HTMLImageElement) {
  const fill = (color: string | CanvasGradient, path: string) => {
    c.fillStyle = color;
    c.fill(new Path2D(path));
  };
  const circle = (x: number, y: number, radius: number, color: string | CanvasGradient) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, radius, 0, Math.PI * 2);
    c.fill();
  };
  const sky = (...colors: string[]) => {
    const gradient = c.createLinearGradient(0, 0, 0, 420);
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    c.fillStyle = gradient;
    c.fillRect(0, 0, 800, 560);
  };
  c.beginPath();
  c.roundRect(0, 0, 800, 560, 32);
  c.clip();

  if (preview) {
    // Crop the private journal's public page to the architectural photograph.
    if (project.art === "sunset") c.drawImage(preview, 0, 0, 496, 347, 0, 0, 800, 560);
    else c.drawImage(preview, 0, 0, 800, 500);
    c.fillStyle = "#10151e";
    c.fillRect(0, 500, 800, 60);
    const sheen = c.createLinearGradient(0, 0, 760, 240);
    sheen.addColorStop(0, "#ffffff23");
    sheen.addColorStop(.32, "#ffffff00");
    sheen.addColorStop(.88, "#ffffff15");
    sheen.addColorStop(1, "#ffffff00");
    c.fillStyle = sheen;
    c.fillRect(0, 0, 800, 500);
  } else switch (project.art) {
    case "marketroom": {
      sky("#0b0c0e", "#211b13");
      for (let i = 0; i < 17; i++) {
        const x = 45 + i * 43;
        const y = 330 - i * 13 + Math.sin(i * 1.31) * 42;
        const height = 42 + (i % 5) * 13;
        c.fillStyle = i % 4 === 2 ? "#ff6476" : "#38d7a7";
        c.fillRect(x + 10, y - 23, 3, height + 46);
        c.fillRect(x, y, 23, height);
      }
      c.fillStyle = "#ffc15b";
      c.font = "bold 48px Arial, sans-serif";
      c.fillText("Opening Lab", 38, 85);
      break;
    }
    case "meeting": {
      sky("#392594", "#7461ee", "#1a1348");
      // Four video tiles, with the camera control centered over the grid.
      const tiles = [
        ["#ffa88a", "#8c343e"], ["#92efdf", "#085b64"],
        ["#ffe193", "#a54a24"], ["#cebaff", "#472889"],
      ];
      tiles.forEach(([background, ink], i) => {
        c.save();
        c.translate(151 + (i % 2) * 256, 38 + Math.floor(i / 2) * 176);
        c.beginPath();
        c.roundRect(0, 0, 242, 162, 28);
        c.clip();
        c.fillStyle = background;
        c.fillRect(0, 0, 242, 162);
        const x = i % 2 ? 132 : 110;
        circle(x, 66, 37, ink);
        circle(x, 191, 80, ink);
        c.restore();
      });
      circle(400, 207, 65, "#1b1354");
      c.fillStyle = "#fff";
      c.beginPath();
      c.roundRect(361, 184, 52, 46, 9);
      c.fill();
      fill("#fff", "M421 198 L442 185 V229 L421 216Z");
      break;
    }
    case "taxi": {
      sky("#4222aa", "#9875ff", "#ffb8a0");
      circle(505, 189, 145, "#ffdb99");
      for (let i = 0; i < 20; i++) {
        const y = 135 + (i * 73) % 130;
        c.fillStyle = "#453284";
        c.fillRect(i * 41, y, 42, 240);
        c.fillStyle = "#ffbd95";
        for (let j = 0; j < 4; j++) c.fillRect(i * 41 + 9, y + 10 + j * 18, 8, 8);
      }
      c.fillStyle = "#180f40";
      c.fillRect(0, 300, 800, 260);
      c.fillStyle = "#ffd03d";
      c.fillRect(347, 113, 88, 30);
      fill("#ffb516", "M115 311 L120 224 L210 207 L290 140 Q310 127 445 134 L540 202 L654 222 Q694 230 692 307 L650 320 H150Z");
      fill("#221945", "M239 206 L309 150 H370 V206Z M389 150 H439 L512 206 H389Z");
      c.fillStyle = "#fff2ac";
      c.fillRect(639, 242, 48, 20);
      for (let i = 0; i < 14; i++) {
        c.fillStyle = "#25174f";
        c.fillRect(295 + i * 14, 232 + (i % 2) * 14, 14, 14);
      }
      for (const x of [220, 570]) {
        circle(x, 306, 58, "#160f31");
        circle(x, 306, 31, "#ffe4ad");
        circle(x, 306, 14, "#604590");
      }
      break;
    }
    case "sunset":
      sky("#3a105a", "#eb427b", "#ff9862", "#ffcf89");
      circle(400, 213, 149, "#ffe59a");
      for (let i = 0; i < 6; i++) {
        c.fillStyle = "#ff9862";
        c.fillRect(250, 218 + i * 19, 300, 3 + i * 2);
      }
      fill("#b83163", "M0 164 L130 215 232 191 395 298 501 250 580 266 800 121 V560 H0Z");
      fill("#641453", "M0 209 L175 245 325 318 450 330 610 241 800 207 V560 H0Z");
      fill("#290f39", "M0 275 Q145 262 400 378 Q650 266 800 289 V560 H0Z");
      fill("#ff7887", "M346 356 H462 L425 370 590 385 331 398 467 422 212 413 392 383 366 375 403 362Z");
      break;
    case "orbit": {
      sky("#040c29", "#252073", "#4736b6");
      for (let i = 0; i < 160; i++) circle((i * 193) % 800, (i * i * 31) % 419, 1 + i % 3, "#ceeaff");
      const planet = c.createRadialGradient(330, 90, 0, 396, 212, 157);
      planet.addColorStop(0, "#afffff");
      planet.addColorStop(0.42, "#358bff");
      planet.addColorStop(0.87, "#2e1b85");
      planet.addColorStop(1, "#846dff");
      c.save();
      c.translate(400, 214);
      c.rotate(-0.32);
      c.strokeStyle = "#9cdfff";
      c.lineWidth = 22;
      c.beginPath();
      c.ellipse(0, 0, 308, 67, 0, Math.PI, 2 * Math.PI);
      c.stroke();
      c.restore();
      circle(400, 214, 156, planet);
      c.save();
      c.translate(400, 214);
      c.rotate(-0.32);
      for (const width of [22, 4]) {
        c.strokeStyle = "#aeedff";
        c.lineWidth = width;
        c.beginPath();
        c.ellipse(0, 0, width === 4 ? 344 : 308, width === 4 ? 84 : 67, 0, 0, Math.PI);
        c.stroke();
      }
      c.restore();
      circle(625, 87, 24, "#ffb965");
      break;
    }
    case "fields":
      sky("#028a90", "#90ded0", "#ffeab4");
      circle(402, 190, 148, "#ffdb65");
      fill("#90c248", "M0 173 Q200 167 510 323 L800 260 V560 H0Z");
      fill("#17876b", "M0 381 Q470 167 800 183 V560 H0Z");
      fill("#004f47", "M0 255 Q325 236 800 420 V560 H0Z");
      fill("#bffc7e", "M394 318 Q405 236 347 166 Q390 196 405 249 Q425 165 492 126 Q404 207 410 318Z");
      fill("#00563d", "M376 214 Q260 217 242 102 Q360 107 376 214 M415 199 Q434 67 573 65 Q543 188 415 199");
      break;
  }

  const shade = c.createLinearGradient(0, 280, 0, 560);
  shade.addColorStop(0, "#04051600");
  shade.addColorStop(.78, "#090e1afa");
  shade.addColorStop(1, "#040516f5");
  c.fillStyle = shade;
  c.fillRect(0, 280, 800, 280);
  c.fillStyle = "#fff";
  c.font = "bold 68px Arial, sans-serif";
  c.fillText(project.name, 38, 505, 720);
  circle(730, 68, 42, "#fff");
  fill("#121422", "M711 49 H750 V88 H740 V66 L714 92 707 85 733 59 H711Z");
}
