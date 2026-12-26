import type { CraftComponent } from '../../component';

export default {
  label: '切换昼夜',
  toolbar: 1,
  icon: 'moon',
  activate({ state, setNight }) {
    setNight(!state.night);
  },
} satisfies CraftComponent;
