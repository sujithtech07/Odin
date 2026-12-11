const waveLayers = [
  {color:'#9adc6570', center:.42, amplitude:.090, cycles:1.12, phase:2.7, speed:.44, width:2.7},
  {color:'#51926885', center:.48, amplitude:.105, cycles:1.49, phase:3.6, speed:-.38, width:2},
  {color:'#c3ed897f', center:.44, amplitude:.118, cycles:.94, phase:.43, speed:.32, width:2},
  {color:'#4b32686b', center:.43, amplitude:.158, cycles:1.23, phase:3.9, speed:-.31, width:2.3},
  {color:'#a4e19878', center:.51, amplitude:.070, cycles:1.72, phase:3.2, speed:.43, width:3},
  {color:'#b9e88170', center:.47, amplitude:.147, cycles:.83, phase:4.1, speed:-.28, width:1.8},
];

let stopWaves = () => {};

function animateWaves(canvas) {
  stopWaves();
  if (!canvas) return;
  const context = canvas.getContext('2d');
  if (!context) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let width = 0;
  let height = 0;
  const origin = performance.now();

  function draw(now) {
    const time = reducedMotion.matches ? 0 : (now - origin) / 1000;
    context.clearRect(0, 0, width, height);
    for (const wave of waveLayers) {
      context.beginPath();
      for (let point = 0; point <= 150; point++) {
        const progress = point / 150;
        const phase = progress * Math.PI * 2 * wave.cycles + wave.phase + time * wave.speed;
        const y = height * (wave.center + wave.amplitude * Math.sin(phase) +
          .035 * Math.sin(phase * 1.9 + time * .28));
        if (point === 0) context.moveTo(0, y);
        else context.lineTo(progress * width, y);
      }
      context.strokeStyle = wave.color;
      context.lineWidth = wave.width;
      context.stroke();
    }

    for (let point = 1; point <= 44; point++) {
      const x = ((point * 197 + 29) % 1019) / 1019 * width + Math.sin(time * .22 + point) * 9;
      const y = ((point * point * 83 + 61) % 971) / 971 * height + Math.cos(time * .18 + point) * 12;
      const radius = 1 + (point % 5) * .43;
      context.fillStyle = 'rgba(64, 136, 82, ' + (.17 + (point % 7) * .063) + ')';
      context.beginPath();
      context.arc(x, y, radius, 0, 2 * Math.PI);
      context.fill();
    }
    if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
  }

  function resize() {
    cancelAnimationFrame(frame);
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(performance.now());
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  reducedMotion.addEventListener('change', resize);
  resize();
  stopWaves = () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    reducedMotion.removeEventListener('change', resize);
    stopWaves = () => {};
  };
}
