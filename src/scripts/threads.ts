// Three threads run down the left margin, from the hero through the pins. A pin that has been
// reached pinches them together.
const loom = document.querySelector<HTMLElement>('[data-loom]');
const svg = loom?.querySelector<SVGSVGElement>('[data-strands]');

if (loom && svg) {
  const paths = [...svg.querySelectorAll('path')];
  const pins = [...loom.querySelectorAll<HTMLElement>('[data-pin]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const lane = [-1, 0, 1];
  const frequency = [0.021, 0.017, 0.024];
  const phase = [0, 2.1, 4];
  const held = pins.map(() => 0);
  let reached = 0;
  let ys: number[] = [];
  let cx = 0;
  let height = 0;
  let frame = 0;

  const smooth = (t: number) => t * t * (3 - 2 * t);

  function measure() {
    if (!pins[0]?.offsetWidth) return; // narrow screens hide pins and threads
    const origin = loom!.getBoundingClientRect();
    height = loom!.offsetHeight;
    cx = pins[0].getBoundingClientRect().left - origin.left + pins[0].offsetWidth / 2;
    ys = pins.map((pin) => pin.getBoundingClientRect().top - origin.top + pin.offsetHeight / 2);
    svg!.setAttribute('height', String(height));
    draw();
  }

  function draw() {
    paths.forEach((path, k) => {
      let d = '';
      for (let y = 0; y <= height; y += 12) {
        let pinch = 0;
        for (let i = 0; i < ys.length; i++) pinch = Math.max(pinch, held[i]! * smooth(1 - Math.min(1, Math.max(0, (Math.abs(y - ys[i]!) - 14) / 60))));
        const x = cx + lane[k]! * 13 * (1 - pinch) + Math.sin(y * frequency[k]! + phase[k]!) * 3.5 * (1 - pinch * 0.85);
        d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${y}`;
      }
      path.setAttribute('d', d);
    });
  }

  function step() {
    let moving = false;
    held.forEach((value, i) => {
      const target = i < reached ? 1 : 0;
      const next = calm.matches || Math.abs(target - value) < 0.02 ? target : value + (target - value) * 0.14;
      held[i] = next;
      moving ||= next !== target;
    });
    draw();
    if (moving) frame = requestAnimationFrame(step);
  }

  addEventListener('neukee:note', (event) => {
    reached = (event as CustomEvent<number>).detail; // how many pins are behind the reader
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(step);
  });
  new ResizeObserver(measure).observe(loom);
  measure();
}
