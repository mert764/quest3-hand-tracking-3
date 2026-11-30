// spiral.js — "Zaman Spirali" yol geometrisi (saf matematik, THREE'siz; test edilir).
// Örnek i (1 sn), yol üzerinde i * ds metre uzaklıktadır. Arşimet spirali: r = r0 + b·θ.
// Koordinatlar GERÇEK METRE'dir (x, z). yaw, rig.rotation.y ile aynı konvansiyondadır:
//   yaw = 0 → bakış −Z; ileri vektör = (−sin yaw, −cos yaw).

export function buildSpiral(n, { r0 = 5, b = 1, ds = 0.45 } = {}) {
  const x = new Float64Array(n);
  const z = new Float64Array(n);
  const tx = new Float64Array(n);
  const tz = new Float64Array(n);
  const yaw = new Float64Array(n);
  let th = 0;
  for (let i = 0; i < n; i++) {
    const r = r0 + b * th;
    x[i] = r * Math.cos(th);
    z[i] = r * Math.sin(th);
    // dP/dθ
    let dx = b * Math.cos(th) - r * Math.sin(th);
    let dz = b * Math.sin(th) + r * Math.cos(th);
    const len = Math.hypot(dx, dz);
    dx /= len;
    dz /= len;
    tx[i] = dx;
    tz[i] = dz;
    yaw[i] = Math.atan2(-dx, -dz);
    // yay uzunluğu ds kadar ilerle (orta nokta yöntemi)
    const thMid = th + ds / (2 * Math.hypot(r, b));
    const rMid = r0 + b * thMid;
    th += ds / Math.hypot(rMid, b);
  }
  return { n, x, z, tx, tz, yaw, ds, r0, b };
}

/** Yolun sağ yan vektörü (yürüme yönüne bakan kişinin sağı): (−tz, tx). */
export function rightNormal(sp, i) {
  return { x: -sp.tz[i], z: sp.tx[i] };
}

/** (x, z) noktasına en yakın örnek indeksi. `hint` ve `window` verilirse yalnızca o civarda arar (hızlı + kararlı). */
export function nearestIndex(sp, x, z, hint = -1, window = 0) {
  let from = 0;
  let to = sp.n - 1;
  if (hint >= 0 && window > 0) {
    from = Math.max(0, hint - window);
    to = Math.min(sp.n - 1, hint + window);
  }
  let best = from;
  let bd = Infinity;
  for (let i = from; i <= to; i++) {
    const d = (sp.x[i] - x) ** 2 + (sp.z[i] - z) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  return { index: best, dist: Math.sqrt(bd) };
}

/** Fraksiyonel indekste konum ve yaw (en kısa açı farkıyla). */
export function pointAt(sp, idx) {
  const i = Math.max(0, Math.min(sp.n - 1, idx));
  const i0 = Math.floor(i);
  const i1 = Math.min(sp.n - 1, i0 + 1);
  const f = i - i0;
  let dy = sp.yaw[i1] - sp.yaw[i0];
  while (dy > Math.PI) dy -= 2 * Math.PI;
  while (dy < -Math.PI) dy += 2 * Math.PI;
  return {
    x: sp.x[i0] + (sp.x[i1] - sp.x[i0]) * f,
    z: sp.z[i0] + (sp.z[i1] - sp.z[i0]) * f,
    yaw: sp.yaw[i0] + dy * f,
  };
}
