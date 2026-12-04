"use client";

interface QuestionVisualProps {
  visualSvg?: string | null;
  imageUrl?: string | null;
  variant?: "prompt" | "option";
  alt?: string;
}

export function sanitizeSvg(svg: string): string {
  return svg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

export function QuestionVisual({
  visualSvg,
  imageUrl,
  variant = "prompt",
  alt = "Visual soal figural",
}: QuestionVisualProps) {
  if (!visualSvg && !imageUrl) return null;

  const isOption = variant === "option";

  return (
    <div
      className={
        isOption
          ? "figural-canvas mt-1.5 flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2"
          : "figural-canvas mt-3 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-4"
      }
    >
      {visualSvg && (
        <div
          className={
            isOption
              ? "flex max-h-28 w-full items-center justify-center [&_svg]:max-h-24 [&_svg]:max-w-full [&_svg]:h-auto [&_svg]:w-auto"
              : "flex w-full items-center justify-center overflow-x-auto [&_svg]:max-h-64 [&_svg]:max-w-full [&_svg]:h-auto"
          }
          dangerouslySetInnerHTML={{ __html: sanitizeSvg(visualSvg) }}
        />
      )}

      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={alt}
          className={
            isOption
              ? "max-h-24 max-w-full rounded object-contain"
              : "max-h-72 max-w-full rounded-lg object-contain"
          }
        />
      )}
    </div>
  );
}
