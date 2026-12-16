function localized(en, de) {
  return document.documentElement.lang === "de" ? de : en;
}

function showCopy(el, en, de) {
  el.dataset.en = en;
  el.dataset.de = de;
  el.textContent = localized(en, de);
}

const languageButton = document.getElementById("language");

function setLanguage(lang) {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-de]").forEach(el => {
    showCopy(el, el.dataset.en || el.textContent, el.dataset.de);
  });
  languageButton.lang = localized("de", "en");
  languageButton.textContent = localized("Deutsch", "English");
}

setLanguage(new URL(location.href).searchParams.get("lang") === "de" ? "de" : "en");

languageButton.addEventListener("click", () => {
  const url = new URL(location.href);
  const lang = localized("de", "en");
  url.searchParams.set("lang", lang);
  history.replaceState(null, "", url);
  setLanguage(lang);
});
