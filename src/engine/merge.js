import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Gabungkan mesh statis (pagar, pohon, buku, jalan, dll.) per material → jauh lebih sedikit draw call.
 * Skill performance-optimization: batch statis. Objek yang bergerak / bisa diklik / bisa disembunyikan
 * dilewati lewat `skip` (set Object3D yang subtree-nya tidak disentuh).
 */
export function mergeStatic(root, skip) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const groups = new Map();
  const victims = [];
  const visit = (o) => {
    if (skip.has(o) || o.userData.interact || o.userData.dynamic || !o.visible) return;
    if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !Array.isArray(o.material) && o.children.length === 0) {
      const g = o.geometry;
      const attrs = Object.keys(g.attributes).sort().join(',');
      const key = `${o.material.uuid}|${o.castShadow}|${o.receiveShadow}|${attrs}|${g.index ? 'i' : 'n'}`;
      if (!groups.has(key)) groups.set(key, { material: o.material, cast: o.castShadow, recv: o.receiveShadow, list: [] });
      const geo = g.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
      for (const k of Object.keys(geo.morphAttributes)) delete geo.morphAttributes[k];
      groups.get(key).list.push(geo);
      victims.push([o, key]);
      return;
    }
    for (const c of o.children) visit(c);
  };
  for (const c of root.children) visit(c);

  let before = 0, after = 0;
  for (const grp of groups.values()) {
    if (grp.list.length < 2) { grp.list.forEach((g) => g.dispose()); continue; }
    const merged = mergeGeometries(grp.list, false);
    grp.list.forEach((g) => g.dispose());
    if (!merged) continue;
    merged.computeBoundingSphere();
    const m = new THREE.Mesh(merged, grp.material);
    m.castShadow = grp.cast; m.receiveShadow = grp.recv;
    m.name = 'merged-static';
    root.add(m);
    before += grp.list.length; after += 1;
    grp.done = true;
  }
  // hapus mesh asli yang sudah tergabung
  for (const [o, key] of victims) if (groups.get(key).done) o.removeFromParent();
  return { before, after };
}
