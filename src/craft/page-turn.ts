// Use the actual departing nodes, including their scroll position. The live page
// stays in the normal layout so the outline can be measured before the turn.
export function bookTurns(reduced: MediaQueryList) {
  let finish: (() => void) | undefined;
  const cancel = () => finish?.();
  reduced.addEventListener?.('change', cancel);

  function turn(content: HTMLElement, direction: number, render: () => void) {
    cancel();
    if (!direction || reduced.matches || !content.animate || !content.offsetWidth) return render();
    const page = content.closest<HTMLElement>('.reading-spread') ?? content;
    const host = page.parentElement!;
    const old = page.cloneNode(false) as HTMLElement;
    const scroll = content.scrollTop;
    // Keep both pages the same width even when only one article has an outline.
    const oldContent = page === content ? old : (content.cloneNode(false) as HTMLElement);
    const nav = page.querySelector<HTMLElement>('.chapter-nav');
    const outlineScroll = nav?.querySelector('.chapter-links')?.scrollTop ?? 0;
    if (nav) old.append(nav.cloneNode(true));
    if (oldContent !== old) old.append(oldContent);
    old.inert = true;
    old.setAttribute('aria-hidden', 'true');
    old.removeAttribute('tabindex');
    old.classList.add('turned-paper');
    Object.assign(old.style, {
      left: page.offsetLeft + 'px',
      top: page.offsetTop + 'px',
      width: page.offsetWidth + 'px',
      height: page.offsetHeight + 'px',
    });
    oldContent.append(...content.childNodes);
    for (const node of old.querySelectorAll('[id]')) node.removeAttribute('id');
    render();
    host.append(old);
    oldContent.scrollTop = scroll;
    const links = old.querySelector<HTMLElement>('.chapter-links');
    if (links) links.scrollTop = outlineScroll;

    const forward = direction > 0;
    const sheet = forward ? old : page;
    const under = forward ? page : old;
    sheet.classList.add('turn-sheet');
    under.classList.add('turn-under');
    const depth = Math.max(850, sheet.offsetWidth * 3.75);
    const pose = (angle: number, skew: number, light: number, cast: number) => ({
      transform: 'perspective(' + depth + 'px) rotateY(' + angle + 'deg) skewY(' + skew + 'deg)',
      filter: 'brightness(' + light + ')',
      boxShadow:
        'inset -4px 0 var(--leaf-edge), inset -' +
        cast * 2 +
        'px 0 ' +
        cast * 3 +
        'px #8c491b38, ' +
        cast +
        'px 3px ' +
        (cast + 8) +
        'px #200f1959',
    });
    const timing: KeyframeAnimationOptions = {
      duration: 540,
      easing: 'cubic-bezier(.32,.03,.3,1)',
      direction: forward ? 'normal' : 'reverse',
      fill: 'both',
    };
    const fold = sheet.animate(
      [pose(0, 0, 1, 0), pose(-28, -0.4, 1.05, 9), pose(-64, -0.85, 0.94, 19), pose(-90, 0, 0.72, 2)],
      timing,
    );
    const shade = under.animate([{ filter: 'brightness(0.63)' }, { filter: 'brightness(1)' }], timing);
    finish = () => {
      finish = undefined;
      fold.onfinish = null;
      fold.cancel();
      shade.cancel();
      old.remove();
      sheet.classList.remove('turn-sheet');
      under.classList.remove('turn-under');
    };
    fold.onfinish = finish;
  }
  return { turn, cancel };
}
