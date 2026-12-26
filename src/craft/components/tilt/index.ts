import type { Action, CraftComponent } from '../../component';
import type { State } from '../../scene';
import { t } from '../../i18n';

type Tell = Action['tell'];
const switches = new WeakMap<State, (tell: Tell) => void>();

// Project gravity onto the display, including the CSS quarter-turn on locked phones.
// Using the gravity vector avoids jumps when beta wraps or gamma crosses 90 degrees.
export function projection(beta: number, gamma: number, angle: number) {
  const radians = Math.PI / 180;
  const b = beta * radians,
    g = gamma * radians,
    a = angle * radians;
  const x = -Math.sin(g) * Math.cos(b),
    y = Math.sin(b),
    z = Math.cos(b) * Math.cos(g);
  return { x: x * Math.cos(a) + y * Math.sin(a), y: Math.atan2(y * Math.cos(a) - x * Math.sin(a), z) };
}
function response(delta: number) {
  const change = Math.sin(delta);
  return Math.sign(change) * Math.min(0.65, Math.max(0, Math.abs(change) - 0.014) * 2.6);
}

export default {
  label: '倾斜视差',
  toolbar: 4,
  available: (config) => config.scene?.parallax !== false,
  validate({ defaultOn }) {
    if (defaultOn !== undefined && typeof defaultOn !== 'boolean')
      throw Error('tilt.settings.defaultOn 需要布尔值');
  },
  setup({ state, settings }) {
    const buttons = [...document.querySelectorAll<HTMLElement>('[data-act=tilt]')];
    const sensor = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
      requestPermission?: () => Promise<string>;
    };
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const supported = !!(
      sensor &&
      window.isSecureContext &&
      (matchMedia('(any-pointer: coarse)').matches || window.navigator.maxTouchPoints > 0)
    );
    let reference: ReturnType<typeof projection> | undefined;
    let angle: number | undefined;
    let granted = supported && !sensor.requestPermission;
    let enabled = settings.defaultOn !== false;
    try {
      const saved = localStorage.getItem('craft:tilt');
      if (saved === 'on' || saved === 'off') enabled = saved === 'on';
    } catch {}
    function read({ beta, gamma }: DeviceOrientationEvent) {
      if (beta === null || gamma === null || !Number.isFinite(beta) || !Number.isFinite(gamma)) return;
      // An already authorized browser may deliver events without another prompt.
      if (!granted) {
        granted = true;
        for (const button of buttons) button.setAttribute('aria-pressed', 'true');
      }
      const next =
        (window.screen.orientation?.angle ?? window.orientation ?? 0) +
        (document.body.hasAttribute('data-rotated') ? 90 : 0);
      const p = projection(beta, gamma, next);
      if (angle !== next || !reference) reference = p;
      angle = next;
      state.tilt = { x: response(p.x - reference.x), y: response(p.y - reference.y) };
    }
    function sync() {
      const visible = supported && !motion.matches;
      const active = visible && enabled && granted;
      for (const button of buttons) {
        button.hidden = !visible;
        button.setAttribute('aria-pressed', String(active));
      }
      reference = undefined;
      state.tilt = undefined;
      if (!supported) return;
      if (visible && enabled && !document.hidden) window.addEventListener('deviceorientation', read);
      else window.removeEventListener('deviceorientation', read);
    }
    sync();
    if (!supported) return;
    motion.addEventListener?.('change', sync);
    document.addEventListener('visibilitychange', sync);
    switches.set(state, async (tell) => {
      if (!granted) {
        try {
          granted = (await sensor.requestPermission?.()) === 'granted';
        } catch {}
        if (!granted) {
          enabled = false;
          sync();
          return tell(t('未获得设备方向权限，仍可用双指缩放。'));
        }
        enabled = true;
      } else enabled = !enabled;
      sync();
      try {
        localStorage.setItem('craft:tilt', enabled ? 'on' : 'off');
      } catch {}
      tell(enabled ? t('倾斜视差已开启') : t('倾斜视差已关闭'));
    });
  },
  activate({ state, tell }) {
    switches.get(state)?.(tell);
  },
} satisfies CraftComponent;
