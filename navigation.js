// Independent navigation safety-net. Runs even if the main app script has a runtime issue.
(() => {
  const labels = {overview:"Overview", squad:"Squad", tactics:"Tactics", discussion:"Discussion", jersey:"Jersey studio", matches:"Matches", coach:"AI Coach"};
  const fallback = {
    overview: '<h2>Team operations</h2><p>Choose a section from the menu.</p>',
    squad: '<h2>Squad members</h2><p>Player roster and captain controls.</p><p>If the roster is empty, players must join using the private team code.</p>',
    tactics: '<h2>Tactics board</h2><p>Formation planning: 4–3–3 · 4–4–2 · 3–5–2 · 4–2–3–1</p>',
    discussion: '<h2>Discussion</h2><p>Team discussion preview.</p>',
    jersey: '<h2>Jersey studio</h2><p>Home and away kit preview.</p>',
    matches: '<h2>Match centre</h2><p>Fixtures and results.</p>',
    coach: '<h2>AI Coach</h2><p>Match preparation preview.</p>'
  };
  function navigate(page) {
    if (!labels[page]) return;
    document.querySelectorAll('.nav').forEach(b => b.classList.toggle('active', b.dataset.page === page));
    const crumb = document.getElementById('crumb');
    const workspace = document.getElementById('workspace');
    if (crumb) crumb.textContent = labels[page];
    if (!workspace) return;
    try {
      if (typeof window.go === 'function') {
        window.go(page);
        if (crumb) crumb.textContent = labels[page];
        return;
      }
    } catch (err) {
      console.error('Main page renderer failed:', err);
    }
    workspace.innerHTML = '<div class="section-head"><div><div class="eyebrow">PRIME ROYAL FC</div><h2>' + labels[page] + '</h2></div></div><div class="empty">' + fallback[page] + '</div>';
  }
  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const nav = target.closest('.nav[data-page]');
    const shortcut = target.closest('[data-go]');
    if (nav) { event.preventDefault(); navigate(nav.dataset.page); }
    else if (shortcut) { event.preventDefault(); navigate(shortcut.dataset.go); }
  }, true);
})();