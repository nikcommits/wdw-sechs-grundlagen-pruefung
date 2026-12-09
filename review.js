(() => {
  const key = 'wdw-review-sechs-grundlagen-01-v1';
  let notes = {};
  try { notes = JSON.parse(localStorage.getItem(key) || '{}'); } catch { notes = {}; }
  const save = () => { try { localStorage.setItem(key, JSON.stringify(notes)); return true; } catch { return false; } };
  const banner = document.createElement('section');
  banner.className = 'review-banner';
  banner.setAttribute('aria-label', 'Hinweise zur Prüfung');
  banner.innerHTML = '<strong>Handout zur Durchsicht</strong><span>Mit „+“ neben einem Abschnitt kannst du eine Änderung oder Frage festhalten. Die Einträge bleiben in diesem Browser gespeichert. Lade sie anschließend herunter und sende die Datei zurück.</span><div class="review-actions"><button class="review-button" id="review-download" type="button">Anmerkungen herunterladen</button><button class="review-button secondary" id="review-copy" type="button">Anmerkungen kopieren</button></div><p class="review-hint" id="review-status" role="status"></p>';
  document.body.insertBefore(banner, document.querySelector('#handout'));
  const dialog = document.createElement('dialog');
  dialog.className = 'review-dialog';
  dialog.innerHTML = '<form><h2>Änderung zum Abschnitt</h2><p class="review-context"></p><label for="review-note">Was soll geändert oder geprüft werden?</label><textarea id="review-note" placeholder="Zum Beispiel: Übersetzung prüfen oder Formulierung ändern"></textarea><p class="review-hint">Die Anmerkung wird nur auf diesem Gerät gespeichert.</p><div class="review-actions"><button class="review-button" type="submit">Speichern</button><button class="review-button secondary" type="button" data-close>Schließen</button></div></form>';
  document.body.append(dialog);
  const area = dialog.querySelector('textarea');
  const status = banner.querySelector('#review-status');
  const items = [];
  let current = null;
  for (const [pageIndex, page] of [...document.querySelectorAll('.page')].entries()) {
    const heading = page.querySelector('.page__content h1')?.textContent.trim() || `Seite ${pageIndex + 1}`;
    const blocks = page.querySelectorAll('.page__content > p, .page__content > ol > li, .page__content > ul > li, .page__content > .component');
    for (const [index, block] of [...blocks].entries()) {
      const id = `p${pageIndex + 1}-b${index + 1}`;
      const excerpt = block.innerText.trim();
      if (!excerpt) continue;
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'review-mark'; button.textContent = '+';
      button.setAttribute('aria-label', `Anmerkung zu ${heading}, Abschnitt ${index + 1}`);
      block.classList.add('review-target'); block.append(button);
      const item = { id, heading, excerpt, page: pageIndex + 1, button };
      items.push(item);
      const refresh = () => { button.classList.toggle('has-note', Boolean(notes[id])); button.textContent = notes[id] ? '✓' : '+'; };
      refresh(); item.refresh = refresh;
      button.addEventListener('click', () => { current = item; dialog.querySelector('.review-context').textContent = excerpt; area.value = notes[id] || ''; dialog.showModal(); area.focus(); });
    }
  }
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('form').addEventListener('submit', event => { event.preventDefault(); const text = area.value.trim(); if (text) notes[current.id] = text; else delete notes[current.id]; const stored = save(); current.refresh(); status.textContent = stored ? 'Anmerkung gespeichert.' : 'Speichern im Browser nicht möglich. Bitte Anmerkungen jetzt herunterladen.'; dialog.close(); });
  function report() { const selected = items.filter(item => notes[item.id]); if (!selected.length) { status.textContent = 'Es gibt noch keine Anmerkungen.'; return null; } return 'Anmerkungen: Die sechs Grundlagen – Einführung\n\n' + selected.map(item => `Seite ${item.page} · ${item.heading}\nAbschnitt: ${item.excerpt}\nÄnderungswunsch: ${notes[item.id]}`).join('\n\n---\n\n') + '\n'; }
  banner.querySelector('#review-download').addEventListener('click', () => { const text = report(); if (!text) return; const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = 'anmerkungen-sechs-grundlagen.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); status.textContent = 'Datei heruntergeladen. Bitte sende sie zurück.'; });
  banner.querySelector('#review-copy').addEventListener('click', async () => { const text = report(); if (!text) return; try { await navigator.clipboard.writeText(text); status.textContent = 'Anmerkungen kopiert. Du kannst sie jetzt einfügen und senden.'; } catch { status.textContent = 'Kopieren nicht möglich. Bitte lade die Datei herunter.'; } });
})();
