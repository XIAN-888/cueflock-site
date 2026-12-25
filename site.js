(() => {
    "use strict";
    // Respect an explicit script before considering a Chinese regional variant.
    const supported = tag => Object.prototype.hasOwnProperty.call(cueText, tag);
    function locale(input) {
        const [base, ...parts] = String(input || "").replaceAll("_", "-").toLowerCase().split("-");
        if (base === "zh") {
            if (parts.includes("hans")) return "zh-Hans";
            return parts.some(p => ["hant", "tw", "hk", "mo"].includes(p)) ? "zh-Hant" : "zh-Hans";
        }
        if (base === "pt") return "pt-BR";
        return supported(base) ? base : null;
    }
    const page = document.body.dataset.page;
    const privacy = page === "privacy";
    const picker = document.getElementById("lang");
    const current = new URL(location.href);
    const local = current.protocol === "file:";
    function update(lang) {
        const copy = cueText[lang];
        document.documentElement.lang = lang;
        document.title = copy.brand + " · " + copy[page];
        document.querySelector('meta[name="description"]').content = copy[privacy ? "summary" : "intro"];
        for (const node of document.querySelectorAll("[data-i18n]")) {
            node.textContent = copy[node.dataset.i18n];
        }
        if (!privacy) document.querySelector("figure img").alt = copy.illustration;
        const root = privacy ? "../" : "./";
        const suffix = (local ? "index.html" : "") + "?lang=" + lang;
        const paths = {home: root+suffix, support: root+suffix+"#support", privacy: root+"privacy/"+suffix};
        for (const a of document.querySelectorAll("[data-link]")) a.href = paths[a.dataset.link];
        picker.value = lang;
    }
    const prefs = navigator.languages?.length ? navigator.languages : [navigator.language];
    const choice = locale(current.searchParams.get("lang")) || [...prefs].map(locale).find(Boolean) || "en";
    update(choice);
    document.getElementById("picker").hidden = false;
    picker.addEventListener("change", () => {
        if (!supported(picker.value)) return;
        update(picker.value);
        if (!local) {
            const url = new URL(location.href);
            url.searchParams.set("lang", picker.value);
            history.replaceState(null, "", url.href);
        }
    });
})();
