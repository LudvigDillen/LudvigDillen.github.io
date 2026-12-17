/*
 * Interactions for project pages (_layouts/project.liquid):
 * - .proj-compare: before/after slider. A transparent range input covers the
 *   image, so it can be dragged anywhere and used with the arrow keys. An
 *   optional .proj-compare-picker after it switches between example pairs.
 * - [role="tablist"]: tabs. Each tab's aria-controls names the panel it shows;
 *   the other tabs in the same list hide theirs. Tab lists can be nested.
 */
(function () {
  "use strict";

  document.querySelectorAll(".proj-compare").forEach(function (box) {
    var range = box.querySelector(".proj-compare-range");
    if (!range) return;
    var update = function () {
      box.style.setProperty("--pos", range.value + "%");
      box.style.setProperty("--pos-r", 100 - range.value + "%");
    };
    range.addEventListener("input", update);
    update();

    // Optional example picker right after the slider: swaps both images and labels.
    var picker = box.nextElementSibling;
    if (!picker || !picker.classList.contains("proj-compare-picker")) return;
    var before = box.querySelector(".proj-compare-before");
    var after = box.querySelector(".proj-compare-after");
    var beforeLabel = box.querySelector(".proj-compare-label.is-before");
    var afterLabel = box.querySelector(".proj-compare-label.is-after");
    var picks = Array.prototype.slice.call(picker.querySelectorAll(".proj-compare-pick"));
    picks.forEach(function (pick) {
      // Warm the cache, so switching is instant.
      pick.addEventListener(
        "pointerenter",
        function () {
          new Image().src = pick.getAttribute("data-before");
          new Image().src = pick.getAttribute("data-after");
        },
        { once: true }
      );
      pick.addEventListener("click", function () {
        before.src = pick.getAttribute("data-before");
        after.src = pick.getAttribute("data-after");
        beforeLabel.innerHTML = pick.getAttribute("data-before-label");
        afterLabel.innerHTML = pick.getAttribute("data-after-label");
        before.alt = beforeLabel.textContent;
        after.alt = afterLabel.textContent;
        picks.forEach(function (p) {
          p.setAttribute("aria-pressed", p === pick ? "true" : "false");
        });
      });
    });
  });

  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));

    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", selected ? "true" : "false");
        t.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
      if (focus) tab.focus();
    };

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        select(tab, false);
      });
      tab.addEventListener("keydown", function (e) {
        var step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        select(tabs[(i + step + tabs.length) % tabs.length], true);
      });
    });

    var initial = tabs.filter(function (t) {
      return t.getAttribute("aria-selected") === "true";
    })[0];
    if (initial) select(initial, false);
  });
})();
