// The add-to-bag moment: the ring lifts off where it was chosen, drifts in a soft arc up to the
// bag in the menu, and the bag answers with a small swell. Calls `landed` when it arrives.
export function flyToBag(src: string, from: DOMRect, landed: () => void) {
  const bag = document.querySelector<HTMLElement>(".site-nav .bag-btn");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!bag || reduce) {
    if (bag) swell(bag);
    landed();
    return;
  }
  const to = bag.getBoundingClientRect();
  const size = Math.max(72, Math.min(150, from.width * 0.55, from.height * 0.55));
  const x0 = from.left + from.width / 2 - size / 2;
  const y0 = from.top + from.height / 2 - size / 2;
  const dx = to.left + to.width / 2 - size / 2 - x0;
  const dy = to.top + to.height / 2 - size / 2 - y0;

  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  img.className = "fly-ring";
  Object.assign(img.style, { left: `${x0}px`, top: `${y0}px`, width: `${size}px`, height: `${size}px` });
  document.body.appendChild(img);

  const lift = Math.min(120, Math.abs(dy) * 0.35 + 40);
  const anim = img.animate(
    [
      { transform: "translate(0, 0) scale(.9)", opacity: 0 },
      { transform: "translate(0, -14px) scale(1.04)", opacity: 1, offset: 0.18 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - lift}px) scale(.55) rotate(-8deg)`, opacity: 1, offset: 0.62 },
      { transform: `translate(${dx}px, ${dy}px) scale(.14) rotate(-14deg)`, opacity: 0.15 },
    ],
    { duration: 1150, easing: "cubic-bezier(.45,0,.25,1)" },
  );
  anim.onfinish = () => {
    img.remove();
    swell(bag);
    landed();
  };
}

function swell(bag: HTMLElement) {
  bag.classList.remove("bag-swell");
  void bag.offsetWidth; // restart the animation
  bag.classList.add("bag-swell");
}
