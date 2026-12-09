// Grid navigasi + A* (skill game-ai: heuristik octile untuk langkah diagonal √2).
export class NavGrid {
  constructor({ minX, minZ, maxX, maxZ, cell = 0.5 }) {
    this.minX = minX; this.minZ = minZ; this.cell = cell;
    this.w = Math.ceil((maxX - minX) / cell);
    this.h = Math.ceil((maxZ - minZ) / cell);
    this.blocked = new Uint8Array(this.w * this.h);
    this.cost = new Float32Array(this.w * this.h).fill(1);
  }

  toCell(x, z) { return [Math.floor((x - this.minX) / this.cell), Math.floor((z - this.minZ) / this.cell)]; }
  toWorld(cx, cz) { return [this.minX + (cx + 0.5) * this.cell, this.minZ + (cz + 0.5) * this.cell]; }
  inside(cx, cz) { return cx >= 0 && cz >= 0 && cx < this.w && cz < this.h; }
  idx(cx, cz) { return cz * this.w + cx; }
  isFree(cx, cz) { return this.inside(cx, cz) && !this.blocked[this.idx(cx, cz)]; }
  isFreeWorld(x, z) { const [cx, cz] = this.toCell(x, z); return this.isFree(cx, cz); }

  /** Tandai persegi (dunia) sebagai halangan, dengan margin badan. value 1 = blok, 0 = bebas. */
  rect(x0, z0, x1, z1, value = 1, margin = 0.2) {
    const [a, b] = this.toCell(Math.min(x0, x1) - margin, Math.min(z0, z1) - margin);
    const [c, d] = this.toCell(Math.max(x0, x1) + margin - 1e-6, Math.max(z0, z1) + margin - 1e-6);
    for (let cz = Math.max(0, b); cz <= Math.min(this.h - 1, d); cz++)
      for (let cx = Math.max(0, a); cx <= Math.min(this.w - 1, c); cx++) this.blocked[this.idx(cx, cz)] = value;
  }

  setCost(x0, z0, x1, z1, cost) {
    const [a, b] = this.toCell(Math.min(x0, x1), Math.min(z0, z1));
    const [c, d] = this.toCell(Math.max(x0, x1), Math.max(z0, z1));
    for (let cz = Math.max(0, b); cz <= Math.min(this.h - 1, d); cz++)
      for (let cx = Math.max(0, a); cx <= Math.min(this.w - 1, c); cx++) this.cost[this.idx(cx, cz)] = cost;
  }

  nearestFree(cx, cz, maxR = 12) {
    if (this.isFree(cx, cz)) return [cx, cz];
    for (let r = 1; r <= maxR; r++)
      for (let dz = -r; dz <= r; dz++)
        for (let dx = -r; dx <= r; dx++)
          if ((Math.abs(dx) === r || Math.abs(dz) === r) && this.isFree(cx + dx, cz + dz)) return [cx + dx, cz + dz];
    return null;
  }

  /** A* dari titik dunia ke titik dunia. Mengembalikan daftar [x,z] dunia (dihaluskan) atau null. */
  findPath(sx, sz, tx, tz) {
    let s = this.nearestFree(...this.toCell(sx, sz));
    let t = this.nearestFree(...this.toCell(tx, tz));
    if (!s || !t) return null;
    const start = this.idx(...s), goal = this.idx(...t);
    const g = new Float32Array(this.w * this.h).fill(Infinity);
    const came = new Int32Array(this.w * this.h).fill(-1);
    const closed = new Uint8Array(this.w * this.h);
    const heap = new MinHeap();
    const H = (i) => {
      const dx = Math.abs((i % this.w) - t[0]), dz = Math.abs(Math.floor(i / this.w) - t[1]);
      return (dx + dz) + (Math.SQRT2 - 2) * Math.min(dx, dz);
    };
    g[start] = 0;
    heap.push(start, H(start));
    const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
    let iterations = 0;
    while (heap.size && iterations++ < 200000) {
      const cur = heap.pop();
      if (cur === goal) break;
      if (closed[cur]) continue;
      closed[cur] = 1;
      const cx = cur % this.w, cz = Math.floor(cur / this.w);
      for (const [dx, dz, c] of dirs) {
        const nx = cx + dx, nz = cz + dz;
        if (!this.isFree(nx, nz)) continue;
        if (dx && dz && (!this.isFree(cx + dx, cz) || !this.isFree(cx, cz + dz))) continue; // tidak potong sudut
        const ni = this.idx(nx, nz);
        const ng = g[cur] + c * this.cost[ni];
        if (ng < g[ni]) { g[ni] = ng; came[ni] = cur; heap.push(ni, ng + H(ni)); }
      }
    }
    if (start !== goal && came[goal] === -1) return null;
    const cells = [];
    for (let i = goal; i !== -1; i = came[i]) { cells.push(i); if (i === start) break; }
    cells.reverse();
    const pts = cells.map((i) => this.toWorld(i % this.w, Math.floor(i / this.w)));
    return this.smooth(pts, [tx, tz]);
  }

  lineFree(ax, az, bx, bz) {
    const dist = Math.hypot(bx - ax, bz - az);
    const steps = Math.ceil(dist / (this.cell * 0.4));
    for (let i = 0; i <= steps; i++) {
      const x = ax + ((bx - ax) * i) / steps, z = az + ((bz - az) * i) / steps;
      // cek badan selebar ~1 sel
      for (const [ox, oz] of [[0, 0], [0.18, 0], [-0.18, 0], [0, 0.18], [0, -0.18]])
        if (!this.isFreeWorld(x + ox, z + oz)) return false;
    }
    return true;
  }

  smooth(pts, exact) {
    if (pts.length === 0) return pts;
    if (exact && this.isFreeWorld(exact[0], exact[1])) pts[pts.length - 1] = exact;
    const out = [pts[0]];
    let i = 0;
    while (i < pts.length - 1) {
      let j = pts.length - 1;
      while (j > i + 1 && !this.lineFree(pts[i][0], pts[i][1], pts[j][0], pts[j][1])) j--;
      out.push(pts[j]);
      i = j;
    }
    return out;
  }
}

class MinHeap {
  constructor() { this.items = []; this.prios = []; }
  get size() { return this.items.length; }
  push(item, prio) {
    const a = this.items, p = this.prios;
    a.push(item); p.push(prio);
    let i = a.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (p[parent] <= p[i]) break;
      [a[i], a[parent]] = [a[parent], a[i]]; [p[i], p[parent]] = [p[parent], p[i]];
      i = parent;
    }
  }
  pop() {
    const a = this.items, p = this.prios;
    const top = a[0];
    const lastI = a.pop(), lastP = p.pop();
    if (a.length) {
      a[0] = lastI; p[0] = lastP;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < a.length && p[l] < p[m]) m = l;
        if (r < a.length && p[r] < p[m]) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]]; [p[i], p[m]] = [p[m], p[i]];
        i = m;
      }
    }
    return top;
  }
}
