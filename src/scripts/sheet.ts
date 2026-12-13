// The scroll sample: the note nearest the middle of the screen decides what the panel shows.
import { FINDINGS, type Tone } from '../data/sample';

// Which severities fail the job at each --fail-on level.
const BLOCKS: Record<string, string[]> = {
  'action-required': ['action required'],
  warning: ['action required', 'warning'],
  never: [],
};
const SCAN_VIEWS = ['findings', 'code', 'map'];

const sheet = document.querySelector<HTMLElement>('[data-sheet]');
const panel = sheet?.querySelector<HTMLElement>('[data-panel]');

if (sheet && panel) {
  const wide = matchMedia('(min-width: 900px)');
  const notes = [...sheet.querySelectorAll<HTMLElement>('[data-note]')];
  const lead = sheet.querySelector<SVGSVGElement>('[data-lead-layer]')!;
  const order: Tone[] = FINDINGS.map((finding) => finding.id);
  let view = 'findings';
  let focus = 'all';
  let level = 'action-required';
  let current = -1;
  let frame = 0;

  const all = <T extends Element>(selector: string) => [...panel.querySelectorAll<T>(selector)];
  const press = (button: HTMLElement, on: boolean) => button.setAttribute('aria-pressed', String(on));

  function renderGate() {
    const failing = FINDINGS.filter((finding) => BLOCKS[level]!.includes(finding.severity));
    all<HTMLElement>('[data-level]').forEach((button) => press(button, button.dataset.level === level));
    all<HTMLElement>('[data-gate-item]').forEach((item) => item.classList.toggle('is-failing', failing.some((finding) => finding.id === item.dataset.gateItem)));
    const gate = panel!.querySelector<HTMLElement>('[data-gate]')!;
    gate.dataset.exit = failing.length ? '1' : '0';
    gate.textContent = failing.length
      ? `Exit code 1: the job fails on ${failing.length} finding${failing.length > 1 ? 's' : ''}.`
      : 'Exit code 0: the job passes.';
  }

  function render() {
    panel!.dataset.view = view;
    panel!.dataset.focus = focus;
    all<HTMLElement>('[data-pane]').forEach((pane) => (pane.hidden = pane.dataset.pane !== view));
    const shown = focus === 'all' ? 'framework' : focus;
    all<HTMLElement>('[data-code]').forEach((code) => (code.hidden = code.dataset.code !== shown));
    all<HTMLElement>('[data-flow]').forEach((flow) => flow.classList.toggle('is-quiet', focus !== 'all' && flow.dataset.flow !== focus));
    all<HTMLElement>('[data-tab]').forEach((tab) => press(tab, tab.dataset.tab === view));
    const layer = SCAN_VIEWS.includes(view) ? 'scan' : view;
    all<HTMLElement>('[data-rail]').forEach((step) => press(step, step.dataset.rail === layer));
    renderGate();

    const body = panel!.querySelector<HTMLElement>('.panel-body')!;
    const target = view === 'findings' && focus !== 'all' ? panel!.querySelector<HTMLElement>(`[data-flow="${focus}"]`) : null;
    const top = target ? target.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 12 : 0;
    body.scrollTop = Math.max(0, top);
    drawLead();
  }

  function activate(index: number) {
    current = index;
    const note = notes[index]!;
    view = note.dataset.view!;
    focus = note.dataset.focus!;
    notes.forEach((item, i) => item.classList.toggle('is-active', i === index));
    render();
    // The margin threads care about how many pins have been reached, not how many notes.
    const reached = notes.slice(0, index + 1).filter((item) => item.querySelector('[data-pin]')).length;
    window.dispatchEvent(new CustomEvent('neukee:note', { detail: reached }));
  }

  // An elbow line from the active heading to the thing in the panel it talks about.
  function drawLead() {
    const note = notes[current];
    const selector = note?.dataset.lead;
    const from = (note?.querySelector('.hl') ?? note?.querySelector('h4'))?.getClientRects();
    const target = selector ? panel!.querySelector<HTMLElement>(selector) : null;
    lead.classList.remove('is-on');
    if (!wide.matches || !from?.length || !target || note!.dataset.view !== view) return;
    const start = from[from.length - 1]!;
    const end = target.getBoundingClientRect();
    const box = panel!.getBoundingClientRect();
    // A heading with a status pill beside it: start the line after the pill.
    const pill = note!.querySelector('h3 .status-pill')?.getBoundingClientRect();
    const x = (pill && Math.abs(pill.top - start.top) < start.height ? pill.right : start.right) + 10;
    const y = start.bottom - start.height * 0.45;
    const toY = end.top + end.height / 2;
    const toX = end.left - 6;
    if (y < 80 || y > innerHeight - 20 || toY < box.top + 20 || toY > box.bottom - 20 || toX <= x) return;
    const mid = Math.max(x + 8, box.left - 16);
    lead.querySelector('path')!.setAttribute('d', `M${x} ${y}H${mid}V${toY}H${toX}`);
    const dot = lead.querySelector('circle')!;
    dot.setAttribute('cx', String(toX));
    dot.setAttribute('cy', String(toY));
    lead.classList.add('is-on');
  }

  function onScroll() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      let index = 0;
      // Narrow screens have no pinned panel, so scrolling leaves it alone.
      if (wide.matches) notes.forEach((note, i) => { if (note.getBoundingClientRect().top < innerHeight * 0.55) index = i; });
      if (index !== current) activate(index);
      else drawLead();
    });
  }

  panel.addEventListener('click', (event) => {
    const target = (event.target as Element).closest<HTMLElement>('[data-open], [data-tab], [data-next], [data-rail], [data-level]');
    if (!target) return;
    if (target.dataset.open) {
      view = 'code';
      focus = target.dataset.open;
    } else if (target.dataset.tab) {
      view = target.dataset.tab;
    } else if (target.dataset.show) {
      view = target.dataset.show;
      focus = 'all';
    } else if (target.dataset.level) {
      level = target.dataset.level;
    } else {
      focus = order[(order.indexOf(focus as Tone) + 1) % order.length]!;
      view = 'code';
    }
    render();
  });
  panel.querySelector('.panel-body')!.addEventListener('scroll', drawLead, { passive: true });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  sheet.addEventListener('toggle', onScroll, true);
  document.fonts.ready.then(onScroll);
  onScroll();
}
