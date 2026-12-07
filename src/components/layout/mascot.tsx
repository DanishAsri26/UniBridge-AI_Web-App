import Image from "next/image";

/**
 * Decorative mascot "pets" (public/assets/avatars/maskot-1..9.png, 2048×2048
 * sticker PNGs with transparent backgrounds). Small, with an optional speech
 * bubble. Hidden below 768px by default — `mobile="show"` keeps a shrunken
 * hero mascot instead. Mascots are purely visual: `alt` defaults to "" so
 * screen readers skip them, while speech-bubble text is real text.
 *
 * One pet per feature (docs/design-guide.md section 6):
 * decoder = excited, polisher = chilling, viva = thinking.
 */
export type MascotName =
  | "crying"
  | "thinking"
  | "excited"
  | "chilling"
  | "quiet"
  | "cool"
  | "in-love"
  | "rocket"
  | "waving";

const MASCOT_IDS: Record<MascotName, 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9> = {
  crying: 1,
  thinking: 2,
  excited: 3,
  chilling: 4,
  quiet: 5,
  cool: 6,
  "in-love": 7,
  rocket: 8,
  waving: 9,
};

export type MascotSize = "sm" | "md" | "lg" | "hero";

/** Rendered CSS size; the hero shrinks instead of hiding below 768px. */
const SIZE_CLASSES: Record<MascotSize, string> = {
  sm: "h-12 w-12",
  md: "h-16 w-16",
  lg: "h-24 w-24",
  hero: "h-24 w-24 md:h-32 md:w-32",
};

/** Intrinsic width for the srcset (all maskots are square). */
const SIZE_PX: Record<MascotSize, number> = {
  sm: 48,
  md: 64,
  lg: 96,
  hero: 160,
};

type BubbleSide = "top" | "right";

/** Speech bubble with a little tail pointing at the mascot. */
function Bubble({ text, side }: { text: string; side: BubbleSide }) {
  return (
    <div className="relative max-w-[17rem] rounded-field border border-line bg-card px-3 py-2">
      {side === "top" ? (
        <span
          aria-hidden
          className="border-b-r border-line bg-card absolute -bottom-[6px] left-6 h-3 w-3 rotate-45 border-b border-r"
        />
      ) : (
        <span
          aria-hidden
          className="border-b-l border-line bg-card absolute top-4 -left-[6px] h-3 w-3 rotate-45 border-b border-l"
        />
      )}
      <p className="text-small text-ink">{text}</p>
    </div>
  );
}

export function Mascot({
  name,
  size = "md",
  speech,
  bubbleSide = "top",
  alt = "",
  priority = false,
  mobile = "hide",
  className = "",
}: {
  name: MascotName;
  size?: MascotSize;
  /** Speech-bubble text; omit for a plain mascot. */
  speech?: string;
  /** Where the bubble sits relative to the mascot. Default "top". */
  bubbleSide?: BubbleSide;
  /** Meaningful alt text; "" (decorative) by default. */
  alt?: string;
  /** Preload — above-the-fold heroes only. */
  priority?: boolean;
  /** "hide" (default) hides the mascot below 768px; "show" shrinks it. */
  mobile?: "hide" | "show";
  className?: string;
}) {
  const image = (
    <Image
      src={`/assets/avatars/maskot-${MASCOT_IDS[name]}.png`}
      alt={alt}
      width={SIZE_PX[size]}
      height={SIZE_PX[size]}
      priority={priority}
      sizes={size === "hero" ? "(min-width: 768px) 160px, 96px" : `${SIZE_PX[size]}px`}
      className={`mascot-float object-contain ${SIZE_CLASSES[size]}`}
    />
  );

  return (
    <div
      className={`${mobile === "hide" ? "hidden md:flex" : "flex"} ${
        bubbleSide === "top" ? "flex-col items-center" : "flex-row items-start"
      } gap-2 ${className}`}
    >
      {bubbleSide === "top" ? (
        <>
          {speech ? <Bubble text={speech} side="top" /> : null}
          {image}
        </>
      ) : (
        <>
          {image}
          {speech ? <Bubble text={speech} side="right" /> : null}
        </>
      )}
    </div>
  );
}
