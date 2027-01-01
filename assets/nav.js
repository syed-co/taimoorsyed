(function () {
  document.documentElement.classList.add("js");

  // Shared scroll-reveal. Inner pages hide .reveal until .in is added.
  // The homepage already runs this in an inline script and sets the flag.
  function showReveals(nodes) {
    for (var i = 0; i < nodes.length; i++) nodes[i].classList.add("in");
  }

  function initReveal() {
    if (window.__syedcoRevealInit) return;
    window.__syedcoRevealInit = true;
    var targets = document.querySelectorAll(".reveal, .statement");
    if (!targets.length) return;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window) || reduce) {
      showReveals(targets);
      return;
    }
    try {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
      for (var j = 0; j < targets.length; j++) io.observe(targets[j]);
    } catch (err) {
      showReveals(targets);
    }
  }

  initReveal();

  var header = document.getElementById("header");
  if (!header) return;

  var toggle = header.querySelector(".nav-toggle");
  var menu = header.querySelector(".nav-links");
  var items = header.querySelectorAll(".nav-item.has-sub");
  var desktopQuery = window.matchMedia("(min-width: 861px)");

  function isDesktop() {
    return desktopQuery.matches;
  }

  function setExpanded(item, open) {
    var btn = item.querySelector(".nav-sub-toggle");
    item.classList.toggle("is-open", open);
    item.classList.toggle("is-dismissed", !open);
    if (open) item.classList.remove("is-dismissed");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function closeAllSubs(except) {
    items.forEach(function (item) {
      if (item !== except) {
        item.classList.remove("is-open");
        item.classList.remove("is-dismissed");
        var btn = item.querySelector(".nav-sub-toggle");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  function closeMenu() {
    header.classList.remove("nav-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    }
    closeAllSubs();
  }

  function openMenu() {
    header.classList.add("nav-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close menu");
    }
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      if (header.classList.contains("nav-open")) closeMenu();
      else openMenu();
    });
  }

  items.forEach(function (item) {
    var btn = item.querySelector(".nav-sub-toggle");
    if (!btn) return;
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var open = !item.classList.contains("is-open");
      closeAllSubs(item);
      setExpanded(item, open);
    });
  });

  header.addEventListener("mouseover", function (e) {
    if (!isDesktop()) return;
    var item = e.target.closest(".nav-item.has-sub");
    if (!item || !header.contains(item)) return;
    item.classList.remove("is-dismissed");
    closeAllSubs(item);
    setExpanded(item, true);
  });

  header.addEventListener("mouseleave", function () {
    if (!isDesktop()) return;
    items.forEach(function (item) {
      item.classList.remove("is-dismissed");
    });
    closeAllSubs();
  });

  header.addEventListener("focusin", function (e) {
    if (!isDesktop()) return;
    var item = e.target.closest(".nav-item.has-sub");
    if (!item || !header.contains(item)) {
      closeAllSubs();
      return;
    }
    item.classList.remove("is-dismissed");
    closeAllSubs(item);
    setExpanded(item, true);
  });

  header.addEventListener("focusout", function (e) {
    if (!isDesktop()) return;
    var next = e.relatedTarget;
    if (next && header.contains(next) && next.closest(".nav-item.has-sub")) return;
    closeAllSubs();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var openItem = header.querySelector(".nav-item.has-sub.is-open");
    if (openItem) {
      var btn = openItem.querySelector(".nav-sub-toggle");
      var link = openItem.querySelector(".nav-top a");
      setExpanded(openItem, false);
      openItem.classList.add("is-dismissed");
      if (btn && document.activeElement && openItem.contains(document.activeElement)) {
        (isDesktop() && link ? link : btn).focus();
      }
    }
    if (header.classList.contains("nav-open")) {
      closeMenu();
      if (toggle) toggle.focus();
    }
  });

  document.addEventListener("click", function (e) {
    if (!header.contains(e.target)) {
      closeAllSubs();
      if (!isDesktop()) closeMenu();
    }
  });

  if (menu) {
    menu.addEventListener("click", function (e) {
      var link = e.target.closest("a");
      if (link && !isDesktop()) closeMenu();
    });
  }

  function onViewportChange() {
    closeMenu();
  }

  if (desktopQuery.addEventListener) desktopQuery.addEventListener("change", onViewportChange);
  else if (desktopQuery.addListener) desktopQuery.addListener(onViewportChange);
})();
