import Image from "next/image";
// A single editorial triptych. Reuse the same download across the index, flight and reading view.
export default function EssayArt({ index }: { index: number }) {
  return (
    <span className="essay-art" data-print={index} aria-hidden="true">
      <Image
        unoptimized
        src="/editorial.webp"
        width={1254}
        height={1254}
        alt=""
      />
    </span>
  );
}
