// Чертёжные слои поверх модели: оси и марки (только показ, без расчёта).
import { SphereGeometry, CylinderGeometry, MeshBasicMaterial, InstancedMesh, Object3D, Group, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace, BufferGeometry, Float32BufferAttribute, LineSegments, LineBasicMaterial } from 'three';

const label = (txt, col, bg, size) => {
  const c = document.createElement('canvas'), g = c.getContext('2d'), f = 'bold 54px Montserrat, Arial, sans-serif';
  g.font = f; const w = Math.ceil(g.measureText(txt).width) + 44; c.width = w; c.height = 84;
  g.font = f; g.fillStyle = bg; g.strokeStyle = col; g.lineWidth = 5;
  const r = 42; g.beginPath(); g.moveTo(r, 4); g.lineTo(w - r, 4); g.arc(w - r, 42, 38, -Math.PI / 2, Math.PI / 2); g.lineTo(r, 80); g.arc(r, 42, 38, Math.PI / 2, Math.PI * 1.5); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, 46);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace;
  const sp = new Sprite(new SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  sp.scale.set(size * w / 84, size, 1); sp.renderOrder = 20; sp.userData.dispose = () => { t.dispose(); sp.material.dispose(); }; return sp;
};
const lines = (pts, col, op) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pts, 3));
  const l = new LineSegments(g, new LineBasicMaterial({ color: col, transparent: true, opacity: op, depthTest: false })); l.renderOrder = 15; return l; };

export function makeDraft(m, s) {
  const axes = new Group(), marks = new Group(), fx = m.fx, L = m.L, W = m.W, H = m.H, zi = W / 2 - (m.t || 0.1) - 0.2, step = Math.max(1, Math.ceil(fx.length / 14));
  const sz = Math.max(0.9, Math.min(2.2, Math.max(L, W) / 28));
  // оси: цифры вдоль длины (рамы), буквы поперёк (колонные линии)
  const p = [];
  fx.forEach(x => p.push(x, 0.05, -zi - 2.2, x, 0.05, zi + 2.2));
  [-zi, zi].forEach(z => p.push(fx[0] - 2.2, 0.05, z, fx[fx.length - 1] + 2.2, 0.05, z));
  axes.add(lines(p, 0xa0742c, 0.85));
  fx.forEach((x, i) => { if (i % step && i !== fx.length - 1) return; const a = label(String(i + 1), '#a0742c', '#f6f3ee', sz); a.position.set(x, 0.1 + sz / 2, zi + 2.2 + sz * 0.6); axes.add(a); const b = a.clone(); b.material = a.material; b.position.z = -zi - 2.2 - sz * 0.6; axes.add(b); });
  [['А', -zi], ['Б', zi]].forEach(([n, z]) => { [fx[0] - 2.2 - sz, fx[fx.length - 1] + 2.2 + sz].forEach(x => { const a = label(n, '#a0742c', '#f6f3ee', sz); a.position.set(x, 0.1 + sz / 2, z); axes.add(a); }); });
  // марки: колонны, фермы/ригели, прогоны, связи (ориентировочно)
  fx.forEach((x, i) => { if (i % step && i !== fx.length - 1) return;
    [-1, 1].forEach(sd => { const a = label('К' + (i + 1) + (sd < 0 ? 'А' : 'Б'), '#802028', '#f6f3ee', sz * 0.8); a.position.set(x, Math.min(3.2, H * 0.45), sd * zi + sd * sz * 0.5); marks.add(a); });
    const f = label((s.truss === 'reshetchatye' ? 'Ф' : 'Б') + (i + 1), '#802028', '#f6f3ee', sz * 0.8); f.position.set(x, H + 1.1, 0); marks.add(f); });
  const pr = label('П1', '#802028', '#f6f3ee', sz * 0.8); pr.position.set(0, H + 0.9, zi * 0.5); marks.add(pr);
  if (fx.length >= 3) { const v = label('С1', '#802028', '#f6f3ee', sz * 0.8); v.position.set((fx[0] + fx[1]) / 2, H * 0.5, zi + 0.3); marks.add(v); }
  // узлы: опорные плиты с болтами, узлы колонна–ферма, коньковые узлы
  const nodes = new Group(), pts = [], bolts = [], pf = m.prof || (() => H);
  fx.forEach(x => { [-1, 1].forEach(sd => { const z = sd * zi; pts.push([x, 0.35, z, 1]); pts.push([x, pf(z) - 0.3, z - sd * 0.1, 1]);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => bolts.push([x + a * 0.19, 0.06, z + b * 0.17])); });
    pts.push([x, pf(0) - 0.1, 0, 1.15]); });
  const sm = new MeshBasicMaterial({ color: 0xa0742c, depthTest: false, transparent: true, opacity: 0.95 }), bm = new MeshBasicMaterial({ color: 0x211f24, depthTest: false });
  const sph = new InstancedMesh(new SphereGeometry(Math.max(0.17, Math.max(L, W) / 120), 14, 10), sm, pts.length), bol = new InstancedMesh(new CylinderGeometry(0.03, 0.03, 0.09, 8), bm, bolts.length), o = new Object3D();
  pts.forEach((q, i) => { o.position.set(q[0], q[1], q[2]); o.scale.setScalar(q[3]); o.updateMatrix(); sph.setMatrixAt(i, o.matrix); });
  bolts.forEach((q, i) => { o.position.set(q[0], q[1], q[2]); o.scale.setScalar(1); o.updateMatrix(); bol.setMatrixAt(i, o.matrix); });
  sph.renderOrder = bol.renderOrder = 16; nodes.add(sph, bol);
  axes.visible = marks.visible = nodes.visible = false;
  const g = new Group(); g.add(axes, marks, nodes); g.userData = { axes, marks, nodes };
  g.traverse(o => { if (o.isSprite && !o.userData.dispose) o.userData.dispose = () => {}; });
  return g;
}
