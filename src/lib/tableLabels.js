/**
 * On phones, .data-table rows are shown as cards (see responsive.css). Each cell needs to know
 * its column name so the card can label it, so this copies every <th> text onto the matching
 * <td> as data-label. Cells with a lot of text get data-wide so the card gives them a full row.
 *
 * Runs once at start-up and watches the page, so every table (now and future) is covered
 * without changing the table components.
 */
const LONG_TEXT = 38;

function labelTable(table) {
  const headers = [...table.querySelectorAll("thead th")].map(th => th.textContent.trim());
  if (!headers.length) return;
  table.querySelectorAll("tbody tr").forEach(tr => {
    let col = 0;
    [...tr.children].forEach(td => {
      const span = Number(td.getAttribute("colspan")) || 1;
      if (span === 1) {
        const label = headers[col] || "";
        if (td.dataset.label !== label) td.dataset.label = label;
        const wide = td.textContent.trim().length > LONG_TEXT;
        if (wide) td.dataset.wide = "";
        else delete td.dataset.wide;
      }
      col += span;
    });
  });
}

export function startTableLabels() {
  if (typeof window === "undefined" || !("MutationObserver" in window)) return;
  let queued = false;
  const run = () => {
    queued = false;
    document.querySelectorAll("table.data-table").forEach(labelTable);
  };
  const schedule = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(run);
    }
  };
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
  schedule();
}
