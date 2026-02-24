const els = {
  toggleBtn: document.getElementById("toggleBtn"),
  threshold: document.getElementById("threshold"),
  attack: document.getElementById("attack"),
  release: document.getElementById("release"),
  makeup: document.getElementById("makeup"),
  thresholdVal: document.getElementById("thresholdVal"),
  attackVal: document.getElementById("attackVal"),
  releaseVal: document.getElementById("releaseVal"),
  makeupVal: document.getElementById("makeupVal"),
  safeMode: document.getElementById("safeMode"),
  reset: document.getElementById("reset")
};

const defaults = {
  enabled: false,
  threshold: -12,
  ratio: 20,
  attack: 0.003,
  release: 0.08,
  makeup: 1.0
};

function setUI(s) {
  els.threshold.value = s.threshold;
  els.attack.value = s.attack;
  els.release.value = s.release;
  els.makeup.value = s.makeup;

  els.thresholdVal.textContent = `${s.threshold} dB`;
  els.attackVal.textContent = `${Number(s.attack).toFixed(3)}s`;
  els.releaseVal.textContent = `${Number(s.release).toFixed(2)}s`;
  els.makeupVal.textContent = `${Number(s.makeup).toFixed(2)}x`;
}

async function getSettings() {
  const res = await chrome.runtime.sendMessage({ type: "GET_SETTINGS" });
  return res.settings;
}

async function pushSettings(partial) {
  const current = await getSettings();
  const next = { ...current, ...partial };
  await chrome.runtime.sendMessage({ type: "SETTINGS_UPDATE", settings: next });
  setUI(next);
}

function hookSlider(sliderEl, key, parser = Number) {
  sliderEl.addEventListener("input", () => {
    const v = parser(sliderEl.value);
    const partial = { [key]: v };
    pushSettings(partial);
  });
}

(async function init() {
  const s = await getSettings();
  setUI(s);

  els.toggleBtn.addEventListener("click", async () => {
    const res = await chrome.runtime.sendMessage({ type: "TOGGLE" });
  });

  hookSlider(els.threshold, "threshold");
  hookSlider(els.attack, "attack");
  hookSlider(els.release, "release");
  hookSlider(els.makeup, "makeup");

  els.safeMode.addEventListener("click", () => {
    pushSettings({
      threshold: -14,
      ratio: 20,
      attack: 0.003,
      release: 0.12,
      makeup: 1.0
    });
  });

  els.reset.addEventListener("click", () => pushSettings(defaults));
})();