const STORAGE_KEY = 'pixel-edit-ui-scale';
const DOCKVIEW_KEY = 'dockview_layout';
const CHANGE_EVENT = 'ui-scale-changed';

export const UI_SCALE_PRESETS = [
  { value: 0.8, labelKey: 'settings.uiScaleSmall' },
  { value: 1, labelKey: 'settings.uiScaleMedium' },
  { value: 1.2, labelKey: 'settings.uiScaleLarge' },
];

// Side panels keep a fixed width in layout pixels, so they noticeably grow or
// shrink on screen when the app scale changes. The canvas takes the remainder.
const BASE_PANEL_WIDTHS = { toolbar: 150, settings: 220 };

export function getUiScale() {
  const saved = Number(localStorage.getItem(STORAGE_KEY));
  return UI_SCALE_PRESETS.some((preset) => preset.value === saved) ? saved : 1;
}

function fitDockviewLayout(scale) {
  try {
    const raw = localStorage.getItem(DOCKVIEW_KEY);
    if (!raw) return false;
    const layout = JSON.parse(raw);
    const root = layout?.grid?.root;
    if (!Array.isArray(root?.data)) return false;

    const layoutWidth = Math.max(400, Math.round((window.innerWidth - 10) / scale));
    let sideTotal = 0;
    let canvasLeaf = null;

    for (const leaf of root.data) {
      const id = leaf?.data?.views?.[0];
      if (id === 'canvas') {
        canvasLeaf = leaf;
      } else if (BASE_PANEL_WIDTHS[id]) {
        leaf.size = BASE_PANEL_WIDTHS[id];
        sideTotal += leaf.size;
      } else if (typeof leaf.size === 'number') {
        sideTotal += leaf.size;
      }
    }
    if (!canvasLeaf) return false;

    canvasLeaf.size = Math.max(80, layoutWidth - sideTotal);
    root.width = layoutWidth;
    localStorage.setItem(DOCKVIEW_KEY, JSON.stringify(layout));
    return true;
  } catch {
    return false;
  }
}

export function setUiScale(value) {
  const previous = getUiScale();
  if (previous === value) return;

  localStorage.setItem(STORAGE_KEY, String(value));
  document.documentElement.style.setProperty('--ui-scale', String(value));
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { value } }));

  // The editor layout needs its pixel sizes refitted and reloaded.
  // Other pages update instantly because they have no fixed panel sizes.
  if (fitDockviewLayout(value)) {
    window.location.reload();
  }
}

export function initUiScale() {
  document.documentElement.style.setProperty('--ui-scale', String(getUiScale()));
}
