'use strict';

// Each chapter has its own draw history for the two reading speeds.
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

  function draw(data, chapters, count, history, fast = false) {
    const bags = {...history.bags};
    const recent = {...history.recent};
    const ids = [];
    for (const chapter of chapters) {
      const {stories,fastStart=stories.length} = data[chapter];
      const key = fast ? 'v'+chapter : chapter;
      const all = indices(stories.length).filter(i=>(i>=fastStart)===fast);
      const bag = (bags[key] || []).filter(id => all.includes(id));
      const last = recent[key] || [];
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
      bags[key] = bag;
      if (fast) fitScenes(stories, picks, ids.length);
      recent[key] = picks;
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

  // YARARARA. Approximate vocal entries measured from the supplied recording,
  // expressed in seconds from the start of the track. No audio or lyrics.
  const vocals = [
    11.50, 14.16, 16.08, 17.25, 19.17, 21.84, 23.76, 25.86,
    26.84, 29.42, 31.32, 34.54, 37.12, 39.04, 43.06,
    44.09, 45.99, 47.91, 49.83, 51.75, 53.67, 55.59, 57.51,
    59.42, 63.26, 67.10, 70.94,
    78.64, 80.55, 82.47, 84.39, 86.30, 88.22, 90.13, 92.07,
    94.04, 96.58, 98.50, 101.70, 104.25, 106.18, 107.45, 109.36, 112.19,
    113.23, 117.07, 120.91, 124.75,
    128.56, 130.47, 132.39, 134.31, 136.23, 138.15, 140.07, 141.99
  ];
  const marks = [0, 3.84, 7.68, 74.88, ...vocals].sort((a,b)=>a-b);
  // One new line at every vocal entry. The 16 additional beats give the
  // intro and instrumental gaps a pulse. A final pause lets the ending land.
  const rapid = [
    0, 1.92, 3.84, 7.68, 9.60, 61.34, 65.18, 69.02,
    72.86, 74.88, 76.72, 115.15, 118.99, 122.83, 126.67, 143.91, ...vocals
  ].sort((a,b)=>a-b);
  const passes = (n,fast=false) => Math.ceil(n / (fast ? rapid.length : 36));
  function fastTime(i, seconds=147) {
    const beat = i % rapid.length;
    const at = beat===rapid.length-1 ? Math.min(rapid[beat],seconds-1.8) : rapid[beat];
    return Math.floor(i / rapid.length)*seconds + at;
  }
  function fastScore(slides, seconds=147) {
    const cues = indices(slides.length+1).map(i=>fastTime(i,seconds));
    const parts = slides.map(({text},i)=>[{at:cues[i],text}]);
    return {cues,parts,pulses:cues};
  }

  // Fit complete scenes to the quickest entries first. Never shuffle
  // the three lines within a scene or change which stories were drawn.
  function fitScenes(stories, picks, offset) {
    const available = picks.slice();
    const slots = indices(picks.length).map(j=>{
      const start = (offset+j)*3;
      const spans = [0,1,2].map(k=>fastTime(start+k+1)-fastTime(start+k));
      return {j,spans,shortest:Math.min(...spans)};
    });
    for (const {j,spans,shortest} of slots.sort((a,b)=>a.shortest-b.shortest)) {
      if (shortest>=1.5) { picks[j] = available.shift(); continue; }
      const cost = id=>stories[id].reduce((sum,line,k)=>{
        const words = line.match(/[\p{L}\d]+(?:[’\-][\p{L}\d]+)*/gu).length;
        const load = (words + line.length/6) / spans[k];
        return sum + Math.max(0,load-4)**2;
      },0);
      const best = available.reduce((winner,id)=>cost(id)<cost(winner)?id:winner);
      picks[j] = available.splice(available.indexOf(best),1)[0];
    }
  }

  // Keep the overlap only once when listening to the original screen capture.
  const capture = {
    start:2.60, splice:38.40, skip:46.23,
    fileTime(t) { return this.start + t + (t >= this.splice ? this.skip : 0); },
    songTime(t) { return t - this.start - (t >= this.start + this.splice + this.skip - .001 ? this.skip : 0); }
  };

  // Find the least uneven allocation of whole voice lines to sentences.
  // Splitting the recording uniformly or snapping greedily can leave a
  // one-second sentence immediately before a four-second gap.
  function scoreCycle(slides, seconds) {
    const n = slides.length, end = marks.length;
    const times = [...marks,seconds];
    const weights = slides.map(s=>0.62 + 0.04*s.text.split(/\s+/).length);
    const scale = seconds / weights.reduce((s,w)=>s+w,0);
    let costs = times.map((_,i)=>i ? Infinity : 0);
    const path = [];
    for (let i=0; i<n; i++) {
      const next = times.map(()=>Infinity), prev = [];
      const desired = weights[i]*scale;
      for (let j=i+1; j<=end-(n-i-1); j++) {
        for (let k=i; k<j; k++) {
          if (!Number.isFinite(costs[k])) continue;
          const span = times[j]-times[k];
          const penalty = Math.max(0, Math.min(3.2,desired*.77)-span);
          const cost = costs[k] + (span-desired)**2 + 12*penalty**2;
          if (cost < next[j]) { next[j]=cost; prev[j]=k; }
        }
      }
      path.push(prev);
      costs=next;
    }
    const cuts=[end];
    for (let i=n-1; i>=0; i--) cuts.unshift(path[i][cuts[0]]);
    return cuts;
  }

  // Split near punctuation and keep French articles with their noun when
  // possible. Spaces stay in the text, including before question marks.
  function groups(text, times) {
    const words = text.match(/\S+\s*/gu).reduce((out,word)=>{
      if (out.length && (/^[?!»….,]/u.test(word) || /«\s*$/u.test(out.at(-1)))) out[out.length-1]+=word;
      else out.push(word);
      return out;
    },[]);
    const count=Math.min(times.length, words.length);
    const parts=[];
    let a=0;
    for (let i=0; i<count; i++) {
      let end=words.length;
      if (i<count-1) {
        const target = a + (words.length-a)/(count-i);
        let best=Infinity;
        for (let b=a+1; b<=words.length-(count-i-1); b++) {
          const last=words[b-1].trim();
          const weak=/^(le|la|les|un|une|des|du|tes?|ma|ta|sa|de|à|au|aux|en|sur|dans|et|tu|je|que|qui|il|ne|ce|cette|ton|mon|son)$/iu.test(last);
          const cost=(b-target)**2 + (weak?1.5:0) - (/[,.…!?]$/u.test(last)?1.2:0);
          if (cost<best) { best=cost; end=b; }
        }
      }
      parts.push({at:times[Math.floor(i*times.length/count)], text:words.slice(a,end).join('')});
      a=end;
    }
    return parts;
  }

  function score(slides, seconds=147) {
    const loops=passes(slides.length), cues=[], parts=[], pulses=[];
    for(let i=0; i<loops; i++) {
      // Distribute complete three-sentence scenes between passes.
      const boundary = j=>3*Math.round(j*(slides.length/3)/loops);
      const batch = slides.slice(boundary(i),boundary(i+1));
      const cuts=scoreCycle(batch,seconds);
      const times=marks.map(t=>t+i*seconds);
      pulses.push(...times);
      batch.forEach((s,j)=>{
        cues.push(times[cuts[j]]);
        parts.push(groups(s.text,times.slice(cuts[j],cuts[j+1])));
      });
    }
    return {cues:[...cues,loops*seconds],parts,pulses:[...pulses,loops*seconds]};
  }

  return {clamp, shuffle, indices, draw, lines, timeline, indexAt, attacks,
    vocals, passes, score, groups, fastTime, fastScore, capture};
})();
