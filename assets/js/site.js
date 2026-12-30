/* District AI Guidelines Starter Kit - Progressive Enhancement Script
 * All core navigation, reading, and printing work without JavaScript.
 */
(function () {
  "use strict";

  /* 1. Print buttons (worksheets and quick references) */
  var printButtons = document.querySelectorAll("[data-print]");
  for (var i = 0; i < printButtons.length; i++) {
    printButtons[i].addEventListener("click", function () {
      window.print();
    });
  }

  /* 2. Close mobile navigation <details> when a link inside it is clicked */
  var mobileNav = document.querySelector(".mobile-nav-details");
  if (mobileNav) {
    mobileNav.addEventListener("click", function (event) {
      var target = event.target;
      if (target && target.closest && target.closest("a")) {
        mobileNav.removeAttribute("open");
      }
    });
  }

  /* 3. Highlight active heading in the on-page table of contents */
  var tocLinks = Array.prototype.slice.call(
    document.querySelectorAll(".page-toc-link[href^='#']")
  );
  if (tocLinks.length > 0 && "IntersectionObserver" in window) {
    var headingMap = [];
    for (var j = 0; j < tocLinks.length; j++) {
      var id = tocLinks[j].getAttribute("href").slice(1);
      var heading = document.getElementById(id);
      if (heading) {
        headingMap.push({ heading: heading, link: tocLinks[j] });
      }
    }

    if (headingMap.length > 0) {
      var setActive = function (activeLink) {
        for (var k = 0; k < tocLinks.length; k++) {
          if (tocLinks[k] === activeLink) {
            tocLinks[k].classList.add("is-active");
          } else {
            tocLinks[k].classList.remove("is-active");
          }
        }
      };

      var observer = new IntersectionObserver(
        function (entries) {
          for (var e = 0; e < entries.length; e++) {
            if (entries[e].isIntersecting) {
              for (var m = 0; m < headingMap.length; m++) {
                if (headingMap[m].heading === entries[e].target) {
                  setActive(headingMap[m].link);
                  break;
                }
              }
            }
          }
        },
        {
          rootMargin: "-80px 0px -70% 0px",
          threshold: 0
        }
      );

      for (var n = 0; n < headingMap.length; n++) {
        observer.observe(headingMap[n].heading);
      }
    }
  }

  /* 4. Progressive enhancement: sortable and filterable state alignment table */
  var tableControls = document.querySelector("[data-state-table-controls]");
  if (tableControls) {
    var nextEl = tableControls.nextElementSibling;
    while (nextEl && !nextEl.querySelector("table")) {
      nextEl = nextEl.nextElementSibling;
    }
    var stateTable = nextEl ? nextEl.querySelector("table") : null;
    if (stateTable && stateTable.tBodies && stateTable.tBodies[0]) {
      var tbody = stateTable.tBodies[0];
      var allRows = Array.prototype.slice.call(tbody.rows);
      var headers = Array.prototype.slice.call(stateTable.querySelectorAll("thead th"));

      /* Build filter bar */
      var label = document.createElement("label");
      label.className = "state-filter-label";
      label.setAttribute("for", "state-table-filter");
      label.textContent = "Filter states:";

      var input = document.createElement("input");
      input.type = "search";
      input.id = "state-table-filter";
      input.className = "state-filter-input";
      input.placeholder = "Type state name, code, year, or status...";
      input.setAttribute("aria-label", "Filter state alignment table");

      var countEl = document.createElement("span");
      countEl.className = "state-filter-count";
      countEl.setAttribute("aria-live", "polite");
      countEl.textContent = "Showing " + allRows.length + " of " + allRows.length + " jurisdictions";

      tableControls.appendChild(label);
      tableControls.appendChild(input);
      tableControls.appendChild(countEl);

      var applyFilter = function () {
        var q = input.value.trim().toLowerCase();
        var visible = 0;
        for (var r = 0; r < allRows.length; r++) {
          var text = (allRows[r].textContent || "").toLowerCase();
          var match = !q || text.indexOf(q) !== -1;
          allRows[r].hidden = !match;
          if (match) visible++;
        }
        countEl.textContent = "Showing " + visible + " of " + allRows.length + " jurisdictions";
      };

      input.addEventListener("input", applyFilter);

      /* Make headers sortable */
      var extractSortKey = function (cell, colIdx) {
        var txt = (cell.textContent || "").trim();
        if (colIdx === 1) {
          var m = txt.match(/\((\d+)/);
          return m ? parseInt(m[1], 10) : 0;
        }
        return txt.toLowerCase();
      };

      var currentCol = 0;
      var currentDir = "ascending";

      headers.forEach(function (th, colIdx) {
        var origText = (th.textContent || "").trim();
        th.setAttribute("aria-sort", colIdx === 0 ? "ascending" : "none");
        th.textContent = "";

        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "table-sort-btn";

        var spanText = document.createElement("span");
        spanText.textContent = origText;

        var icon = document.createElement("span");
        icon.className = "table-sort-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = colIdx === 0 ? "▲" : "⇅";

        btn.appendChild(spanText);
        btn.appendChild(icon);
        th.appendChild(btn);

        btn.addEventListener("click", function () {
          var nextDir =
            currentCol === colIdx && currentDir === "ascending" ? "descending" : "ascending";
          currentCol = colIdx;
          currentDir = nextDir;

          headers.forEach(function (otherTh, idx) {
            var otherIcon = otherTh.querySelector(".table-sort-icon");
            if (idx === colIdx) {
              otherTh.setAttribute("aria-sort", nextDir);
              if (otherIcon) otherIcon.textContent = nextDir === "ascending" ? "▲" : "▼";
            } else {
              otherTh.setAttribute("aria-sort", "none");
              if (otherIcon) otherIcon.textContent = "⇅";
            }
          });

          allRows.sort(function (rowA, rowB) {
            var keyA = extractSortKey(rowA.cells[colIdx], colIdx);
            var keyB = extractSortKey(rowB.cells[colIdx], colIdx);
            var cmp = 0;
            if (typeof keyA === "number" && typeof keyB === "number") {
              cmp = keyA - keyB;
            } else {
              cmp = String(keyA).localeCompare(String(keyB));
            }
            return nextDir === "ascending" ? cmp : -cmp;
          });

          for (var i = 0; i < allRows.length; i++) {
            tbody.appendChild(allRows[i]);
          }
        });
      });
    }
  }

  /* 5. Copy buttons for editable template text and AI starter prompts */
  function copyTextToClipboard(text, onSuccess) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(onSuccess).catch(function () {
        fallbackCopyText(text, onSuccess);
      });
    } else {
      fallbackCopyText(text, onSuccess);
    }
  }

  function fallbackCopyText(text, onSuccess) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      if (onSuccess) onSuccess();
    } catch (_err) {
      /* Ignore clipboard errors */
    }
    document.body.removeChild(ta);
  }

  function flashButtonLabel(btn, copiedText) {
    var orig = btn.getAttribute("data-orig-label") || btn.textContent;
    btn.setAttribute("data-orig-label", orig);
    btn.textContent = copiedText || "Copied!";
    btn.classList.add("is-copied");
    if (btn._copyTimer) {
      clearTimeout(btn._copyTimer);
    }
    btn._copyTimer = setTimeout(function () {
      btn.textContent = orig;
      btn.classList.remove("is-copied");
    }, 2200);
  }

  var copyTemplateBtns = document.querySelectorAll("[data-copy-template]");
  for (var ct = 0; ct < copyTemplateBtns.length; ct++) {
    copyTemplateBtns[ct].addEventListener("click", function () {
      var btn = this;
      var bar = btn.closest ? btn.closest(".download-bar") : null;
      var src = bar ? bar.querySelector("[data-template-plain-text]") : null;
      if (!src) return;
      copyTextToClipboard(src.value || src.textContent || "", function () {
        flashButtonLabel(btn, "Copied!");
      });
    });
  }

  var copyPromptBtns = document.querySelectorAll("[data-copy-prompt]");
  for (var cp = 0; cp < copyPromptBtns.length; cp++) {
    copyPromptBtns[cp].addEventListener("click", function () {
      var btn = this;
      var block = btn.closest ? btn.closest(".prompt-block") : null;
      var codeEl = block ? block.querySelector("pre code") : null;
      if (!codeEl) return;
      copyTextToClipboard((codeEl.textContent || "").trim(), function () {
        flashButtonLabel(btn, "Copied!");
      });
    });
  }
})();
