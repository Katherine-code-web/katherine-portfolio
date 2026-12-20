import { initials, profile } from "../lib/data";

/**
 * Katherine's portrait, from profile.avatar (a file under /public, e.g. "/avatar.jpg"); a monogram stands in when it's empty.
 * portrait: the hero visual, 4:5 with softly rounded corners. circle: small, cropped to the face, for the chat and the guide.
 * It fills its parent's width: size it with a wrapper.
 */
export function Avatar({ shape }: { shape: "portrait" | "circle" }) {
  const frame = shape === "portrait" ? "aspect-[4/5] rounded-[1.75rem]" : "aspect-square rounded-full";
  const name = profile.name.replace(/\s*\(.*?\)/, "");
  if (profile.avatar) {
    if (shape === "circle")
      // Cropped around the face: the photo is scaled up inside a round mask.
      return (
        <span className={`${frame} block w-full overflow-hidden bg-white`}>
          <img src={profile.avatar} alt="" decoding="async" className="block h-full w-full origin-[50%_39%] scale-[1.75] object-cover object-[50%_39%]" />
        </span>
      );
    return (
      <img
        src={profile.avatar}
        alt={`Portrait of ${name}`}
        width={1086}
        height={1358}
        decoding="async"
        fetchPriority="high"
        className={`${frame} block w-full object-cover object-top`}
      />
    );
  }
  return (
    <div
      aria-hidden={shape === "circle"}
      role={shape === "portrait" ? "img" : undefined}
      aria-label={shape === "portrait" ? name : undefined}
      className={`${frame} flex w-full items-center justify-center bg-oat font-serif text-ink-soft ${shape === "portrait" ? "text-6xl" : "text-base"}`}
    >
      {initials(profile.name)}
    </div>
  );
}
