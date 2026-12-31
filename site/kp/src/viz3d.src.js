// 3D-модель ангара для калькулятора (Three.js + Motion).
// Исходник. Собирается в site/kp/vendor/viz3d.min.js командой из site/kp/src/README.md.
// Только показ: цен и расчёта здесь нет. Входные данные — объект состояния из viz.js (readState).
import {
  Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, Color, Raycaster, Box3, Vector2, Vector3,
  BoxGeometry, SphereGeometry, PlaneGeometry, Shape, Path, ShapeGeometry, DoubleSide, EdgesGeometry, LineSegments, LineBasicMaterial,
  MeshStandardMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, FogExp2,
  PCFShadowMap, SRGBColorSpace, ACESFilmicToneMapping
} from 'three';
import { makeDraft } from './draft.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { animateValue } from 'motion-dom';
import { easeOut } from 'motion-utils';
import { setQuality, texture } from './tex.js';
import { makeSky, yard, fence, surroundings, anchorWorld, HORIZON } from './world.js';
import { makeMotion } from './grow.js';
import { buildModel, wallTable, itemBox } from './model.js';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const REDUCE = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOBILE = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches;
const LOWQ = MOBILE || (navigator.hardwareConcurrency || 8) <= 2 || /[?&#]lowq/.test(location.href);
const runE = (ms, ease, onUpdate, onComplete) => { if (REDUCE) { onUpdate(1); onComplete && onComplete(); return { stop() {} }; } return animateValue({ keyframes: [0, 1], duration: ms, ease, onUpdate, onComplete }); };
const run = (ms, onUpdate, onComplete) => runE(ms, easeOut, onUpdate, onComplete);
const runLin = (ms, onUpdate, onComplete) => runE(ms, t => t, onUpdate, onComplete);
const ease2 = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const WALLS = ['S', 'N', 'E', 'W'];

// части модели верхнего уровня
const topItems = m => { const a = []; m.group.children.forEach(c => { if (c.userData && c.userData.cat) a.push(c); else c.children.forEach(d => { if (d.userData && d.userData.cat) a.push(d); }); }); return a; };

export function create(box) {
  const cv = document.createElement('canvas');
  let renderer;
  // точная глубина: на видеокартах с EXT_clip_control — обратный буфер глубины, иначе логарифмический (иначе слои стены «просвечивают»)
  let clip = false;
  try { const t = document.createElement('canvas').getContext('webgl2'); clip = !!(t && t.getExtension('EXT_clip_control')); const lc = t && t.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext(); } catch (e) {}
  try { renderer = new WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance', reversedDepthBuffer: clip, logarithmicDepthBuffer: !clip }); } catch (e) { return null; }
  setQuality(Math.min(8, renderer.capabilities.getMaxAnisotropy()), LOWQ);
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  cv.tabIndex = 0; cv.style.outline = 'none';
  box.appendChild(cv);
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.05, 4000);
  const sunDir = new Vector3(0.7, 1.1, 0.55).normalize();
  const sky = makeSky(renderer, sunDir); scene.background = sky.background; scene.environment = sky.env; scene.environmentIntensity = 0.7;
  scene.fog = new FogExp2(HORIZON, 0.0016);
  const hemi = new HemisphereLight(0xdde8f5, 0xd2b98e, 0.45); scene.add(hemi); const fill = new DirectionalLight(0xffffff, 0); fill.position.set(1, 0.5, 0.6); scene.add(fill);
  const sun = new DirectionalLight(0xfff0d8, 3.1); sun.castShadow = true; sun.shadow.mapSize.set(LOWQ ? 2048 : 4096, LOWQ ? 2048 : 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target);
  const grass = texture('grass'); grass.repeat.set(1 / 18, 1 / 18); const asphaltTex = texture('asphalt'); asphaltTex.repeat.set(1 / 5, 1 / 5);
  const groundMat = new MeshStandardMaterial({ color: 0x86a266, roughness: 1, map: grass }), soilMat = new MeshStandardMaterial({ color: 0xb09a78, roughness: 1, side: DoubleSide, map: texture('soil') });
  let studioOn = false, studio = !/[?&]world\b/.test(location.search), ground = null, pit = null, groundKey = '';
  const studioDir = new Vector3(-0.8, 0.6, 0.25).normalize(), studioBg = new Color(0xe3e6e8), grassCol = new Color(0x86a266), studioCol = new Color(0xa9a9ab);
  function applyStudio() {
    studioOn = studio;
    groundMat.color.copy(studio ? studioCol : grassCol); groundMat.map = studio ? asphaltTex : grass; groundMat.needsUpdate = true;
    scene.background = studio ? studioBg : sky.background; if (studio) scene.fog.color.copy(studioBg); scene.fog.density = studio ? 0.0035 : Math.min(0.0016, 0.6 / controls.maxDistance);
    hemi.intensity = studio ? 0.6 : 0.45; scene.environmentIntensity = studio ? 0.3 : 0.7; sun.intensity = studio ? 3.4 : 3.1; sun.shadow.radius = studio ? 4 : 2; fill.intensity = studio ? 1.1 : 0; hemi.color.set(studio ? 0xfff4e6 : 0xcfe0ff); hemi.groundColor.set(studio ? 0x77746f : 0x6b5a3c); 
    if (model && cur) set(cur, { quiet: true }); ask();
  }
  let cutOn = false, cutTimer = 0;
  function rebuildGround(f) {   // земля; при «разрезе» — с котлованом под зданием: видны плита и сваи
    if (ground) { scene.remove(ground); ground.geometry.dispose(); }
    if (pit) { scene.remove(pit); pit.traverse(o => o.geometry && o.geometry.dispose()); pit = null; }
    const shp = new Shape(); shp.absarc(0, 0, 1500, 0, Math.PI * 2, false);
    if (cutOn) { const h = new Path(); h.moveTo(f.x0, -f.z0); h.lineTo(f.x0, -f.z1); h.lineTo(f.x1, -f.z1); h.lineTo(f.x1, -f.z0); h.closePath(); shp.holes.push(h); }
    ground = new Mesh(new ShapeGeometry(shp, 64), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.04; ground.receiveShadow = true; scene.add(ground);
    if (cutOn) {
      pit = new Group(); const D = 4.2, w = f.x1 - f.x0, d = f.z1 - f.z0, cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2;
      const pl = (sx, sy, x, y, z, ry, rx) => { const m = new Mesh(new PlaneGeometry(sx, sy), soilMat); m.position.set(x, y, z); m.rotation.y = ry || 0; m.rotation.x = rx || 0; m.receiveShadow = true; pit.add(m); };
      pl(w, d, cx, -D, cz, 0, -Math.PI / 2); pl(w, D, cx, -D / 2, f.z0, 0); pl(w, D, cx, -D / 2, f.z1, 0); pl(d, D, f.x0, -D / 2, cz, Math.PI / 2); pl(d, D, f.x1, -D / 2, cz, Math.PI / 2);
      scene.add(pit);
    }
  }
  const controls = new OrbitControls(camera, cv);
  controls.enableDamping = true; controls.dampingFactor = .12; controls.maxPolarAngle = Math.PI * 0.495; controls.minDistance = 0.4; controls.zoomSpeed = 1.1;
  controls.screenSpacePanning = true;

  let draftOn = { axes: false, marks: false, frame: false, nodes: false }, draft = null;
  let shownNote = false;
  let model = null, cur = null, dirty = true, opaque = true, gatesOpen = false, anim = null, env = null, raf = 0;
  let onCrane = null, onInfo = null, onEditState = null;
  const mo = makeMotion(); let intro = 1, follow = null, curKey = '', boundD = 0;
  const st = { gatesOpen: false, layout: [], parked: [], uid: 0, cs: { fx: 0.35, fz: 0, len: 3, load: false, cfx: null, cfz: null } };
  // непрерывные действия: ходьба по клавишам и ручное управление краном
  const keys = new Set(), hold = { x: 0, z: 0, l: 0 }, vel = { x: 0, z: 0, l: 0 };
  let last = 0, busy = false, editOn = false, sel = null, drag = null, hoverId = null;
  const moving = () => keys.size || hold.x || hold.z || hold.l || Math.abs(vel.x) + Math.abs(vel.z) + Math.abs(vel.l) > 0.001;
  let shade = true, odd = 0, sync = null; const gl = renderer.getContext();
  const askCam = () => { dirty = true; if (!raf) raf = requestAnimationFrame(loop); };
  const ask = () => { shade = true; askCam(); };
  // видеокарта ещё рисует прошлый кадр? тогда не копим очередь: картинка не отстаёт от движения
  const gpuBusy = () => { if (!sync) return false; const q = gl.clientWaitSync(sync, 0, 0); if (q === gl.TIMEOUT_EXPIRED) return true; gl.deleteSync(sync); sync = null; return false; };
  // ангар, двор и камера плавно догоняют новые размеры
  function live(dt) {
    if (follow) { const f = follow, w = 5.2, sp = (o, k, to) => { const d = o[k] - to, e = Math.exp(-w * dt), t = (f.v[k] + w * d) * dt; o[k] = to + (d + t) * e; f.v[k] = (f.v[k] - w * t) * e; };
      const dir = camera.position.clone().sub(controls.target), c = { d: dir.length(), x: controls.target.x, y: controls.target.y, z: controls.target.z }; dir.normalize();
      sp(c, 'd', f.dist); sp(c, 'x', f.target.x); sp(c, 'y', f.target.y); sp(c, 'z', f.target.z); controls.target.set(c.x, c.y, c.z); camera.position.copy(dir.multiplyScalar(c.d).add(controls.target)); dirty = true;
      if (Math.abs(c.d - f.dist) < 0.02 && controls.target.distanceTo(f.target) < 0.01) follow = null; }
    if (mo.step(dt)) { dirty = shade = true; world(); }
  }
  function world() {   // двор и котлован по показанным размерам
    const a = mo.shown(); if (!a || !cur) return; const sx = a.L / cur.L, sz = a.W / cur.W;
    if (env && env.U) env.U.gS.value.set(a.L / env.L - 1, 0, a.W / env.W - 1);
    if (ground) ground.scale.set(cutOn ? sx : 1, cutOn ? sz : 1, 1); if (pit) pit.scale.set(sx, 1, sz);
    if (draft) draft.visible = !mo.active;
  }
  const alive = () => !!follow || mo.active;
  // слабое устройство: пока здание движется, рисуем чуть менее чётко, на остановке чёткость возвращается
  let slow = 0, soft = false;
  function pace(ms) { if (!alive()) { if (soft) { soft = false; slow = 0; size0(); } return; } if (soft || ms > 200) return; slow = ms > 27 ? slow + 1 : Math.max(0, slow - 1); if (slow > 4) { soft = true; size0(); } }
  function tick(dt) {
    const api = model && model.crane && model.crane.userData.api, cs = st.cs;
    if (api && !busy) {
      const k = 1 - Math.exp(-dt * 7);
      vel.x += (hold.x * 1.7 - vel.x) * k; vel.z += (hold.z * 1.1 - vel.z) * k; vel.l += (hold.l * 0.85 - vel.l) * k;
      if (Math.abs(vel.x) + Math.abs(vel.z) + Math.abs(vel.l) > 0.001) {
        cs.fx += vel.x * dt / Math.max(1, api.xb - api.xa); cs.fz += vel.z * dt / api.zmax; cs.len += vel.l * dt; api.update(cs);
        if (cs.fx <= 0 || cs.fx >= 1) vel.x = 0; if (Math.abs(cs.fz) >= 1) vel.z = 0;
      }
    }
    if (keys.size && !busy) {
      const fwd = camera.getWorldDirection(new Vector3()); fwd.y = 0; if (fwd.lengthSq() < 1e-6) fwd.set(1, 0, 0); fwd.normalize();
      const right = new Vector3(-fwd.z, 0, fwd.x), dist = camera.position.distanceTo(controls.target);
      const sp = (inside() ? 3 : clamp(dist * 0.5, 3, 40)) * (keys.has('Shift') ? 2.2 : 1) * dt;
      const mv = new Vector3(); const g = c => keys.has(c);
      if (g('w')) mv.add(fwd); if (g('s')) mv.sub(fwd); if (g('d')) mv.add(right); if (g('a')) mv.sub(right);
      if (!api) { if (g('ArrowUp')) mv.add(fwd); if (g('ArrowDown')) mv.sub(fwd); if (g('ArrowRight')) mv.add(right); if (g('ArrowLeft')) mv.sub(right); }
      if (mv.lengthSq()) { mv.normalize().multiplyScalar(sp); camera.position.add(mv); controls.target.add(mv); touched = true; }
    }
  }
  function loop(now) {
    raf = 0; if ((alive() || moving()) && last && now - last < 250 && gpuBusy()) { raf = requestAnimationFrame(loop); return; }
    const dt = Math.min(0.1, last ? (now - last) / 1000 : 0.016); last = now || 0;
    pace(dt * 1000); live(Math.min(dt, 0.05)); tick(dt);
    const moved = controls.update();
    if (dirty || moved || moving() || alive()) { dirty = false; const d = camera.position.distanceTo(controls.target); if (studio) scene.fog.density = Math.min(0.0035, 0.2 / Math.max(20, d)); const nn = Math.min(4, Math.max(0.05, d * 0.012)); if (Math.abs(nn - camera.near) > camera.near * 0.05) { camera.near = nn; camera.updateProjectionMatrix(); } if (shade || moving()) { if (!mo.active || (odd ^= 1)) renderer.shadowMap.needsUpdate = true; shade = false; } renderer.render(scene, camera); if (alive() || moving()) { if (!sync) sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); } while (trash.length) dispose(trash.pop()); }
    if (moved || moving() || alive()) raf = requestAnimationFrame(loop); else last = 0;
  }
  controls.addEventListener('change', askCam);

  let size = function () { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; { const pr = Math.min(window.devicePixelRatio || 1, LOWQ ? 1.5 : 2); renderer.setPixelRatio(soft ? Math.max(0.8, pr * 0.62) : pr); } renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); ask(); };
  let touched = false; controls.addEventListener('start', () => { touched = true; follow = null; });
  const refit = () => { if (!cur || touched || inside()) return; if (anim) anim.stop(); follow = null; const f = fit(cur), dir = camera.position.clone().sub(controls.target).normalize(); camera.position.copy(dir.multiplyScalar(f.dist).add(f.target)); controls.target.copy(f.target); controls.update(); };
  const size0 = size; size = () => { size0(); refit(); };
  if (window.ResizeObserver) new ResizeObserver(size).observe(box); else addEventListener('resize', size);

  const inside = () => { if (!cur) return false; const p = camera.position; return Math.abs(p.x) < cur.L / 2 && Math.abs(p.z) < cur.W / 2 && p.y < cur.H + 1; };
  const fit = s0 => { const ft = (model && model.foot) || null, zr = ft ? ft.z1 - ft.z0 - 2 : s0.W, xr = ft ? ft.x1 - ft.x0 - 6.6 : s0.L, s = Object.assign({}, s0, { L: Math.max(s0.L, xr), W: Math.max(s0.W, zr) }), cx = ft ? (ft.x0 + ft.x1) / 2 - 2.3 : 0, cz = ft ? (ft.z0 + ft.z1) / 2 : 0; const d = Math.max(s.L, s.W * 1.3, s.H * 2.2), asp = Math.max(0.3, camera.aspect || 1); const hv = Math.tan(camera.fov * Math.PI / 360), hh = hv * Math.max(0.3, camera.aspect || 1), dg = Math.hypot(s.L, s.W), spanH = s.L * 0.8 + s.W * 0.55, spanV = s.H * 1.3 + dg * 0.32;
    const dS = Math.max(spanH / (1.5 * hh), spanV / (1.5 * hv)) + dg * 0.3;
    return { dist: studio ? dS : (d * 1.25 + 12) * Math.max(1, 1.5 / asp), target: new Vector3(cx * 0.5, s.H * 0.3, cz) }; };
  function tweenCam(toPos, toTarget, ms) {
    const p0 = camera.position.clone(), t0 = controls.target.clone();
    if (anim) anim.stop(); follow = null;
    anim = run(ms || 900, v => { camera.position.lerpVectors(p0, toPos, v); controls.target.lerpVectors(t0, toTarget, v); controls.update(); askCam(); });
  }
  function setBounds(s) {
    const f = model.foot, fk = cutOn ? [s.L, s.W, s.ext ? model.eD : 0].concat([f.x0, f.x1, f.z0, f.z1]).join() : 'flat';
    if (fk !== groundKey) { groundKey = fk; rebuildGround(f); }
    const fx0 = model.foot ? model.foot.x1 - model.foot.x0 : s.L, fz0 = model.foot ? model.foot.z1 - model.foot.z0 : s.W; controls.maxDistance = Math.max(s.L, fx0, s.W * 1.3, fz0 * 1.3, s.H * 2) * 3.5 + 30; scene.fog.density = studio ? 0.0035 : Math.min(0.0016, 0.6 / controls.maxDistance);
    // тень охватывает здание с запасом: при небольших изменениях её область не меняется и тень не дрожит
    const dn = Math.max(s.L, s.W, fx0 - 6, fz0) * 0.8 + 10; if (dn > boundD || dn < boundD * 0.72) boundD = Math.max(dn, mo.active ? boundD : 0); const d = boundD, fcz = model.foot ? (model.foot.z0 + model.foot.z1) / 2 : 0;
    const sd = studio ? studioDir : sunDir; sun.position.set(sd.x * d * 1.6, sd.y * d * 1.6, sd.z * d * 1.6 + fcz); sun.target.position.set(0, 0, fcz);
    const c = sun.shadow.camera; c.left = -d; c.right = d; c.top = d; c.bottom = -d; c.near = 1; c.far = d * 5; c.updateProjectionMatrix();
    const ek = [s.L, s.W, model.ext ? [model.eD, model.ex0, model.ex1].join() : 0].join();
    if (!studio && (!env || env.k !== ek)) {   // в студии двора не видно — и не строим его
      if (env) { scene.remove(env.g); env.g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); env.U.dispose(); }
      const fp = { ext: model.ext, eD: model.eD, ex0: model.ex0, ex1: model.ex1 }, g = new Group();
      const y = yard(s, fp); g.add(y, fence(s, fp), surroundings(s, fp));
      env = { k: ek, g, yard: y, L: s.L, W: s.W, U: anchorWorld(g, s) }; scene.add(g);
    }
    if (env) { env.yard.visible = !cutOn; env.g.visible = !studio; } world();
  }
  function setCut(on, auto) {
    cutOn = on; groundKey = ''; if (model && cur) { setBounds(cur); }
    clearTimeout(cutTimer); if (on && auto) cutTimer = setTimeout(() => { cutOn = false; groundKey = ''; if (model && cur) setBounds(cur); if (onInfo) onInfo('cut:off'); ask(); }, 7000);
    ask();
  }

  function changed(a, b) {
    const o = [];
    if (a.gates !== b.gates || a.gateType !== b.gateType || a.gateSize !== b.gateSize) o.push('gates');
    if (a.win !== b.win) o.push('windows');
    if (a.doors !== b.doors) o.push('doors');
    if (a.floorName !== b.floorName || a.slabT !== b.slabT) o.push('floor');
    if (a.fundName !== b.fundName || a.pilesN !== b.pilesN) o.push('found');
    if (a.truss !== b.truss || a.nsp !== b.nsp) o.push('truss', 'roof', 'frames'); else if (a.frame !== b.frame) o.push('truss'); else if (a.roofK !== b.roofK || a.tn !== b.tn) o.push('roof');
    if (a.ext !== b.ext || a.extL !== b.extL || a.extD !== b.extD || a.extH !== b.extH || a.extSide !== b.extSide || a.extShape !== b.extShape || a.extLeg !== b.extLeg || a.extFl !== b.extFl) o.push('ext'); if (a.ext !== b.ext || a.extSide !== b.extSide || a.extShape !== b.extShape) o.push('extNew');
    if (a.crane !== b.crane || a.craneT !== b.craneT) o.push('crane');
    if (a.use !== b.use || ['mez', 'mezL', 'mezW', 'mezH', 'bal', 'balWall', 'balL', 'balP', 'balH', 'balU', 'parts', 'partH', 'lift', 'liftWall', 'liftU', 'liftS'].some(k => a[k] !== b[k])) o.push('props'); if (['lightStep', 'lightHang', 'lights'].some(k => a[k] !== b[k])) o.push('lights');
    if (a.vits !== b.vits || a.win1 !== b.win1 || a.win1W !== b.win1W) o.push('windows');
    return o;
  }
  const colorChanged = (a, b) => a.wallThk !== b.wallThk || a.roofThk !== b.roofThk || a.core !== b.core || String(a.rgb) !== String(b.rgb) || String(a.roofRgb) !== String(b.roofRgb) || String(a.trimRgb) !== String(b.trimRgb);
  function pulse(cats) {
    const mats = [];
    topItems(model).forEach(o => { if (!cats.includes(o.userData.cat)) return;
      o.traverse(q => { if (q.isMesh && q.material && q.material.emissive) mats.push(q.material); }); (o.userData.mats || []).forEach(m => m.emissive && mats.push(m)); });
    if (!mats.length) return;
    run(1100, v => { const k = Math.sin(v * Math.PI) * 0.35; mats.forEach(m => m.emissive.setRGB(k, .72 * k, .25 * k)); ask(); }, () => mats.forEach(m => m.emissive.setRGB(0, 0, 0)));
  }
  function applyOpaque() {
    if (!model) return;
    if (draft) { scene.remove(draft); draft.traverse(o => { if (o.userData && o.userData.dispose) o.userData.dispose(); if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material && !o.isSprite && o.material.dispose) o.material.dispose(); }); }
    draft = null; if (draftOn.axes || draftOn.marks || draftOn.nodes) { draft = makeDraft(model, cur); draft.userData.axes.visible = draftOn.axes; draft.userData.marks.visible = draftOn.marks; draft.userData.nodes.visible = draftOn.nodes; draft.visible = !mo.active; scene.add(draft); }
    model.group.traverse(o => { if (o.userData && ['walls', 'roof', 'ext', 'windows', 'doors', 'gates', 'gatePart'].includes(o.userData.cat)) o.visible = !draftOn.frame; });
    model.group.traverse(o => { if (o.isMesh && ['walls', 'roof', 'ext'].includes(o.userData.cat)) { const m = o.material; m.transparent = !opaque; m.opacity = opaque ? 1 : 0.13; m.depthWrite = opaque; o.castShadow = opaque; } });
    ask();
  }
  // прежнюю модель освобождаем после первого кадра новой: иначе видеокарта заново собирает все материалы, и движение дёргается
  const trash = [];
  const dispose = m => { m.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material && o.material.dispose) o.material.dispose(); }); m.U.dispose(); };

  function set(s, opt) {
    if (!s.rgb) return;
    opt = opt || {};
    const key = JSON.stringify(s); if (!opt.quiet && cur && model && key === curKey) return;   // ничего не поменялось
    const prev = cur, was = model, snap = REDUCE || !!opt.quiet || !prev; cur = s; curKey = key; st.gatesOpen = gatesOpen;
    const cols = snap ? null : mo.colors(), bf = mo.before(s, snap);
    st.riseFrom = bf.rise; st.plan = mo.plan;
    model = buildModel(s, st);
    const ch = prev ? changed(prev, s) : [], cc = prev && colorChanged(prev, s);
    mo.after(model, s, bf, ch, cc ? cols : null);
    scene.add(model.group); if (was) { scene.remove(was.group); trash.push(was); }
    applyOpaque(); setBounds(s); if (studio && !studioOn) { applyStudio(); studioOn = true; } if (onInfo && ((model.notes && model.notes.length) || shownNote)) { shownNote = !!(model.notes && model.notes.length); onInfo(shownNote ? model.notes.join(' ') : ''); }
    if (onCrane) { const a = model.crane && model.crane.userData.api; onCrane(!!a, !!(a && a.canLoad)); }
    model.group.scale.y = intro;
    if (opt.quiet) { refreshEdit(); ask(); return; }
    if (!prev) {   // первый показ: здание вырастает, камера подъезжает
      const f = fit(s), dir = new Vector3(0.95, 0.55, 1).normalize();
      camera.position.copy(dir.clone().multiplyScalar(f.dist * 1.5)); controls.target.copy(f.target);
      tweenCam(dir.clone().multiplyScalar(f.dist).add(f.target), f.target, 1400);
      intro = 0.02; model.group.scale.y = intro; run(1100, v => { intro = lerp(0.02, 1, v); model.group.scale.y = intro; ask(); }, () => { intro = 1; model.group.scale.y = 1; });
    } else {
      const dm = Math.abs(prev.L - s.L) + Math.abs(prev.W - s.W) + Math.abs(prev.H - s.H);
      if (ch.includes('found') || ch.includes('floor')) { setCut(true, true); if (onInfo) onInfo('cut:on'); }
      const pc = ch.filter(k => k !== 'frames' && k !== 'extNew'); if (pc.length) pulse(pc);
      if (!inside() && dm > 0.5) {   // камера отъезжает вместе с ростом здания; направление взгляда не трогаем
        const f = fit(s); if (REDUCE) { const dir = camera.position.clone().sub(controls.target).normalize(); camera.position.copy(dir.multiplyScalar(f.dist).add(f.target)); controls.target.copy(f.target); controls.update(); }
        else { if (anim) anim.stop(); follow = { dist: f.dist, target: f.target, v: follow ? follow.v : { d: 0, x: 0, y: 0, z: 0 } }; }
      }
    }
    refreshEdit();
    ask();
  }
  mo.onDone(() => { if (cur) setBounds(cur); });

  // ---------- камера ----------
  function frameView(dirv, up0) {
    const ft = (model && model.foot) || {x0: -cur.L / 2 - 1, x1: cur.L / 2 + 5.6, z0: -cur.W / 2 - 1, z1: cur.W / 2 + 1}, H = cur.H;
    const xs = [ft.x0 + 1, ft.x1 - 0.6], zs = [ft.z0 + 1, ft.z1 + 1.8], c = new Vector3((xs[0] + xs[1]) / 2, H * 0.35, (zs[0] + zs[1]) / 2);
    const dir = dirv.clone().normalize(), fwd = dir.clone().negate(), right = new Vector3().crossVectors(fwd, up0).normalize(), upv = new Vector3().crossVectors(right, fwd).normalize();
    let ov = 0; try { const br = box.getBoundingClientRect(), bb = document.getElementById('v3bar'); if (bb) { const q = bb.getBoundingClientRect(); ov = Math.max(0, Math.min(0.4, (br.bottom - q.top) / br.height)); if (q.top < br.top + br.height * 0.3) ov = 0; } } catch (e) {}
    const asp = Math.max(0.3, camera.aspect || 1), ty = Math.tan(camera.fov * Math.PI / 360) * (asp < 0.8 ? 0.78 : 0.9) * (1 - ov), tx = Math.tan(camera.fov * Math.PI / 360) * asp * 0.92;
    let dist = 5; xs.forEach(x => zs.forEach(z => [0, H * 1.08].forEach(y => { const p = new Vector3(x, y, z).sub(c); dist = Math.max(dist, Math.abs(p.dot(right)) / tx + p.dot(dir), Math.abs(p.dot(upv)) / ty + p.dot(dir)); })));
    dist = Math.min(dist * 1.04 + 1, controls.maxDistance * 0.98); if (ov > 0) c.sub(upv.clone().multiplyScalar(ov * dist * Math.tan(camera.fov * Math.PI / 360)));
    if (studio) scene.fog.density = Math.min(0.0035, 0.2 / dist); const pos = c.clone().add(dir.multiplyScalar(dist)); if (Math.abs(dirv.y / dirv.length()) < 0.9) pos.y = Math.max(pos.y, 1.6); return { pos, c };
  }
  function view(name) {
    if (!cur) return; const f = fit(cur), L = cur.L, W = cur.W, H = cur.H, Y = new Vector3(0, 1, 0), ZN = new Vector3(0, 0, -1);
    if (name === 'out') { const q = frameView(new Vector3(0.95, 0.55, 1), Y); tweenCam(q.pos, q.c, 1000); return; }
    if (name === 'top') { const q = frameView(new Vector3(0.03, 1, 0.16), Y); tweenCam(q.pos, q.c, 1100); return; }
    if (name === 'gate') { const q = frameView(new Vector3(1, 0.15, 0.03), Y); tweenCam(q.pos, q.c, 1100); return; }
    if (name === 'front') { const q = frameView(new Vector3(0, 0.12, 1), Y); tweenCam(q.pos, q.c, 1100); return; }
    if (name === 'end') { const q = frameView(new Vector3(1, 0.12, 0), Y); tweenCam(q.pos, q.c, 1100); return; }
    if (name === 'plan') { const q = frameView(new Vector3(0, 1, 0.0005), ZN); tweenCam(q.pos, q.c, 1100); return; }
    if (name === 'side') { tweenCam(new Vector3(L * 0.1, Math.min(4, H * 0.6), W / 2 + Math.min(L * 1.0 + 8, 160)), new Vector3(0, H * 0.4, W / 2), 1100); return; }
  }
  function enter() { if (!cur) return; const x0 = -cur.L / 2 + Math.min(5, cur.L * 0.2), eye = Math.min(1.7, cur.H - 1); let az = model ? model.aisleZ : 0; if (cur.nsp > 1 && !az) az = -cur.W / 2 + cur.W * 0.5 / Math.min(8, cur.nsp);
    tweenCam(new Vector3(x0, eye, az), new Vector3(x0 + Math.min(6, cur.L * 0.3), Math.min(2.4, cur.H * 0.4), az), 1200); }
  const outside = () => view('out');
  let locked = null;
  function setCompact(on) {   // мини-окно на телефоне: только вращение вбок, страница прокручивается
    if (on) { const p = 1.19; locked = [controls.minPolarAngle, controls.maxPolarAngle]; controls.minPolarAngle = controls.maxPolarAngle = p; controls.enableZoom = false; controls.enablePan = false; controls.rotateSpeed = 0.6; }
    else if (locked) { controls.minPolarAngle = locked[0]; controls.maxPolarAngle = locked[1]; locked = null; controls.enableZoom = true; controls.enablePan = true; controls.rotateSpeed = 1; }
    ask();
  }
  function toggleDraft(k) { draftOn[k] = !draftOn[k]; applyOpaque(); if (onInfo && k === 'marks' && draftOn.marks) onInfo('Марки ориентировочные: профили и сечения не рассчитаны.'); return draftOn[k]; }
  function setPanelDir(h) { st.panelH = !!h; if (cur) set(cur, { quiet: true }); return st.panelH; }
  // клик по элементу: что это (названия ориентировочные)
  const pick = new Raycaster(), mark = new Mesh(new SphereGeometry(0.2, 16, 12), new MeshBasicMaterial({ color: 0xa0742c, depthTest: false, transparent: true, opacity: 0.9 })); mark.renderOrder = 30; mark.visible = false; scene.add(mark);
  let pd = null, markT = 0;
  cv.addEventListener('pointerdown', e => { pd = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', e => {
    if (!pd || editOn || !model || Math.hypot(e.clientX - pd[0], e.clientY - pd[1]) > 5) return; pd = null;
    const r = cv.getBoundingClientRect(); pick.setFromCamera(new Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    const catOf = o => { while (o && !o.userData.cat) { if (o === model.group) return ''; o = o.parent; } return o ? (o.userData.cat === 'gatePart' ? 'gates' : o.userData.cat) : ''; };
    const vis = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
    const hits = pick.intersectObject(model.group, true).filter(h => (h.object.isMesh || h.object.isInstancedMesh) && vis(h.object) && catOf(h.object));
    const h = hits.find(q => !(q.object.material && q.object.material.opacity < 0.5 && q.object.material.transparent)); if (!h) return;
    const c = catOf(h.object), p = h.point, s = cur, fx = model.fx; let k = 0, bd = 1e9; fx.forEach((x, i) => { if (Math.abs(x - p.x) < bd) { bd = Math.abs(x - p.x); k = i; } });
    let t = '';
    if (c === 'truss') {
      if (!h.object.isInstancedMesh) t = Math.abs(p.z) > model.zi - 0.3 && p.y < 1.2 ? 'Связь по колоннам (С1)' : 'Прогон кровли (П1)';
      else if (Math.abs(p.z) > model.zi - 0.35 && p.y < model.prof(p.z) - 0.4) t = 'Колонна К' + (k + 1) + (p.z < 0 ? 'А' : 'Б') + ' — стальной двутавр';
      else t = (s.truss === 'reshetchatye' ? 'Ферма решётчатая Ф' : 'Балка (ригель) Б') + (k + 1) + ', шаг рам ' + (fx.length > 1 ? (+(fx[1] - fx[0]).toFixed(1)) : '—') + ' м';
      t += '. Профиль ориентировочный.';
    } else t = ({ walls: 'Стеновая сэндвич-панель ' + (s.wallThk || '') + ' мм, ' + (s.ralName || ''), ext: 'Пристройка: стеновая панель', roof: 'Кровельная сэндвич-панель ' + (s.roofThk || '') + ' мм', windows: 'Окно или витраж', doors: 'Входная дверь', gates: 'Ворота', found: 'Фундамент: ' + (s.fundName || ''), floor: 'Пол: ' + (s.floorName || ''), crane: 'Кран', lights: 'Светильник', props: 'Оборудование, антресоль, балкон, перегородка или лифт' })[c] || '';
    if (!t) return;
    mark.position.copy(p); mark.visible = true; clearTimeout(markT); markT = setTimeout(() => { mark.visible = false; ask(); }, 1600); if (onInfo) onInfo(t); ask();
  });
  function toggleStudio() { studio = !studio; applyStudio(); return studio; }
  function toggleWalls() { opaque = !opaque; applyOpaque(); return !opaque; }
  function toggleGates() {
    gatesOpen = !gatesOpen; const to = gatesOpen ? 1 : 0;
    if (model) { const ls = model.leaves, from = ls.map(l => l.userData.p || 0);
      run(900, v => { if (model.leaves !== ls) return; ls.forEach((l, i) => { l.userData.p = lerp(from[i], to, v); l.userData.apply(l.userData.p); }); ask(); }, () => { st.gatesOpen = gatesOpen; if (model.leaves !== ls) model.leaves.forEach(l => { l.userData.p = to; l.userData.apply(to); }); ask(); }); }
    return gatesOpen;
  }

  // ---------- кран: ручное управление и автопоказ ----------
  const apiOf = () => model && model.crane && model.crane.userData.api;
  const HOLD = { 'x-': ['x', -1], 'x+': ['x', 1], 'z-': ['z', -1], 'z+': ['z', 1], up: ['l', -1], down: ['l', 1] };
  function craneHold(cmd, on) { const a = HOLD[cmd]; if (!a || !apiOf() || busy) { if (!on) Object.keys(hold).forEach(k => hold[k] = 0); return; } hold[a[0]] = on ? a[1] : (hold[a[0]] === a[1] ? 0 : hold[a[0]]); ask(); }
  function moveTo(fxT, fzT, lenT, ms, done) {
    const cs = st.cs, a = apiOf(); if (!a) return done && done();
    const f0 = cs.fx, z0 = cs.fz, l0 = cs.len; busy = true;
    runE(ms, ease2, v => { cs.fx = lerp(f0, fxT, v); cs.fz = lerp(z0, fzT, v); cs.len = lerp(l0, lenT, v); const a2 = apiOf(); if (a2) a2.update(cs); ask(); }, () => { busy = false; done && done(); });
  }
  function craneGrab(done) {
    const a = apiOf(), cs = st.cs; if (!a || busy) return;
    if (!a.canLoad) { if (onInfo) onInfo('Здесь пролёт слишком низкий для груза: поднимите высоту здания.'); return; }
    const carry = Math.max(0.45, a.lenLoad - 0.7);
    if (!cs.load) {
      if (onInfo) onInfo('Кран едет к грузу…');
      moveTo(cs.cfx, cs.cfz, Math.min(cs.len, a.lenLoad - 0.3), 1500, () => moveTo(cs.cfx, cs.cfz, a.lenLoad, 1000, () => { cs.load = true; (apiOf() || a).update(cs); ask(); if (onInfo) onInfo('Груз взят. Везите кнопками или стрелками.'); moveTo(cs.fx, cs.fz, carry, 800, () => { done && done(); }); }));
    } else {
      if (onInfo) onInfo('Опускаю груз…');
      moveTo(cs.fx, cs.fz, a.lenLoad, 1200, () => { cs.load = false; cs.cfx = cs.fx; cs.cfz = cs.fz; (apiOf() || a).update(cs); ask(); if (onInfo) onInfo('Груз поставлен на пол.'); moveTo(cs.fx, cs.fz, Math.max(0.6, a.lenLoad - 1.2), 800, () => { done && done(); }); });
    }
  }
  function demoCrane() {
    const a = apiOf(), cs = st.cs; if (!a || busy) return;
    if (!a.canLoad) { moveTo(0.8, 0.5, Math.min(3, a.lenFree), 2400, () => moveTo(0.3, -0.3, Math.min(3, a.lenFree), 2400)); return; }
    const goal = cs.cfx > 0.5 ? [0.15, -cs.cfz * 0.6] : [0.85, cs.cfz > 0 ? -0.6 : 0.6];
    const rel = () => craneGrab(() => moveTo(0.4, 0, Math.max(0.6, a.lenFree * 0.5), 1200));
    const carryTo = () => moveTo(goal[0], goal[1], Math.max(0.45, a.lenLoad - 0.7), 3200, rel);
    if (cs.load) carryTo(); else craneGrab(carryTo);
  }

  // ---------- расстановка ворот и дверей ----------
  const ray = new Raycaster(), ndc = new Vector2(), bb = new Box3(), tv = new Vector3();
  const editLayer = new Group(); scene.add(editLayer);
  const lineMat = new LineBasicMaterial({ color: 0xa0742c, depthTest: false, transparent: true }), lineSel = new LineBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true });
  const unit = new BoxGeometry(1, 1, 1), unitE = new EdgesGeometry(unit);
  const ghostBox = (ok) => { const g = new Group(), col = ok ? 0x2fb36d : 0xd33a2c;
    const m = new Mesh(unit, new MeshBasicMaterial({ color: col, transparent: true, opacity: 0.38, depthTest: false })); m.renderOrder = 998;
    const e = new LineSegments(unitE, new LineBasicMaterial({ color: col, depthTest: false })); e.renderOrder = 999; g.add(m, e); return g; };
  let ghost = null;
  const placeBox = (g, b) => { g.position.set(b.x, b.y, b.z); g.scale.set(b.sx, b.sy, b.sz); };
  function clearGroup(gr) { while (gr.children.length) { const c = gr.children.pop(); c.traverse(o => { if (o.material && o.material !== lineMat && o.material !== lineSel && o.geometry !== unit && o.geometry !== unitE) o.material.dispose && o.material.dispose(); }); } }
  function refreshEdit() {
    clearGroup(editLayer); editLayer.visible = editOn;
    if (!editOn || !model) return;
    model.items.forEach(it => {
      const b = itemBox(model.WT, it.wall, it.c, it.w, it.h, model.t, it.y0), on = it.id === sel, hv = it.id === hoverId;
      const g = new Group(), m = new Mesh(unit, new MeshBasicMaterial({ color: 0xe8b04a, transparent: true, opacity: on ? 0.42 : hv ? 0.3 : 0.16, depthTest: false })); m.renderOrder = 990;
      const e = new LineSegments(unitE, on ? lineSel : lineMat); e.renderOrder = 991; g.add(m, e); placeBox(g, b); editLayer.add(g);
    });
    ask();
  }
  const rayOf = e => { const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); return ray; };
  function itemAt(rc) {
    let best = null, bt = 1e9;
    model.items.forEach(it => { const b = itemBox(model.WT, it.wall, it.c, it.w, it.h, model.t, it.y0); bb.min.set(b.x - b.sx / 2, b.y - b.sy / 2, b.z - b.sz / 2); bb.max.set(b.x + b.sx / 2, b.y + b.sy / 2, b.z + b.sz / 2);
      const h = rc.ray.intersectBox(bb, tv); if (h) { const d = h.distanceTo(rc.ray.origin); if (d < bt) { bt = d; best = it; } } });
    return best;
  }
  function wallAt(rc) {
    const o = rc.ray.origin, d = rc.ray.direction, ins = inside(); let best = null, bt = 1e9;
    WALLS.forEach(wi => { const k = model.WT[wi], x = k.ax === 'z', dd = x ? d.x : d.z;
      if (Math.abs(dd) < 1e-6) return; if (ins ? dd * k.out < 0 : dd * k.out > 0) return;
      const tt = (k.fix - (x ? o.x : o.z)) / dd; if (tt <= 0 || tt >= bt) return;
      const p = tv.copy(d).multiplyScalar(tt).add(o), u = x ? p.z : p.x; if (Math.abs(u) > k.u1 + 1.5 || p.y < -0.5 || p.y > model.H + 6) return;
      best = { wall: wi, u, y: p.y }; bt = tt; });
    return best;
  }
  const lay = id => st.layout.find(i => i.id === id);
  function info(it) { return it ? (it.kind === 'gate' ? 'Ворота' : it.kind === 'vit' ? 'Витраж' : it.kind === 'win1' ? 'Окно' : 'Дверь') + ' ' + (+it.w.toFixed(1)) + ' м. Тяните мышью по стене или на другую стену.' : ''; }
  cv.addEventListener('pointerdown', e => {
    cv.focus({ preventScroll: true });
    if (!editOn || !model) return;
    const rc = rayOf(e), it = itemAt(rc);
    if (!it) { sel = null; refreshEdit(); if (onInfo) onInfo(''); return; }
    const w0 = wallAt(rc); if (!w0 || w0.wall !== it.wall) { sel = null; refreshEdit(); return; }
    sel = it.id; drag = { id: it.id, wall: it.wall, off: it.c - w0.u, tgt: null, sx: e.clientX, sy: e.clientY, moved: false };
    controls.enabled = false; try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    if (onInfo) onInfo(info(it)); refreshEdit(); e.preventDefault();
  }, true);
  cv.addEventListener('pointermove', e => {
    if (!editOn || !model) return;
    const rc = rayOf(e);
    if (!drag) { const it = itemAt(rc), id = it ? it.id : null; if (id !== hoverId) { hoverId = id; cv.style.cursor = id ? 'grab' : ''; refreshEdit(); } return; }
    if (!drag.moved) { if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return; drag.moved = true; }
    const w = wallAt(rc); if (!w) return; const it = lay(drag.id); if (!it) return;
    const c0 = w.u + (w.wall === drag.wall ? drag.off : 0), r = model.probe(drag.id, w.wall, c0);
    drag.tgt = r ? { wall: w.wall, c: r.c, ok: r.ok } : null;
    if (ghost) { editLayer.remove(ghost); clearGroup(ghost); } cv.style.cursor = 'grabbing';
    if (drag.tgt) { ghost = ghostBox(drag.tgt.ok); placeBox(ghost, itemBox(model.WT, drag.tgt.wall, drag.tgt.c, it.w, it.h, model.t, it.y0)); editLayer.add(ghost); }
    if (onInfo) onInfo(drag.tgt && !drag.tgt.ok ? 'Сюда нельзя: мешают другой проём, колонна, пристройка или край стены.' : info(it));
    ask();
  });
  const endDrag = e => {
    if (!drag) return; const d = drag; drag = null; controls.enabled = true; cv.style.cursor = '';
    try { cv.releasePointerCapture(e.pointerId); } catch (x) {}
    if (ghost) { editLayer.remove(ghost); clearGroup(ghost); ghost = null; }
    if (e.type !== 'pointercancel' && d.moved && d.tgt && d.tgt.ok) { const it = lay(d.id); if (it && (it.wall !== d.tgt.wall || Math.abs(it.c - d.tgt.c) > 0.02)) { it.wall = d.tgt.wall; it.c = d.tgt.c; it.dwall = d.tgt.wall; it.dc = d.tgt.c; it.manual = true; set(cur, { quiet: true }); if (onInfo) onInfo('Готово: ' + (it.kind === 'gate' ? 'ворота' : it.kind === 'vit' ? 'витраж' : it.kind === 'win1' ? 'окно' : 'дверь') + ' переставлено.'); return; } }
    refreshEdit();
  };
  cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
  function edit(on) { editOn = on; sel = null; hoverId = null; drag = null; controls.enabled = true; cv.style.cursor = ''; refreshEdit(); if (on) { if (cur && !inside() && camera.position.y < cur.H * 0.9) view('out'); if (onInfo) onInfo('Тяните ворота и двери мышью: по стене и на другие стены. Зелёный контур — можно, красный — нельзя.'); } else if (onInfo) onInfo(''); return editOn; }
  function resetLayout() { st.layout.forEach(i => { i.manual = false; }); if (cur) set(cur, { quiet: true }); if (onInfo) onInfo('Ворота и двери расставлены как раньше.'); }

  // клавиатура: ходьба (WASD), кран (стрелки, Q/E, пробел) — когда окно модели в фокусе
  const KEYS = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', ShiftLeft: 'Shift', ShiftRight: 'Shift' };
  cv.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.code, api = apiOf(); let used = true;
    if (KEYS[k]) keys.add(KEYS[k]);
    else if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowRight') { if (api) craneHold({ ArrowLeft: 'x-', ArrowRight: 'x+', ArrowUp: 'z-', ArrowDown: 'z+' }[k], true); else keys.add(k); }
    else if (k === 'KeyQ' && api) craneHold('up', true); else if (k === 'KeyE' && api) craneHold('down', true);
    else if (k === 'Space' && api) { if (!e.repeat) craneGrab(); } else used = false;
    if (used) { e.preventDefault(); ask(); }
  });
  cv.addEventListener('keyup', e => {
    const k = e.code; if (KEYS[k]) keys.delete(KEYS[k]); keys.delete(k);
    if (k === 'ArrowLeft' || k === 'ArrowRight') hold.x = 0; else if (k === 'ArrowUp' || k === 'ArrowDown') hold.z = 0; else if (k === 'KeyQ' || k === 'KeyE') hold.l = 0;
    ask();
  });
  cv.addEventListener('webglcontextrestored', () => { const k = makeSky(renderer, sunDir); scene.background = k.background; scene.environment = k.env; ask(); });
  cv.addEventListener('blur', () => { keys.clear(); hold.x = hold.z = hold.l = 0; });

  function snapshot() { try { renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); return renderer.domElement.toDataURL('image/jpeg', 0.85); } catch (e) { return ''; } }
  return { geometry() { if (!model) return null; const wins = []; ['S', 'N', 'E', 'W'].forEach(wi => (model.ops[wi] || []).forEach(o => { if (o.kind === 'win' && !o.it) wins.push({ id: 'w' + wi + wins.length, kind: 'win1', wall: wi, c: (o.a + o.b) / 2, w: o.b - o.a, h: o.y1 - o.y0, y0: o.y0 }); })); return { wins: wins, items: model.items, fx: model.fx, L: model.L, W: model.W, H: model.H }; }, toggleStudio, snapshot, setPanelDir, toggleDraft, set, outside, enter, view, toggleWalls, toggleGates, demoCrane, craneHold, craneGrab, step(dt) { tick(dt); ask(); }, toggleCut() { setCut(!cutOn, false); return cutOn; }, edit, resetLayout, setCompact, resize: size, controls, canvas: cv, scene, renderer,
    onCrane(f) { onCrane = f; }, onInfo(f) { onInfo = f; }, onEdit(f) { onEditState = f; }, state: () => ({ cs: st.cs, model, cutOn, editOn }) };
}
