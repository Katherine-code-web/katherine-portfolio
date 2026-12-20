import { initials, profile } from "../lib/data";

/**
 * Katherine's portrait. Set profile.avatar to a file under /public (e.g. "/avatar.jpg");
 * until then a monogram stands in.
 * arch: tall hero portrait with a rounded top. circle: small guide button.
 * It fills its parent's width: size it with a wrapper.
 */
export function Avatar({ shape }: { shape: "arch" | "circle" }) {
  const round = shape === "arch" ? "rounded-t-full rounded-b-sm aspect-[4/5]" : "rounded-full aspect-square";
  if (profile.avatar)
    return <img src={profile.avatar} alt={shape === "arch" ? profile.name : ""} className={`${round} w-full object-cover`} />;
  return (
    <div
      aria-hidden={shape === "circle"}
      role={shape === "arch" ? "img" : undefined}
      aria-label={shape === "arch" ? profile.name : undefined}
      className={`${round} flex w-full items-center justify-center bg-oat font-serif text-ink-soft ${
        shape === "arch" ? "text-6xl" : "text-base"
      }`}
    >
      {initials(profile.name)}
    </div>
  );
}
