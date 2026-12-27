'use strict';

// Stateless helpers. A draw consumes a bag for each chapter, even across modes.
const Engine = (() => {
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const indices = n => Array.from({length: n}, (_, i) => i);

  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function draw(data, chapters, count, history) {
    const bags = {...history.bags};
    const recent = {...history.recent};
    const ids = [];
    for (const chapter of chapters) {
      const all = indices(data[chapter].stories.length);
      const bag = (bags[chapter] || []).filter(id => all.includes(id));
      const last = recent[chapter] || [];
      const picks = [];
      while (picks.length < Math.min(count, all.length)) {
        if (!bag.length) {
          const order = shuffle(all);
          // When a draw straddles two bags, repeat neither the preceding
          // session nor the start of this one at the boundary.
          const prev = id => picks.includes(id) ? 2 : last.includes(id) ? 1 : 0;
          bag.push(...order.sort((a, b) => prev(a) - prev(b)));
        }
        picks.push(bag.shift());
      }
      bags[chapter] = bag;
      recent[chapter] = picks;
      ids.push(...picks.map(id => [chapter, id]));
    }
    return {ids, bags, recent};
  }

  function lines(data, ids) {
    return ids.flatMap(([chapter, story]) =>
      data[chapter].stories[story].map((text, beat) => ({
        chapter, story, beat, text, key: [chapter, story, beat].join('-')
      }))
    );
  }

  // A chapter occupies an equal slice of the soundtrack. Within each
  // chapter, longer lines get more time. The end marker is always exact.
  function timeline(slides, duration, onsets) {
    const cues = [];
    let a = 0;
    while (a < slides.length) {
      let b = a + 1;
      while (b < slides.length && slides[b].chapter === slides[a].chapter) b++;
      const weights = slides.slice(a, b).map(s =>
        0.7 + 0.03 * s.text.split(/\s+/).length + (s.beat === 2 ? 0.09 : 0)
      );
      const total = weights.reduce((sum, w) => sum + w, 0);
      let before = 0;
      for (let i = a; i < b; i++) {
        const target = duration * (a + (b - a) * before / total) / slides.length;
        const radius = Math.min(0.82, duration / slides.length * 0.2);
        cues.push(i && onsets ? snap(onsets, target, radius) : target);
        before += weights[i - a];
      }
      a = b;
    }
    return [...cues, duration];
  }

  function indexAt(cues, t) {
    let i = 0;
    while (i + 2 < cues.length && t >= cues[i + 1]) i++;
    return i;
  }

  // Optional analysis of a file explicitly selected in the browser. Measure
  // changes in energy every 20 ms. No audio or profile leaves the device.
  function attacks(buffer) {
    const size = Math.round(buffer.sampleRate / 50);
    const values = new Float32Array(Math.ceil(buffer.length / size));
    const signal = buffer.getChannelData(0);
    let envelope = 0;
    for (let i = 0; i < values.length; i++) {
      let sum = 0;
      const end = Math.min(signal.length, (i + 1) * size);
      for (let j = i * size; j < end; j++) sum += signal[j] ** 2;
      const v = Math.sqrt(sum / size);
      values[i] = Math.max(0, v - envelope);
      envelope = envelope * 0.72 + v * 0.28;
    }
    return values;
  }

  function snap(values, t, radius) {
    let best = t, strength = 0.002;
    const start = Math.max(0, Math.ceil((t - radius) * 50));
    const end = Math.min(values.length - 1, Math.floor((t + radius) * 50));
    for (let i = start; i <= end; i++) {
      const score = values[i] * (1 - 0.85 * Math.abs(t - i / 50) / radius);
      if (score > strength) {
        best = i / 50;
        strength = score;
      }
    }
    return best;
  }

  return {clamp, shuffle, indices, draw, lines, timeline, indexAt, attacks};
})();
