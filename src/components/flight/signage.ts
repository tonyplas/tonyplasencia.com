// Company stops are in the same order as the years on the flight rail.
// Logos: Simple Icons (Uber), Ritual.co, Setter, Underdog's original
// brand kit, Trust Wallet's Griffain art and Rainbow's MoonPay glyph.
export const signs = [
  {
    key: "uber",
    label: "Uber",
    cell: 6,
    paper: "#f7f8f3",
    district: "Bay Bridge",
  },
  {
    key: "ritual",
    label: "Ritual",
    cell: 1,
    paper: "#123d46",
    district: "Jack London Square",
  },
  {
    key: "setter",
    label: "Setter",
    cell: 7,
    paper: "#faf8f1",
    district: "Preservation Park",
  },
  {
    key: "underdog",
    label: "Underdog",
    cell: 3,
    paper: "#19192d",
    district: "Fox Theater",
  },
  {
    key: "griffain",
    label: "Griffain",
    cell: 4,
    paper: "#000000",
    district: "Tribune Tower",
  },
  {
    key: "moonpay",
    label: "MoonPay",
    cell: 5,
    paper: "#7228ed",
    district: "Lake Merritt",
  },
];

export function billboard(
  ctx: CanvasRenderingContext2D,
  mark: (typeof signs)[number],
  img?: HTMLImageElement,
) {
  const { cell, key, paper, label } = mark;
  ctx.save();
  ctx.translate((cell % 2) * 512, Math.floor(cell / 2) * 128);
  ctx.beginPath();
  ctx.rect(0, 0, 512, 128);
  ctx.clip();
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = "#ffffff66";
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle =
    key === "uber" || key === "setter"
      ? "#112035"
      : key === "griffain"
        ? "#a1ffa1"
        : "#ffffff";
  ctx.font = "bold 87px Arial, sans-serif";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  if (img && key === "ritual") {
    ctx.drawImage(img, 0, -192, 512, 512);
  } else if (img && key === "uber") {
    ctx.drawImage(img, 121, -71, 270, 270);
  } else if (img && key === "setter") {
    // The old Setter wordmark includes generous white margins.
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0, 512, 512);
    const px = g.getImageData(0, 0, 512, 512).data;
    let l = 512,
      t = 512,
      r = 0,
      b = 0;
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 128 || px[i] > 168) continue;
      const x = (i / 4) % 512,
        y = Math.floor(i / 2048);
      l = Math.min(l, x);
      t = Math.min(t, y);
      r = Math.max(r, x);
      b = Math.max(b, y);
    }
    if (r > l && b > t) {
      const w = r - l + 1,
        h = b - t + 1,
        k = Math.min(410 / w, 90 / h);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 512, 128);
      ctx.drawImage(
        c,
        l,
        t,
        w,
        h,
        256 - (w * k) / 2,
        64 - (h * k) / 2,
        w * k,
        h * k,
      );
    } else ctx.fillText(label, 256, 67, 420);
  } else if (img) {
    const size = key === "griffain" ? 166 : key === "moonpay" ? 156 : 108;
    ctx.drawImage(img, 72 - size / 2, 64 - size / 2, size, size);
    ctx.fillText(label, 312, 69, 338);
  } else ctx.fillText(label, 256, 67, 430);
  ctx.restore();
}
export function lightSigns(canvas: HTMLCanvasElement, update: () => void) {
  const ctx = canvas.getContext("2d")!;
  let active = true,
    pending = 0;
  for (const mark of signs) {
    billboard(ctx, mark);
    const logo = new Image();
    logo.onload = () => {
      if (!active) return;
      billboard(ctx, mark, logo);
      if (!pending)
        pending = requestAnimationFrame(() => {
          pending = 0;
          if (active) update();
        });
    };
    logo.src = "/marks/" + mark.key + ".svg";
  }
  return () => {
    active = false;
    cancelAnimationFrame(pending);
  };
}
export function localSigns(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(0, 1920);
  ctx.fillStyle = "#681e17";
  ctx.fillRect(0, 0, 512, 128);
  ctx.font = "900 114px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ctx.shadowColor = "#ffcc66";
  ctx.shadowBlur = 11;
  ["F", "O", "X"].forEach((letter, i) =>
    ctx.fillText(letter, 64 + i * 128, 69),
  );
  ctx.restore();
  const boards = [
    ["TRIBUNE", "#ff584a", "#311618"],
    ["F O X", "#ffc559", "#661c19"],
    ["O A K L A N D", "#ffe2a0", "#671c17"],
    ["JACK LONDON SQ.", "#ffcf83", "#182527"],
    ["LAKE MERRITT", "#ffdfaf", "#103a36"],
    ["PORT OF OAKLAND", "#c7f8e4", "#144639"],
  ];
  boards.forEach(([label, ink, paper], i) => {
    ctx.save();
    ctx.translate((i % 2) * 512, 1536 + Math.floor(i / 2) * 128);
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = ctx.shadowColor = ctx.strokeStyle = ink;
    ctx.shadowBlur = 11;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 102px Arial";
    ctx.fillText(label, 256, 68, 470);
    ctx.restore();
  });
}
