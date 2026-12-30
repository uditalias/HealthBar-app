import * as T from './lib/three.module.min.js';
import {RoundedBoxGeometry as Box} from './lib/RoundedBoxGeometry.js';
import {toCreasedNormals} from './lib/BufferGeometryUtils.js';

/* A Mac as a game character: a heart on its screen, health bars over its head, and an iPhone beside it with the same readings.
   Sizes are a 14-inch laptop's, scaled so that it is 7 units wide. */
const W = 7, D = 4.95, BASE = .27, LID = .1, R = .36;
const rounded = (w, h, r) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
/* A flat plate lying down, its underside at 0. */
const slab = (w, d, h, r, b = .02, seg = 4) => toCreasedNormals(new T.ExtrudeGeometry(rounded(w - 2 * b, d - 2 * b, Math.max(.001, r - b)), {depth: h - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: seg, curveSegments: 14}).translate(0, 0, b).rotateX(-Math.PI / 2), .7);
const canvas2d = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const SANS = '-apple-system,system-ui,"Helvetica Neue",Arial,sans-serif';

/* The keyboard: [label, width in keys]. */
const ROWS = [
  [['esc', 1.5], ...Array.from({length: 12}, (_, i) => ['F' + (i + 1), 1]), ['touch', 1]],
  [['~\n`', 1], ...'!1 @2 #3 $4 %5 ^6 &7 *8 (9 )0 _- +='.split(' ').map(k => [k[0] + '\n' + k[1], 1]), ['delete', 1.5]],
  [['tab', 1.5], ...'QWERTYUIOP'.split('').map(k => [k, 1]), ['{\n[', 1], ['}\n]', 1], ['|\n\\', 1]],
  [['caps lock', 1.75], ...'ASDFGHJKL'.split('').map(k => [k, 1]), [':\n;', 1], ['"\n\'', 1], ['return', 1.75]],
  [['shift', 2.25], ...'ZXCVBNM'.split('').map(k => [k, 1]), ['<\n,', 1], ['>\n.', 1], ['?\n/', 1], ['shift ', 2.25]],
  [['fn', 1], ['control', 1], ['option', 1], ['command', 1.25], ['', 5], ['command ', 1.25], ['option ', 1], ['◀', 1], ['▲▼', 1], ['▶', 1]]];

export function makeMac(canvas, bars, app) {
  const gl = new T.WebGLRenderer({canvas, antialias: true, alpha: true});
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.VSMShadowMap; gl.toneMapping = T.ACESFilmicToneMapping;
  const aniso = gl.capabilities.getMaxAnisotropy();
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 1, 100);
  const texture = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t; };
  const std = (color, roughness, metalness = 0, more) => new T.MeshStandardMaterial({color, roughness, metalness, ...more});
  const flat = (map, more) => new T.MeshBasicMaterial({map, transparent: true, toneMapped: false, depthWrite: false, ...more});
  const add = (to, geo, mat, x = 0, y = 0, z = 0, cast = false) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; to.add(m); return m; };

  /* A photo studio for the metal to reflect: a grey room with three softboxes. */
  { const room = new T.Scene(); room.add(new T.Mesh(new T.BoxGeometry(40, 24, 40), new T.MeshBasicMaterial({color: 0x6e6f75, side: T.BackSide})));
    const soft = (w, h, x, y, z, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(k, k, k), side: T.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
    soft(22, 12, 0, 11.5, -3, 5); soft(8, 16, -19, 4, 5, 4.5); soft(5, 16, 19, 3, 8, 2.6); soft(30, 5, 0, 3, 19.5, .9);
    room.add(new T.Mesh(new T.PlaneGeometry(40, 40).rotateX(-Math.PI / 2).translate(0, -11.5, 0), new T.MeshBasicMaterial({color: 0x2c2c30})));
    const p = new T.PMREMGenerator(gl); scene.environment = p.fromScene(room, .03).texture; p.dispose(); }
  const key = new T.DirectionalLight(0xffffff, 1.5); key.position.set(-3, 13, 6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 12; key.shadow.blurSamples = 20; key.shadow.bias = -.0005; key.shadow.normalBias = .02;
  Object.assign(key.shadow.camera, {left: -7, right: 7, top: 8, bottom: -6, near: 1, far: 26}); scene.add(key);

  const mac = new T.Group(); scene.add(mac);
  const alu = std(0xcfd0d4, .36, .88), aluIn = std(0xbfc0c5, .42, .85), black = std(0x0c0c0e, .5, 0, {envMapIntensity: .3}), rubber = std(0x1a1a1c, .85, 0, {envMapIntensity: .3}), cap = std(0x1b1b1e, .55, 0, {envMapIntensity: .32}), hole = std(0x050506, .9);

  /* Ground: a wide soft shadow, and a tight one where it touches. */
  const floor = add(scene, new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new T.ShadowMaterial({opacity: .14}));
  const [cc, cg] = canvas2d(1024, 768); cg.shadowColor = '#000'; cg.shadowOffsetX = 3000; for (const [blur, a, inset] of [[90, .55, 150], [26, .75, 164]]) { cg.shadowBlur = blur; cg.globalAlpha = a; cg.fillRect(-3000 + inset, inset, 1024 - 2 * inset, 768 - 2 * inset); }
  const touch = new T.Mesh(new T.PlaneGeometry(W * 1024 / 700, D * 768 / 440).rotateX(-Math.PI / 2), flat(texture(cc), {toneMapped: true})); touch.position.y = .004; mac.add(touch);

  /* Base */
  const top = .05 + BASE;
  add(mac, slab(W, D, BASE, R, .055, 7), alu, 0, .05, 0, true);
  for (const x of [-2.9, 2.9]) for (const z of [-1.9, 1.9]) add(mac, new T.CylinderGeometry(.2, .2, .06, 24), rubber, x, .03, z);
  add(mac, slab(.95, .16, .05, .07, .015), std(0x8d8e93, .45, .85), 0, top - .042, D / 2 - .055);           // where a finger opens the lid
  const port = (w, h, z) => add(mac, new Box(.04, h, w, 3, Math.min(.018, h / 2.1)), hole, W / 2 - .012, .05 + BASE * .52, z);
  port(.34, .1, -1.72); port(.2, .07, -1.2); port(.52, .05, -.62);
  // speakers
  { const dots = new T.InstancedMesh(new T.CircleGeometry(.011, 8).rotateX(-Math.PI / 2), hole, 2 * 7 * 60), m = new T.Matrix4(); let n = 0;
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) for (let j = 0; j < 60; j++) dots.setMatrixAt(n++, m.makeTranslation(s * (3.17 + i * .034), top + .002, -1.98 + j * .0425 + (i % 2) * .021)); mac.add(dots); }
  // keyboard
  const P = .422, GAP = .042, KW = 14.5 * P, kx = -KW / 2, kz = -D / 2 + .43, [lc, lg] = canvas2d(2900, 1200), PX = 200;
  add(mac, slab(KW + .07, 6 * P + .07, .02, .07, .006, 2), black, 0, top - .014, kz + 3 * P);
  const caps = {}, keyGeo = w => caps[w] ??= slab(w * P - GAP, P - GAP, .055, .05, .012, 3);
  lg.fillStyle = '#e9e9ee'; lg.textBaseline = 'middle';
  ROWS.forEach((row, r) => { let u = 0; row.forEach(([label, w]) => {
    const cx = kx + (u + w / 2) * P, cz = kz + (r + .5) * P, px = (u + w / 2) * PX, py = (r + .5) * PX, left = u * PX + 34, right = (u + w) * PX - 34, low = (r + 1) * PX - 48;
    if (label === '▲▼') for (const [dz, g] of [[-.098, '▲'], [.098, '▼']]) { add(mac, slab(P - GAP, P / 2 - GAP / 2 - .012, .055, .04, .012, 3), cap, cx, top + .004, cz + dz); lg.font = `34px ${SANS}`; lg.textAlign = 'center'; lg.fillText(g, px, py + dz / P * PX); }
    else { add(mac, keyGeo(w), cap, cx, top + .004, cz);
      if (label === 'touch') { lg.strokeStyle = '#55555c'; lg.lineWidth = 6; lg.beginPath(); lg.arc(px, py, 46, 0, 7); lg.stroke(); }
      else if (label.includes('\n')) { lg.textAlign = 'center'; lg.font = `500 50px ${SANS}`; const [a, b] = label.split('\n'); lg.fillText(a, px, py - 32); lg.fillText(b, px, py + 34); }
      else if (label.length === 1) { lg.textAlign = 'center'; lg.font = `500 ${label > 'Z' ? 34 : 66}px ${SANS}`; lg.fillText(label, px, py + 3); }
      else if (/^F\d/.test(label)) { lg.textAlign = 'center'; lg.font = `500 40px ${SANS}`; lg.fillText(label, px, py + 3); }
      else { const end = label.endsWith(' ') || label === 'delete' || label === 'return'; lg.textAlign = end ? 'right' : 'left'; lg.font = `500 ${w > 1 ? 36 : 30}px ${SANS}`; lg.fillText(label.trim(), end ? right : left, low); } }
    u += w; }); });
  const legends = new T.Mesh(new T.PlaneGeometry(KW, 6 * P).rotateX(-Math.PI / 2), flat(texture(lc))); legends.position.set(0, top + .0625, kz + 3 * P); mac.add(legends);
  // trackpad: a dark seam with the pad in it
  add(mac, slab(2.96, 1.84, .02, .1, .004, 2), std(0x77787d, .6, .6), 0, top - .0165, 1.46);
  add(mac, slab(2.935, 1.815, .02, .09, .005, 2), aluIn, 0, top - .0145, 1.46);

  /* Lid */
  const hinge = add(mac, new T.CylinderGeometry(.07, .07, W * .78, 20).rotateZ(Math.PI / 2), rubber, 0, top + .015, -D / 2 + .09);
  const lid = new T.Group(); lid.position.set(0, top - .07, -D / 2 + .09); lid.rotation.x = -.34; mac.add(lid);
  const stand = (geo, z) => geo.rotateX(Math.PI / 2).translate(0, D / 2, z);                          // from lying down to facing us
  add(lid, stand(slab(W, D, LID, R, .035, 6), -LID), alu, 0, 0, 0, true);
  add(lid, stand(slab(W - .05, D - .05, .02, R - .025, .006, 3), -.012), black);
  const SW = W - .22, SH = SW * 982 / 1512, [fc, f] = canvas2d(1512, 982), ftex = texture(fc);
  const screen = new T.Mesh(new T.PlaneGeometry(SW, SH), flat(ftex)); screen.position.set(0, D - .11 - SH / 2, .0095); lid.add(screen);
  const [gc, gg] = canvas2d(512, 332), shine = gg.createLinearGradient(120, 0, 420, 332); shine.addColorStop(0, '#ffffff00'); shine.addColorStop(.42, '#ffffff00'); shine.addColorStop(.425, '#ffffff'); shine.addColorStop(1, '#ffffff30'); gg.fillStyle = shine; gg.fillRect(0, 0, 512, 332);
  const gloss = new T.Mesh(new T.PlaneGeometry(SW, SH), flat(texture(gc), {opacity: .035, blending: T.AdditiveBlending})); gloss.position.copy(screen.position); gloss.position.z += .002; lid.add(gloss);
  const glow = new T.PointLight(0x9a7ff0, 1, 12, 1.2); glow.position.set(0, 3.4, .5); lid.add(glow);

  /* What is on the screen */
  const box = (x, y, w, h, r) => { f.beginPath(); f.roundRect(x, y, w, h, r); };
  const A = new Path2D('M0-372A186 186 0 0 1 372-372V-70A70 70 0 0 1 302 0H70A70 70 0 0 1 0-70Z'), B = new Path2D('M-372-372A186 186 0 0 1 0-372V-70A70 70 0 0 1-70 0H-302A70 70 0 0 1-372-70Z'), C = new Path2D('M-372-372H0V-70A70 70 0 0 1-70 0H-372Z');
  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})`;
  const win = (x, y, w, h, k, title, body, bar = '#ececee', ink = '#3a3a3e') => { if (k < .01) return; f.save(); f.globalAlpha = Math.min(1, k * 1.6); const s = .86 + .14 * k; f.translate(x + w / 2, y + h / 2 + (1 - k) * 40); f.scale(s, s); f.translate(-w / 2, -h / 2);
    f.shadowColor = '#0007'; f.shadowBlur = 46; f.shadowOffsetY = 18; f.fillStyle = bar; box(0, 0, w, h, 16); f.fill(); f.shadowColor = 'transparent'; f.clip(); body(w, h);
    f.fillStyle = bar; f.fillRect(0, 0, w, 40); ['#ec6a5e', '#f4bf4f', '#61c554'].forEach((c, i) => { f.fillStyle = c; f.beginPath(); f.arc(24 + i * 22, 20, 7, 0, 7); f.fill(); });
    f.fillStyle = ink; f.font = `600 17px ${SANS}`; f.textAlign = 'center'; f.fillText(title, w / 2, 21); f.restore(); };
  const TABS = ['#d9644a', '#4a7fd9', '#3c9a62', '#b0842c', '#8a63c8', '#5a5a62', '#c24d7c'];
  const face = (t, beat, heat, job) => {
    f.save(); f.clearRect(0, 0, 1512, 982); box(0, 0, 1512, 982, 26); f.clip(); f.textBaseline = 'middle';
    // wallpaper: the icon's folds, large
    f.fillStyle = mix([111, 90, 160], [168, 82, 84], heat); f.fillRect(0, 0, 1512, 982);
    f.fillStyle = mix([124, 102, 174], [184, 95, 92], heat); f.beginPath(); f.moveTo(0, 982); f.lineTo(0, 560); f.lineTo(560, 0); f.lineTo(1140, 0); f.lineTo(160, 982); f.fill();
    f.fillStyle = mix([98, 78, 146], [150, 70, 76], heat); f.beginPath(); f.moveTo(1512, 982); f.lineTo(1512, 300); f.lineTo(830, 982); f.fill();
    // a browser with far too many tabs
    win(70, 96, 800, 520, job.tabs, '', (w, h) => { f.fillStyle = '#fff'; f.fillRect(0, 40, w, h); f.fillStyle = '#dcdce0'; f.fillRect(0, 40, w, 34); for (let i = 0; i < 60; i++) { const x = 8 + i * 13.1; f.fillStyle = i === 41 ? '#fff' : '#cfcfd4'; box(x, 46, 11.6, 28, 4); f.fill(); f.fillStyle = TABS[i * 5 % 7]; f.beginPath(); f.arc(x + 5.8, 58, 3.6, 0, 7); f.fill(); }
      f.fillStyle = '#efeff2'; box(90, 84, w - 180, 28, 8); f.fill(); f.fillStyle = '#2b2b30'; box(44, 142, 300, 26, 5); f.fill(); f.fillStyle = '#d3d3d8'; for (let i = 0; i < 9; i++) { box(44, 190 + i * 32, [330, 350, 310, 345, 250, 340, 320, 350, 190][i], 12, 5); f.fill(); } f.fillStyle = '#8fb1cf'; box(430, 142, 326, 200, 10); f.fill(); f.fillStyle = '#c9cfd6'; box(430, 360, 326, 90, 10); f.fill(); });
    // a video on its way out
    win(800, 170, 640, 440, job.video, 'Export', (w, h) => { f.fillStyle = '#26262a'; f.fillRect(0, 40, w, h); const g = f.createLinearGradient(0, 60, 0, 330); g.addColorStop(0, '#e9a26b'); g.addColorStop(1, '#8a5a7c'); f.fillStyle = g; f.fillRect(24, 62, w - 48, 274); f.save(); f.beginPath(); f.rect(24, 62, w - 48, 274); f.clip(); f.fillStyle = '#fbe3bd'; f.beginPath(); f.arc(400, 210, 42, 0, 7); f.fill(); const p = -(t * 22 % 300); for (const [c, y, k] of [['#6b4a72', 250, 1], ['#43344f', 290, 1.8]]) { f.fillStyle = c; f.beginPath(); f.moveTo(0, 340); for (let i = -1; i < 9; i++) f.lineTo(p * k % 300 + i * 150, y + (i % 2 ? 34 : -42)); f.lineTo(w, 340); f.fill(); } f.restore();
      const done = t * .06 % 1; f.fillStyle = '#4a4a50'; box(24, 392, w - 48, 12, 6); f.fill(); f.fillStyle = '#5b9cf0'; box(24, 392, Math.max(12, (w - 48) * done), 12, 6); f.fill(); f.fillStyle = '#d8d8de'; f.font = `500 18px ${SANS}`; f.textAlign = 'left'; f.fillText(`Exporting, ${Math.floor(done * 100)}%`, 24, 366); }, '#38383d', '#e4e4ea');
    // a small space game
    win(330, 470, 760, 440, job.game, 'SpaceGame', (w, h) => { f.fillStyle = '#131a2e'; f.fillRect(0, 40, w, h); for (let i = 0; i < 70; i++) { const d = 1 + i % 3, x = ((i * 137.5 - t * 60 * d) % w + w) % w; f.fillStyle = ['#5c6a94', '#93a0c6', '#e6ebfa'][d - 1]; f.fillRect(x, 50 + i * 71 % (h - 60), d * 2, d); }
      f.fillStyle = '#c98a5e'; f.beginPath(); f.arc(620, 170, 74, 0, 7); f.fill(); f.fillStyle = '#a96f4b'; f.beginPath(); f.arc(620, 170, 74, .3, 2.6); f.fill();
      const y = 260 + Math.sin(t * 2.1) * 46, rock = i => ((i * 260 - t * 150) % 900 + 900) % 900 - 60; f.fillStyle = '#7b8199'; [0, 1, 2].forEach(i => { f.beginPath(); f.arc(rock(i), 130 + i * 110, 20 + i * 5, 0, 7); f.fill(); });
      f.fillStyle = '#ffb35c'; f.beginPath(); f.moveTo(118, y - 9); f.lineTo(84 - Math.random() * 20, y); f.lineTo(118, y + 9); f.fill(); f.fillStyle = '#eef1fb'; f.beginPath(); f.moveTo(210, y); f.lineTo(118, y - 26); f.lineTo(134, y); f.lineTo(118, y + 26); f.fill(); f.fillStyle = '#7fe0c2'; for (let i = 0; i < 3; i++) f.fillRect(230 + (t * 700 + i * 170) % 520, y - 2, 34, 4);
      f.fillStyle = '#0008'; box(20, 58, 190, 18, 5); f.fill(); f.fillStyle = '#5fc27e'; box(23, 61, 140, 12, 3); f.fill(); }, '#22283c', '#dfe4f5');
    // the heart stays in front
    const aside = Math.max(job.tabs, job.video, job.game), s = (.62 - .27 * aside) * (1 + .075 * beat); f.save(); f.translate(756 + 548 * aside, 505 + 290 * aside); f.shadowColor = '#0005'; f.shadowBlur = 50; f.shadowOffsetY = 16;
    for (const [p, a, c] of [[A, -45, '#c5aefa'], [B, 45, '#d9c8fd'], [C, 45, '#fbf9ff']]) { f.save(); f.translate(0, 268 * s); f.scale(s, s); f.rotate(a * Math.PI / 180); f.fillStyle = c; f.fill(p); f.restore(); f.shadowColor = 'transparent'; } f.restore();
    // menu bar and camera
    f.fillStyle = '#00000038'; f.fillRect(0, 0, 1512, 40); f.fillStyle = '#fff'; f.textAlign = 'left'; f.font = `600 19px ${SANS}`; f.fillText('HealthBar', 34, 21); f.font = `500 19px ${SANS}`;
    let x = 1478; f.textAlign = 'right'; [...bars].reverse().forEach(b => { const [txt, k] = b.get(); f.fillStyle = '#fff'; f.fillText(txt, x, 21); x -= f.measureText(txt).width + 8; f.fillStyle = '#ffffff4d'; box(x - 34, 14, 34, 13, 3.5); f.fill(); f.fillStyle = b.light; box(x - 34, 14, Math.max(4, 34 * k), 13, 3.5); f.fill(); x -= 58; });
    f.fillStyle = '#000'; f.beginPath(); f.roundRect(661, -20, 190, 58, 14); f.fill(); f.fillStyle = '#15151c'; f.beginPath(); f.arc(756, 18, 6, 0, 7); f.fill();
    f.restore(); ftex.needsUpdate = true;
  };

  /* The iPhone: larger than life, so that its numbers can be read */
  const PW = 2.02, PH = 4.2, phone = new T.Group(); scene.add(phone);
  const up = (geo, z) => geo.rotateX(Math.PI / 2).translate(0, PH / 2, z);
  add(phone, up(slab(PW, PH, .22, .33, .05, 6), -.22), std(0x8f9096, .34, .9), 0, 0, 0, true);
  add(phone, up(slab(PW - .05, PH - .05, .02, .305, .006, 3), -.012), black);
  for (const [x, y, h] of [[1, 2.75, .52], [-1, 3.0, .3], [-1, 2.6, .3]]) add(phone, new Box(.03, h, .09, 3, .014), alu, x * (PW / 2 + .004), y, -.11);
  const PSW = PW - .13, PSH = PH - .13, [pc, g] = canvas2d(720, Math.round(720 * PSH / PSW)), ptex = texture(pc), PT = pc.height;
  const pscreen = new T.Mesh(new T.PlaneGeometry(PSW, PSH), flat(ptex)); pscreen.position.set(0, PH / 2, .0095); phone.add(pscreen);
  const [sc, sg] = canvas2d(256, 256), pool = sg.createRadialGradient(128, 128, 8, 128, 128, 126); pool.addColorStop(0, '#000c'); pool.addColorStop(.45, '#0005'); pool.addColorStop(1, '#0000'); sg.fillStyle = pool; sg.fillRect(0, 0, 256, 256);
  const under = new T.Mesh(new T.PlaneGeometry(3.1, 1.5).rotateX(-Math.PI / 2), flat(texture(sc), {toneMapped: true, opacity: .6})); under.position.y = .006; scene.add(under);
  const COND = '"Sofia Sans Condensed",-apple-system,sans-serif';
  const say = (txt, x, y, size, color, align = 'left', weight = 500) => { g.fillStyle = color; g.font = `${weight} ${size}px ${COND}`; g.textAlign = align; g.fillText(txt, x, y); return g.measureText(txt).width; };
  const app2d = () => {
    const a = app(), M = 50, E = 720 - M, GB = a.free < 50 ? '#ffb84d' : '#7be7ff', dim = '#d5dfe6';
    g.save(); g.clearRect(0, 0, 720, PT); g.beginPath(); g.roundRect(0, 0, 720, PT, 96); g.clip(); g.textBaseline = 'alphabetic';
    const bg = g.createLinearGradient(0, 0, 0, PT); bg.addColorStop(0, '#052430'); bg.addColorStop(.4, '#03121b'); bg.addColorStop(1, '#0c1128'); g.fillStyle = bg; g.fillRect(0, 0, 720, PT);
    g.fillStyle = '#000'; g.beginPath(); g.roundRect(262, 28, 196, 56, 28); g.fill();
    say(new Date().toTimeString().slice(0, 5), 150, 70, 34, '#fff', 'center', 600); g.strokeStyle = '#fff9'; g.lineWidth = 3; g.beginPath(); g.roundRect(552, 46, 48, 24, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(557, 51, 32, 14, 3); g.fill();
    say('MacBook Pro', M, 172, 52, '#fff', 'left', 600); say('Live', E, 170, 36, '#8dffb0', 'right');
    // free disk space
    const cx = 360, cy = 500, turn = Math.PI * 1.5, from = Math.PI * .75, cells = 60, lit = Math.max(1, Math.round(cells * a.free / a.total));
    for (let i = 0; i < cells; i++) { const on = i >= cells - lit, th = from + (i + .14) / cells * turn; g.strokeStyle = on ? GB : GB + '47'; g.lineWidth = on ? 46 : 30; g.beginPath(); g.arc(cx, cy, 236, th, th + turn / cells * (on ? 1.02 : .68)); g.stroke(); }
    g.strokeStyle = GB + '99'; g.lineWidth = 3; for (const [b, e] of [[2.3, 4.0], [4.85, 6.35]]) { g.beginPath(); g.arc(cx, cy, 190, b, e); g.stroke(); }
    say('Macintosh HD', cx, 420, 34, dim, 'center'); g.shadowColor = GB; g.shadowBlur = 26; say(a.free.toFixed(1), cx, 540, 128, '#fff', 'center', 600); g.shadowBlur = 0; say('GB free', cx, 594, 40, '#fff', 'center');
    // CPU, one bar for each core
    let y = 850; const w = say('CPU', M, y, 42, dim), w2 = say('12 performance', M + w + 14, y, 29, '#8dffb0'); say('4 efficiency', M + w + w2 + 32, y, 29, '#5cd6c8'); say(Math.round(a.load * 100) + '%', E, y, 78, '#8dffb0', 'right');
    a.cores.forEach((v, i) => { const x = M + i * 38 + (i > 11 ? 16 : 0), c = i > 11 ? '#5cd6c8' : '#8dffb0', h = Math.max(4, 104 * v); g.fillStyle = c + '2b'; g.fillRect(x, y + 24, 30, 104); g.fillStyle = c; g.fillRect(x, y + 128 - h, 30, h); });
    y = 1090; say('Memory', M, y, 42, dim); const of = say(' of 64 GB', E, y, 40, '#c9a6ff', 'right'); say(Math.round(a.mem), E - of - 4, y, 78, '#c9a6ff', 'right');
    for (let i = 0; i < 26; i++) { g.fillStyle = i < Math.round(26 * a.mem / 64) ? '#c9a6ff' : '#c9a6ff2e'; g.fillRect(M + i * 23.9, y + 26, 17, 40); }
    const small = (x, yy, name, val, k, c) => { say(name, x, yy, 40, dim); say(val, x + 288, yy, 64, c, 'right'); g.fillStyle = c + '38'; g.fillRect(x, yy + 22, 288, 15); g.fillStyle = c; g.fillRect(x, yy + 22, 288 * Math.min(1, k), 15); };
    small(M, 1290, 'Chip', Math.round(a.temp) + '°', (a.temp - 30) / 75, '#ff9d76'); small(E - 288, 1290, 'GPU', Math.round(a.gpu) + '%', a.gpu / 100, '#7fa8ff');
    if (PT > 1440) { small(M, 1420, 'Down', a.down, a.pull, '#5fe3c0'); small(E - 288, 1420, 'Battery', Math.round(a.bat) + '%', a.bat / 100, '#d4f06a'); }
    g.restore(); ptex.needsUpdate = true; };

  /* Health bars */
  const plate = new T.Group(); scene.add(plate);
  const N = 16, SGW = .27, SGH = .38, SG = .045, L = N * SGW + (N - 1) * SG;
  const text = (w, h) => { const [cv, g] = canvas2d(w * 200, h * 200), t = texture(cv), m = new T.Mesh(new T.PlaneGeometry(w, h), flat(t)); let was; m.set = (s, color, align, weight) => { if (was === s + color) return; was = s + color; g.clearRect(0, 0, cv.width, cv.height); g.font = `${weight} ${h * 150}px ${SANS}`; g.fillStyle = color; g.textBaseline = 'middle'; g.textAlign = align; g.fillText(s, align === 'right' ? cv.width - 4 : 4, cv.height / 2 + 4); t.needsUpdate = true; }; return m; };
  const frame = std(0x1b1b1f, .5), off = std(0x34343a, .65);
  const lanes = bars.map((b, i) => { const g = new T.Group(); g.position.y = (bars.length - 1 - i) * .72; plate.add(g);
    add(g, new Box(L + .2, SGH + .2, .26, 6, .12), frame, 0, 0, -.07, true);
    const on = std(b.color, .42, 0, {emissive: b.color, emissiveIntensity: .32}), seg = Array.from({length: N}, (_, j) => add(g, new Box(SGW, SGH, .22, 4, .055), off, -L / 2 + SGW / 2 + j * (SGW + SG), 0, .06));
    const name = text(2.4, .5), val = text(1.8, .5); name.position.set(-L / 2 - 1.42, 0, .05); val.position.set(L / 2 + 1.12, 0, .05); g.add(name, val);
    return {b, on, seg, name, val}; });

  let ink = '#1d1d1f', mx = 0, my = 0, px = 0, py = 0, phase = 0, last = 0, n = 0;
  const job = {tabs: 0, video: 0, game: 0}, warm = new T.Color(0xf07a62), calm = new T.Color(0x9a7ff0);
  return {
    size(w, h) { gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false); cam.aspect = w / h; const fit = Math.max(1, 1.06 / cam.aspect); cam.position.set(0, 7.7 * fit, 25.2 * fit); cam.lookAt(.1, 3.2, 0); cam.updateProjectionMatrix(); },
    theme(night) { ink = night ? '#f5f5f7' : '#1d1d1f'; floor.material.opacity = night ? .2 : .06; touch.material.opacity = night ? .95 : .62; gl.toneMappingExposure = night ? .74 : .98; glow.intensity = night ? 1.7 : .6; },
    look(x, y) { mx = x; my = y; },
    draw(t, {stress = 0, heat = 0, doing = {}, still = false} = {}) {
      const dt = Math.min(.1, Math.max(0, t - last)); last = t;
      px += (mx - px) * .06; py += (my - py) * .06;
      for (const k in job) job[k] = still ? +!!doing[k] : job[k] + (+!!doing[k] - job[k]) * (1 - Math.exp(-dt * 9));
      phase = (phase + dt * (1 + stress * 1.4)) % 1;
      const beat = Math.exp(-((phase - .12) ** 2) / .004) + .6 * Math.exp(-((phase - .34) ** 2) / .005);
      if (still || n % 2 === 0) face(t, beat, heat, job);
      if (still || n % 12 === 1) app2d();
      n++;
      glow.color.lerpColors(calm, warm, heat);
      const shake = !still && stress > .5 ? (stress - .5) * .03 : 0;
      mac.rotation.y = -.46 + px * .16; mac.position.x = .72 + Math.sin(t * 61) * shake; lid.rotation.x = -.34 + py * .03;
      plate.rotation.y = -.26 + px * .2; plate.position.set(.75, 6.25 + (still ? 0 : Math.sin(t * 1.3) * .05), -.6);
      const lift = .2 + (still ? 0 : Math.sin(t * 1.3 + 1) * .05); phone.position.set(-3.15, lift, 3.3); phone.rotation.set(-.07, .24 + px * .2, 0); under.position.set(-3.15, .006, 3.2); under.scale.setScalar(1 - (lift - .2));
      lanes.forEach(l => { const [txt, v] = l.b.get(), k = Math.round(v * N); l.seg.forEach((s, j) => { s.material = j < k ? l.on : off; }); l.name.set(l.b.name, ink, 'right', 500); l.val.set(txt, ink, 'left', 600); });
      gl.render(scene, cam);
    }};
}
