import type { CraftComponent } from '../../component';

export default {
  label: '横屏提示',
  decorative: true,
  available: (config) => config.scene?.mobileLandscape !== false && config.animation?.enabled !== false,
  setup() {
    const hint = document.querySelector<HTMLElement>('.rotate-hint');
    if (!hint) return;

    // The outer animation starts only once the rotated room is visible. Losing
    // portrait mode cancels it. Leave the original tap for the room underneath.
    const dismiss = () => {
      document.removeEventListener('pointerdown', dismiss, true);
      hint.remove();
    };
    hint.onanimationstart = (event) => {
      if (event.target === hint) document.addEventListener('pointerdown', dismiss, true);
    };
    const finish = (event: AnimationEvent) => {
      if (event.target === hint) dismiss();
    };
    hint.addEventListener('animationend', finish);
    hint.addEventListener('animationcancel', finish);
  },
} satisfies CraftComponent;
