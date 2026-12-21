import { billboard, signs } from "./signage";

// Textures share a power-of-two atlas. Leave all the chapter signs readable
// even if an external content blocker suppresses one of the SVG marks.
export function marquees(refresh: () => void, custom: string[] = []) {
  const atlas = document.createElement("canvas");
  atlas.width = 2048;
  atlas.height = 1024;
  const g = atlas.getContext("2d")!;
  let active = true;
  function cell(id: number, paint: () => void) {
    g.save();
    g.translate((id % 4) * 512, Math.floor(id / 4) * 128);
    g.beginPath();
    g.rect(0, 0, 512, 128);
    g.clip();
    paint();
    g.restore();
  }
  function label(
    id: number,
    word: string,
    bg: string,
    color: string,
    small = false,
  ) {
    cell(id, () => {
      g.fillStyle = bg;
      g.fillRect(0, 0, 512, 128);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = "900 " + (small ? 69 : 108) + "px Arial,sans-serif";
      g.fillStyle = color;
      g.fillText(word, 256, 68, 475);
    });
  }
  const jobs = signs.map((mark, i) => {
    const draw = (img?: HTMLImageElement) => {
      cell(i, () => billboard(g, { ...mark, cell: 0 }, img));
      if (i === 3 || i === 4)
        cell(i + 3, () => {
          g.fillStyle = i === 3 ? "#1b2441" : "#000000";
          g.fillRect(0, 0, 512, 128);
          if (img) g.drawImage(img, 0, 0, 512, 128);
        });
    };
    draw();
    const img = new Image();
    img.onload = () => {
      if (active) {
        draw(img);
        refresh();
      }
    };
    img.src = "/marks/" + mark.key + ".svg";
    return img;
  });
  for (let i = 0; i < 3; i++)
    cell(8 + i, () => {
      g.fillStyle = "#c72c23";
      g.fillRect(0, 0, 512, 128);
      g.scale(4, 1);
      g.fillStyle = "#ffec72";
      g.font = "900 124px Arial,sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("FOX"[i], 64, 69);
    });
  label(11, "O A K L A N D", "#a22225", "#fff1b7", true);
  cell(12, () => {
    g.scale(4, 1);
    g.fillStyle = "#ca673b";
    g.fillRect(0, 0, 128, 128);
    g.translate(64, 64);
    g.fillStyle = "#fff9dc";
    g.beginPath();
    g.arc(0, 0, 60, 0, 7);
    g.fill();
    g.fillStyle = "#363a47";
    for (let i = 0; i < 12; i++) {
      g.fillRect(-1.9, -55, 3.8, 9);
      g.rotate(Math.PI / 6);
    }
    g.rotate(-1);
    g.fillRect(-3, -32, 6, 35);
    g.rotate(2);
    g.fillRect(-3, -44, 6, 47);
  });
  label(13, "TRIBUNE", "#c7472b", "#fffbe9");
  label(14, "DAD’S SHOP", "#cb4827", "#fff5d8");
  label(15, "IN STEALTH", "#202440", "#fefdf4", true);
  label(16, "tony.fm", "#f45e35", "#fff4e6");
  label(17, "WE PIVOTED", "#ef503b", "#ffffff", true);
  label(18, "NOW WITH AI", "#214434", "#85ffbc", true);
  label(19, "OAKLAND", "#232931", "#ffc866");
  label(29, "OAKLAND", "#064439", "#ffe159");
  label(30, "COLISEUM", "#064439", "#fffde7");
  label(28, "CHABOT", "#143247", "#fffcdf", true);
  label(27, "10TH PLANET", "#112233", "#fffdf1", true);
  const badge = new Image();
  badge.onload = () => {
    if (!active) return;
    cell(26, () => {
      g.fillStyle = "#fffdf1";
      g.fillRect(0, 0, 512, 128);
      g.drawImage(badge, 0, 0, 512, 128);
    });
    refresh();
  };
  badge.src = "/marks/10p-oakland.png";
  jobs.push(badge);
  custom.forEach((word, i) =>
    label(
      20 + i,
      word,
      ["#173450", "#cb4228", "#0b574f", "#ffb639"][i % 4],
      i % 4 === 3 ? "#19273b" : "#fff5df",
      word.length > 11,
    ),
  );
  return {
    atlas,
    dispose() {
      active = false;
      jobs.forEach((img) => {
        img.onload = null;
      });
    },
  };
}
