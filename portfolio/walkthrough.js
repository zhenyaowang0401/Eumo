'use strict';

(() => {
  function setupWalkthrough() {
    const viewer = document.querySelector('#walkthrough');
    const tabList = viewer?.querySelector('[data-walkthrough-tabs]');
    const panelList = viewer?.querySelector('[data-walkthrough-panels]');
    if (!tabList || !panelList) return;

    const panels = new Map([...panelList.querySelectorAll('section.walkthrough-panel[id]')]
      .map(panel => ['#' + panel.id, panel]));
    const tabs = [...tabList.querySelectorAll('a[href^="#"]')];
    const byHash = new Map(tabs.map(tab => [tab.hash, tab]));
    if (!tabs.length || tabs.length !== byHash.size || tabs.length !== panels.size ||
        tabs.some(tab => !panels.has(tab.hash))) return;

    tabList.setAttribute('role', 'tablist');
    if (!tabList.hasAttribute('aria-label') && !tabList.hasAttribute('aria-labelledby')) {
      tabList.setAttribute('aria-label', 'Product walkthrough');
    }
    for (const tab of tabs) {
      const panel = panels.get(tab.hash);
      if (!tab.id) tab.id = 'walkthrough-tab-' + panel.id;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      const originalLabel = panel.getAttribute('aria-labelledby');
      if (originalLabel) panel.dataset.walkthroughLabel = originalLabel;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
    }

    function select(active) {
      for (const tab of tabs) {
        const selected = tab === active;
        tab.tabIndex = selected ? 0 : -1;
        tab.setAttribute('aria-selected', String(selected));
        panels.get(tab.hash).hidden = !selected;
      }
      if (tabList.scrollWidth > tabList.clientWidth) {
        const rail = tabList.getBoundingClientRect();
        const button = active.getBoundingClientRect();
        const leftOverflow = button.left - rail.left;
        const rightOverflow = button.right - rail.right;
        tabList.scrollLeft += leftOverflow < 0 ? leftOverflow : Math.max(0, rightOverflow);
      }
    }

    function updateHash(hash, method) {
      if (location.hash === hash) return true;
      try {
        history[method](history.state, '', hash);
        return true;
      } catch {
        return false;
      }
    }

    function scrollToViewer(hash) {
      requestAnimationFrame(() => {
        if (location.hash === hash) viewer.scrollIntoView({block: 'start'});
      });
    }

    function selectFromLocation() {
      const hash = location.hash;
      const tab = byHash.get(hash);
      if (!tab) return;
      select(tab);
      scrollToViewer(hash);
    }

    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href^="#"]');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const tab = byHash.get(link.hash);
      if (!tab) return;

      select(tab);
      if (link === tab) {
        event.preventDefault();
        updateHash(tab.hash, 'replaceState');
      } else if (updateHash(tab.hash, 'pushState')) {
        event.preventDefault();
        viewer.focus({preventScroll: true});
        scrollToViewer(tab.hash);
      }
    });

    tabList.addEventListener('keydown', event => {
      const index = tabs.indexOf(event.target);
      if (index === -1) return;
      let next;
      switch (event.key) {
        case 'ArrowLeft':
        case 'ArrowUp': next = (index + tabs.length - 1) % tabs.length; break;
        case 'ArrowRight':
        case 'ArrowDown': next = (index + 1) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      const tab = tabs[next];
      select(tab);
      tab.focus({preventScroll: true});
      updateHash(tab.hash, 'replaceState');
    });

    select(tabs[0]);
    selectFromLocation();
    window.addEventListener('hashchange', selectFromLocation);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupWalkthrough, {once: true});
  } else {
    setupWalkthrough();
  }
})();
