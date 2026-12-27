import type { ConfigInput, Theme } from './config';
import type { State, Library } from './scene';
import type { Opening } from './opening';
import type { Ctx } from './pixels';

export type Settings = Record<string, unknown>;
export type Label = string | false | { day: string; night: string };
export type ComponentOptions = {
  name?: string;
  label?: Label;
  offset?: [number, number];
  order?: number;
  settings?: Settings;
};
export const depths = {
  backdrop: 1,
  table: 1.68,
  shelf: 1.19,
  wall: 1.07,
  rack: 1.1,
  light: 1,
  sill: 1.29,
  canopy: 1.28,
  hanging: 1.52,
  dust: 1.57,
  desk: 1.88,
};
export type Layer = keyof typeof depths;
type Draw = {
  c: Ctx;
  room: Library;
  t: number;
  night: boolean;
  mx: number;
  steady: boolean;
  state: Readonly<State>;
  settings: Settings;
  width: number;
  height: number;
  opening?: Opening;
  has: (id: string) => boolean;
  hit: (x: number, y: number, w: number, h: number) => void;
  sprite: (
    key: string,
    w: number,
    h: number,
    paint: (p: Ctx) => void,
    x?: number,
    y?: number,
    density?: number,
    revision?: number,
  ) => void;
};
export type Action = {
  id: string;
  label: string;
  hint: string;
  state: State;
  settings: Settings;
  switchLanguage: () => void;
  setNight: (night: boolean) => void;
  tell: (text: string) => void;
  open: () => void;
  list: (mode: string) => void;
  focus: (cx: number, cy: number, width: number, height: number) => void;
  focusShelf: (row: number | 'all') => void;
  fly: (mode: string, row: number, title: string) => void;
};
export type CraftComponent = {
  hint?: Label;
  label: string;
  pinLabel?: string;
  toolbar?: number;
  toolbarText?: string;
  pin?: number;
  icon?: string;
  layer?: Layer;
  order?: number;
  fixed?: boolean;
  decorative?: boolean;
  available?: (config: ConfigInput) => boolean;
  validate?: (settings: Settings) => void;
  draw?: (frame: Draw) => void;
  setup?: (ctx: {
    panel: HTMLElement | null;
    state: State;
    options: Theme['options'];
    settings: Settings;
  }) => void | (() => void);
  activate?: (action: Action) => void;
};
