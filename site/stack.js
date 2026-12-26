/** Stack. One rigid group per machine. All dimensions are in chassis coordinates. */
const { Cam, fit, proj, facing, rings, prism, solid, put, rrect, poly, seg, mk,
  clamp, tween, tset, tval, tdone, register, disposer } = HL;
const W = 200, H = 24, levels = [0, 52, 104];
const path = (g, d, cls) => mk("path", { d, class: cls }, g);
const times = (n, fn) => Array.from({ length: n }, (_, j) => fn(j)).join("");

// Lay a part out in its own plane, including the two vertical faces.
function plane(g, point) {
  const rect = (x, y, w, h, r = .7) => poly(rrect(x, y, x+w, y+h, r, 3).map(q => point(q.u, q.v)));
  const box = (cls, ...args) => path(g, rect(...args), cls);
  const line = (cls, x, y, u, v) => path(g, seg(point(x,y), point(u,v)), "nf " + cls);
  function bolt(x, y, r = 1.45) {
    box("bolt", x-r, y-r, 2*r, 2*r, r);
    line("sil slot", x-.48*r, y+.38*r, x+.48*r, y-.38*r);
  }
  function grid(cls, x, y, nx, ny, dx, dy, w, h, r) {
    return path(g, times(nx, i => times(ny, j => rect(x+i*dx, y+j*dy, w, h, r))), cls);
  }
  return { box, line, grid, bolt };
}

function cover({ box, line, grid, bolt }, i) {
  box("sil lid", 1, 1, 198, 198, 3);
  box("lo seam", 6, 5, 188, 181, 2);
  line("sil fold", 2, 187.5, 198, 187.5);
  line("lo", 3, 190, 197, 190);
  for (const x of [10, 190]) for (const y of [10, 87, 177, 194]) bolt(x,y);
  for (const x of [42, 158]) {
    bolt(x,194,1.2);
    box("lo", x-9, 169, 18, 3, 1.5);
    line("nf", x-7, 170, x+7, 170);
  }
  if (i < 2) {
    // Penumbra from the machine above, confined to the lid.
    for (let j=0; j<5; j++) box("fo shade", 4+j*2, 4+j*2, 183-j*5, 180-j*5, 4);
    return;
  }
  // Punched intake banks, folded cover and captive two-piece release.
  for (const x of [18, 60, 102, 144]) {
    box("lo stamp", x-2, 14, 42, 59, 2);
    grid("nf sil fin", x, 17, 11, 3, 3.65, 19, 1.48, 15.5, .74);
    line("lo", x, 15.4, x+38, 15.4);
  }
  line("lo", 7, 80, 193, 80);
  line("lo", 14, 82, 186, 82);
  for (const x of [18, 176]) {
    box("lo rib", x, 95, 6, 60, 3);
    line("nf", x+1.6, 98, x+1.6, 152);
  }
  box("sil recess", 82, 119, 36, 19, 2);
  box("bolt", 84, 121, 32, 14, 1.6);
  line("nf", 85, 136, 115, 136);
  box("sil catch", 86, 122, 19, 12, 1);
  grid("nf grip", 89, 125, 5, 1, 2.4, 0, .35, 6, .16);
  bolt(110.5,128,2.6);
  for (const x of [33, 164]) grid("nf lo", x, 88, 1, 2, 0, 68, 3, 1.4);
}

function flank({ box, line, grid, bolt }) {
  box("sil side", 2.5, 1.2, 195, 21.8, 1);
  line("lo", 3, 3.1, 197, 3.1);
  line("", 3, 21.2, 197, 21.2);
  for (const x of [6, 48, 153, 193]) bolt(x, 12);
  for (const x of [11, 158]) grid("sil fin", x, 6, 8, 1, 3.4, 0, 1.55, 12, .77);
  box("sil rail", 53, 6.5, 95, 11, 1.5);
  box("nf lo", 55, 8, 91, 8, 1);
  box("lo track", 67, 10.5, 65, 3, 1.5);
  box("sil lever", 96, 8.5, 36, 7, 1);
  bolt(100,12,1.55);
  line("lo", 67, 14.8, 94, 14.8);
  grid("nf grip", 124, 10.5, 3, 1, 2, 0, .35, 3);
  for (const x of [60, 140]) bolt(x,12,2.15);
  for (const y of [4.4, 19.4]) grid("nf lo", 55, y, 6, 1, 17, 0, 6, .4, .2);
  box("sil ear", 187, 3, 10, 18, 1);
  bolt(192, 12, 1.9);
}

function bezel({ box, line, grid, bolt }, i) {
  box("sil face", 2, 1.2, 196, 21.8, 1.3);
  const handle = box("sil ear", 3, 2, 13, 20, 1.5);
  box("sil socket", 6, 6, 7, 12, 2);
  box("lo gripbar", 7.5, 7, 3.2, 10, 1);
  for (const y of [4,20]) bolt(9.5,y,1);
  box("sil aperture", 18, 2.6, 143, 18.8, 1);
  // Storage caddies, cloud cages and the compute node's perforated air dam.
  const count = [3, 5, 2][i], pitch = [29, 28, 33][i];
  for (let j=0; j<count; j++) for (const y of [4,12.6]) {
    const x = 19.5 + j*pitch;
    box("tray", x, y, pitch-1.4, 7.4, .9);
    box("sil lock", x+1, y+1, 5, 5.4, .7);
    line("sil slot", x+2.7, y+2.3, x+2.7, y+5);
    grid("nf vent", x+8, y+1.6, 6, 1, 2.1, 0, .8, 4.3, .4);
    box("dot lamp", x+pitch-6, y+2.7, 2.5, 1.6);
  }
  if (i === 2) for (let k=0; k<4; k++) {
    const x = 86 + k*18.5;
    box("mesh", x, 4, 17.2, 16, 1);
    grid("dot m perforation", x+1.2, 5.1, 6, 5, 2.61, 2.95, 1.55, 1.55);
    grid("dot m perforation", x+2.5, 6.6, 5, 4, 2.61, 2.95, 1.55, 1.55);
  }
  if (i === 0) for (const y of [4,12.7]) for (let j=0; j<5; j++) {
    const x = 107+j*10.55;
    box("tray", x, y, 9.7, 7.2);
    box("sil socket", x+1, y+1.1, 7.7, 4.5);
    grid("nf lo contacts", x+2, y+4.3, 5, 1, 1.25, 0, .35, .9);
  }
  box("sil control", 163, 2.5, 23, 19, 1);
  grid("sil socket", 166, 6, 1, 2, 0, 6.5, 8, 4);
  grid("nf lo", 167, 7, 1, 2, 0, 6.5, 6, .65);
  box("sil bolt", 177, 5, 6, 6, 3);
  const status = box("dot lamp", 178.5, 6.5, 3, 3, 1.5);
  grid("dot lamp", 177, 14, 3, 1, 2.7, 0, 1.6, 1.6);
  box("sil ear", 188, 2, 9, 20, 1.2);
  grid("nf grip", 190, 9, 1, 4, 0, 1.9, 5, .45);
  for (const y of [5.7,18.3]) bolt(192.5,y);
  return { handle, status };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer(), C = Cam(45, .5, 1.16);
  fit(C, [[0,0,128], [W,W,0], [0,W,0], [W,0,0]], 200, 158.5);
  const P = proj(C), front = facing(C), [ring, inner] = rings(0,0,W,W,3.5,.9);
  const ground = plane(svg, (x,y) => P(x,y,-13));
  for (let j=0; j<7; j++) ground.box("fo floor", 1+j*2, 1+j*2, 201-j*4, 201-j*4, 10-j);
  const units = levels.map((z,i) => {
    const g = mk("g", { class:"unit" }, svg);
    g.dataset.layer = i;
    put(solid(g), prism(P, front, ring, inner, z, z+H));
    cover(plane(g, (x,y) => P(x,y,z+H)), i);
    flank(plane(g, (x,y) => P(W,x,z+H-y)), i);
    path(g, seg(P(2,W,z),P(W,W,z))+seg(P(W,W,z),P(W,2,z)), "nf strip");
    return { g, shift:tween(0), last:0, ...bezel(plane(g, (x,y) => P(x,W,z+H-y)), i) };
  });
  const loop = register(stage, (_, now) => {
    let moving = false;
    for (const u of units) {
      const dy = tval(u.shift, now);
      if (dy !== u.last) { u.g.setAttribute("transform", "translate(0 " + dy + ")"); u.last = dy; }
      if (!tdone(u.shift, now)) moving = true;
    }
    return moving;
  });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const assembly = stage.closest('.assembly');
  let active = -1;
  function select(a, amount) {
    const now = performance.now(), from = a < 0 ? active : a;
    active = a;
    assembly.dataset.active = a;
    units.forEach((u,i) => {
      const lit = i === a;
      u.handle.classList.toggle("hi", lit);
      u.status.classList.toggle("m", !lit);
      u.g.classList.toggle("selected", lit);
      const dy = a < 0 || reduced.matches ? 0 : [[9,-3,-5],[9,-2,-9],[5,3,-9]][a][i];
      tset(u.shift, dy * clamp(amount, 3, 11)/9, now, Math.abs(i-from)*40);
    });
    read.textContent = a < 0 ? "rest" : ["cloud","storage","compute"][a];
    loop.wake();
  }
  // The labeled link owns the route for both pointer and keyboard access.
  bag.add(loop.unregister);
  const listen = (node, type, cb) => {
    node.addEventListener(type, cb);
    bag.add(() => node.removeEventListener(type, cb));
  };
  units.forEach(({g}, i) => {
    const link = assembly.querySelector('a[data-layer="'+i+'"]');
    const light = () => select(i,value);
    const clear = () => select(-1,value);
    for (const item of [g,link]) {
      listen(item,'pointerenter',light);
      listen(item,'pointerleave',clear);
    }
    listen(link,'focus',light);
    listen(link,'blur',clear);
    listen(g,'click',() => link.click());
  });
  bag.add(() => svg.replaceChildren());
  select(-1,value);
  return { set(v) { value = v; select(active,v); }, destroy:bag.dispose };
}

hairline({
  name: "stack", means: "Three servers separate as you move down the stack from compute to storage to cloud.",
  rules: [1,2,5,6,8,10], range: [3,9,11], tour: [[121,149],[124,201],[147,264],null], mount,
});
