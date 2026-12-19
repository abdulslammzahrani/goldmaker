import type { NavItem } from '../types/navigation';

/**
 * Screens shown in the initial launch.
 *
 * Only screens backed by real data are enabled. The others (GodView, trading,
 * prediction workflow, intel, institutional, calendar) currently show hardcoded
 * or random numbers, so they stay hidden until they are wired to real sources.
 *
 * Set VITE_SHOW_DEMO_SCREENS=true (e.g. in a preview deployment) to show everything.
 */
const LAUNCH_SCREENS: NavItem[] = ['speculation', 'news'];

const SHOW_DEMO_SCREENS = import.meta.env.VITE_SHOW_DEMO_SCREENS === 'true';

export const DEFAULT_SCREEN: NavItem = 'speculation';

export function isScreenEnabled(screen: NavItem): boolean {
  return SHOW_DEMO_SCREENS || LAUNCH_SCREENS.includes(screen);
}

/** Widgets inside real screens that still show static or random numbers. */
export const SHOW_DEMO_WIDGETS = SHOW_DEMO_SCREENS;
