const { calcTargets } = require('./tdee');

const OVERRIDES_KEY = 'targetOverrides';

const TARGET_FIELDS = [
  { key: 'calories', name: '每日热量', unit: 'kcal', max: 10000 },
  { key: 'protein', name: '蛋白质', unit: 'g', max: 1000 },
  { key: 'carbs', name: '碳水化合物', unit: 'g', max: 1000 },
  { key: 'fat', name: '脂肪', unit: 'g', max: 1000 },
  { key: 'fiber', name: '膳食纤维', unit: 'g', max: 200 },
  { key: 'vitaminA', name: '维生素A', unit: 'μg', max: 10000 },
  { key: 'vitaminC', name: '维生素C', unit: 'mg', max: 5000 },
  { key: 'calcium', name: '钙', unit: 'mg', max: 5000 },
  { key: 'magnesium', name: '镁', unit: 'mg', max: 2000 },
  { key: 'iron', name: '铁', unit: 'mg', max: 200 },
  { key: 'zinc', name: '锌', unit: 'mg', max: 100 }
];

function loadOverrides() {
  let raw = null;
  try {
    raw = wx.getStorageSync(OVERRIDES_KEY);
  } catch (err) {
    console.error('load target overrides failed:', err);
  }
  const result = {};
  if (!raw || typeof raw !== 'object') return result;
  for (const field of TARGET_FIELDS) {
    const v = raw[field.key];
    if (typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= field.max) {
      result[field.key] = v;
    }
  }
  return result;
}

function saveOverrides(overrides) {
  wx.setStorageSync(OVERRIDES_KEY, overrides);
}

function clearOverrides() {
  try {
    wx.removeStorageSync(OVERRIDES_KEY);
  } catch (err) {
    console.error('clear target overrides failed:', err);
  }
}

// 用自定义值覆盖推算值；热量被自定义后，不再展示“兜底”提示
function applyOverrides(base, overrides) {
  if (!base) return base;
  const keys = Object.keys(overrides || {});
  if (keys.length === 0) return base;
  const merged = Object.assign({}, base, overrides);
  if (overrides.calories != null) {
    merged.clamped = false;
  }
  return merged;
}

function getEffectiveTargets(profile) {
  const base = profile ? calcTargets(profile) : null;
  return applyOverrides(base, loadOverrides());
}

module.exports = {
  TARGET_FIELDS,
  loadOverrides,
  saveOverrides,
  clearOverrides,
  applyOverrides,
  getEffectiveTargets
};
