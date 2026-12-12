// Pin the artwork to the deployed build so the renderer never has to
// wait for a third-party server or depend on cross-origin WebGL support.
import { writeFile } from "node:fs/promises";
const cover = {
  ritual: [
    "https://res.cloudinary.com/apideck/image/upload/v1573171235/catalog/ritual-co/icon128x128.png",
    "https://is1-ssl.mzstatic.com/image/thumb/Purple126/v4/03/64/04/036404ea-d045-ce60-8e61-6b2bae6acf18/AppIcon-1x_U007emarketing-0-7-0-85-220.png/512x512bb.png"
  ],
  setter: [
    "https://images.crunchbase.com/image/upload/c_pad%2Cf_auto%2Cq_auto%3Aeco%2Cdpr_1/mlxlhspgc5bprwzr5mcn?ik-sanitizeSvg=true",
    "https://images.crunchbase.com/image/upload/mlxlhspgc5bprwzr5mcn.png",
    "https://res.cloudinary.com/crunchbase-production/image/upload/mlxlhspgc5bprwzr5mcn.png"
  ],
};
async function asset(brand,urls) {
  for(const url of urls) {
    try {
      const response = await fetch(url,{signal:AbortSignal.timeout(4000),headers:{Accept:"image/png,image/jpeg,image/webp"}});
      const type=response.headers.get("content-type")?.split(";")[0];
      if(!response.ok || !["image/png","image/jpeg","image/webp"].includes(type))continue;
      const body=Buffer.from(await response.arrayBuffer());
      if(body.length < 150 || body.length>500000)continue;
      await writeFile("public/marks/"+brand+".svg",`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="512" height="512" viewBox="0 0 512 512"><image width="512" height="512" xlink:href="data:${type};base64,${body.toString("base64")}"/></svg>`);
      return body.length;
    }catch{}
  }
  console.warn("Offline wordmark:",brand);
  return 0;
}
// Match the exact Apple Music song selected in Tony.fm to an official,
// controllable embed. No audio is copied into the website.
async function matchTrack() {
  const apple="https://music.apple.com/us/album/isis-feat-the-egyptian-lover/924570848?i=924570882";
  try{
    const data=await (await fetch("https://api.song.link/v1-alpha.1/links?url="+encodeURIComponent(apple),{signal:AbortSignal.timeout(8000)})).json();
    const entity=data.entitiesByUniqueId?.[data.linksByPlatform?.spotify?.entityUniqueId];
    if(entity && /^Isis\b/i.test(entity.title)&& /Hot Natured/i.test(entity.artistName) && /^[a-zA-Z0-9]{22}$/.test(entity.id))return entity.id;
  }catch{}
  return null;
}
const [ritual,setter,spotify]=await Promise.all([asset('ritual',cover.ritual),asset('setter',cover.setter),matchTrack()]);
await writeFile('public/flight.json',JSON.stringify({ritual,setter,spotify}));

