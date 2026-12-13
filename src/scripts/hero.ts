import { FINDINGS } from '../data/sample';
import { buildThreads, smoothLoop, type Point } from './geometry';

const ENTRIES = 3000;
const art = document.querySelector<HTMLElement>('[data-art]');
const group = art?.querySelector<SVGGElement>('[data-threads]');
const button = art?.querySelector<HTMLButtonElement>('[data-untangle]');
const count = document.querySelector<HTMLElement>('[data-count]');
const unit = document.querySelector<HTMLElement>('[data-unit]');

if (art && group && button && count && unit) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const threads = buildThreads();
  const paths = threads.map((thread) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('class', `thread tone-${thread.tone}`);
    group.append(path);
    return path;
  });
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const ease = (t: number) => t * t * (3 - 2 * t);

  // progress: 0 is the tangled ball, 1 is three clean lanes.
  function draw(progress: number) {
    threads.forEach((thread, i) => {
      const k = ease(clamp((progress - thread.delay) / (1 - thread.delay)));
      const points = thread.loop.map(([x, y], j): Point => [x + (thread.line[j]![0] - x) * k, y + (thread.line[j]![1] - y) * k]);
      paths[i]!.setAttribute('d', smoothLoop(points));
      if (thread.tone === 'stray') paths[i]!.style.opacity = String(1 - k);
    });
    const entries = Math.round(ENTRIES * Math.pow(FINDINGS.length / ENTRIES, ease(progress)));
    count!.textContent = entries.toLocaleString('en-US');
    unit!.textContent = progress === 1 ? 'findings' : 'lockfile entries';
  }

  function setState(state: 'idle' | 'busy' | 'done') {
    art!.dataset.state = state;
    button!.disabled = state === 'busy';
    button!.textContent = state === 'idle' ? 'Untangle it' : state === 'busy' ? 'Untangling' : 'Tangle it again';
  }

  function run(from: number, to: number) {
    const duration = calm.matches ? 0 : to > from ? 1900 : 900;
    const started = performance.now();
    setState('busy');
    const step = (now: number) => {
      const t = duration ? clamp((now - started) / duration) : 1;
      const progress = from + (to - from) * t;
      draw(progress);
      art!.classList.toggle('is-settling', to === 1 && progress > 0.82);
      if (t < 1) requestAnimationFrame(step);
      else setState(to === 1 ? 'done' : 'idle');
    };
    step(started);
  }

  draw(0);
  setState('idle');
  button.hidden = false;
  art.dataset.ready = '';
  button.addEventListener('click', () => (art.dataset.state === 'done' ? run(1, 0) : run(0, 1)));
  art.querySelector('.drawing')?.addEventListener('click', () => {
    if (art.dataset.state === 'idle') run(0, 1);
  });
}
