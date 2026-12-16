/*
 * Small UI touches:
 * - Elements marked [data-reveal] that start below the fold fade in when they
 *   scroll into view (items already on screen are left alone, so nothing flashes).
 * - Publication cards are revealed with a short stagger.
 */
(function () {
  "use strict";

  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (!items.length) return;

  var fold = window.innerHeight * 0.92;
  var pending = items.filter(function (el) {
    return el.getBoundingClientRect().top > fold;
  });
  pending.forEach(function (el) {
    el.classList.add("reveal-pending");
  });

  var observer = new IntersectionObserver(
    function (entries) {
      var delay = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        observer.unobserve(el);
        setTimeout(function () {
          el.classList.add("reveal-in");
          el.classList.remove("reveal-pending");
        }, delay);
        delay += 70;
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  pending.forEach(function (el) {
    observer.observe(el);
  });
})();
