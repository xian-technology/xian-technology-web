(() => {
  const menu = () => document.getElementById("mobile-menu");
  const dropdown = () => document.querySelector("#site-nav details");

  function closeMenus() {
    menu()?.setAttribute("aria-expanded", "false");
    dropdown()?.removeAttribute("open");
  }

  document.addEventListener("click", event => {
    const button = event.target.closest("#mobile-menu");
    if (button) {
      const wasOpen = button.getAttribute("aria-expanded") === "true";
      closeMenus();
      button.setAttribute("aria-expanded", String(!wasOpen));
      if (!wasOpen && event.detail === 0) document.querySelector("#site-nav a").focus();
    } else if (!event.target.closest("#site-nav summary")) {
      closeMenus();
    }
  });
  document.addEventListener("focusin", event => {
    if (!event.target.closest(".site-header")) closeMenus();
    else if (!event.target.closest("details")) dropdown()?.removeAttribute("open");
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (dropdown()?.open) {
      dropdown().open = false;
      dropdown().querySelector("summary").focus();
    } else if (menu()?.getAttribute("aria-expanded") === "true") {
      closeMenus();
      menu().focus();
    }
  });
})();

(() => {
  function showSearch() {
    const dialog = document.getElementById("search-dialog");
    if (!dialog || dialog.open) return;
    const search = dialog.querySelector("input");
    const list = dialog.querySelector("#matches");
    const empty = dialog.querySelector("#no-results");
    const entries = JSON.parse(dialog.dataset.index);

    function filter() {
      const query = search.value.toLowerCase().trim();
      const links = [];
      for (const entry of entries) {
        const {title, category, subtitle, keywords, href, badge} = entry;
        const text = [title, category, subtitle, ...keywords].join(" ").toLowerCase();
        if (!text.includes(query)) continue;
        const link = document.createElement("a");
        link.href = href;
        const label = document.createElement("small");
        label.textContent = badge === "Planned" ? "Planned" : category;
        link.append(title, label);
        link.onclick = () => dialog.close();
        links.push(link);
      }
      list.replaceChildren(...links);
      list.scrollTop = 0;
      empty.hidden = links.length > 0;
    }

    dialog.querySelector("#close-search").onclick = () => dialog.close();
    dialog.onkeydown = event => {
      const first = list.firstElementChild;
      if (!first) return;
      if (event.key === "Enter" && event.target === search) first.click();
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const active = list.querySelector(":focus");
        if (event.key === "ArrowDown") (active?.nextElementSibling || first).focus();
        else (active?.previousElementSibling || search).focus();
      }
    };
    search.value = "";
    search.oninput = filter;
    filter();
    dialog.showModal();
    search.focus();
  }

  document.addEventListener("click", event => {
    if (event.target.closest("#open-search")) showSearch();
    if (event.target.id === "search-dialog") event.target.close();
  });
  document.addEventListener("keydown", event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      showSearch();
    }
    if (event.key === "Escape") document.getElementById("image-lightbox-close")?.click();
  });
})();
