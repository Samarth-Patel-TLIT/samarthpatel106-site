(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const dialog = $('rack-dialog'), units = $('units'), stage = $('stage');
  if (units.children.length) return;

  const skills = [
    ['AZURE', 'Microsoft Azure',
      'I hold the Microsoft Azure Administrator Associate certification (AZ-104). I provision virtual machines, configure virtual networks and storage, and troubleshoot connectivity.'],
    ['IDENTITY', 'Active Directory and Microsoft Entra ID',
      'I integrated Salesforce, Five9 and NinjaOne with Entra ID for single sign-on. I manage Active Directory users, groups, service accounts and VPN access.'],
    ['WINDOWS', 'Windows Server',
      'I administered Windows Server and managed DNS, DHCP and VPN services. I used SCCM to deploy software and manage Windows updates.'],
    ['ENDPOINT', 'Intune, NinjaOne and WSUS',
      'I maintained at least 98% patch compliance across 250+ endpoints and Windows servers. I configured Intune enrollment and compliance policies, deployed NinjaOne and ran monthly updates with WSUS.'],
    ['VSPHERE', 'VMware ESXi and vCenter',
      'I upgraded ESXi and vCenter from 7.x to 8.x on an 8-host cluster running 180+ virtual machines. I moved workloads with vMotion and validated each host before upgrading the next.'],
    ['LINUX', 'Red Hat Enterprise Linux',
      'I led the migration of 65+ servers from RHEL 7 to RHEL 8. I also standardized physical and virtual server builds with Red Hat Satellite and Kickstart.'],
    ['AUTOMATION', 'Ansible and Bash',
      'I automated patching, package installation and service checks with Ansible, cutting manual maintenance time by 40%. I also wrote Bash scripts for system configuration and user management.'],
    ['PROJECTS', 'Python, Docker and n8n',
      'I built a Python alerting service and used systemd to run it on Linux. I also deployed Docker services behind Caddy and built n8n workflows that connect APIs to AI models.'],
    ['SECURITY', 'Endpoint security and audits',
      'I resolve vulnerabilities flagged by Rapid7 and maintain Microsoft Defender for Endpoint and CrowdStrike Falcon. I prepare access reviews and evidence for HITRUST and SOC audits.'],
    ['STORAGE', 'Dell PowerStore 500T',
      'I migrated 45 TB of production workloads without interrupting service. I coordinated maintenance windows with application owners, configured SAN zoning and provisioned datastores.'],
    ['BACKUP', 'Veeam and N-able Cove',
      'I use Veeam and tape for production backups and monitor capacity on SAN and NAS storage. In a previous role, I managed backups with N-able Cove Data Protection.'],
    ['HARDWARE', 'Physical servers and provisioning',
      'I installed servers, configured RAID and out-of-band management, and deployed operating systems over PXE. I replaced failed disks, memory and power supplies and coordinated warranty repairs.']
  ];

  let selected = 4;
  let updateRack = () => {};
  const buttons = skills.map(([tag], i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'unit-' + i;
    button.textContent = tag;
    button.addEventListener('click', () => select(i));
    units.appendChild(button);
    return button;
  });

  function select(i) {
    selected = i;
    const [tag, name, text] = skills[i];
    $('d-tag').textContent = 'U' + (42 - i * 2) + ' · ' + tag;
    $('d-name').textContent = name;
    $('d-text').textContent = text;
    buttons.forEach((button, j) => button.setAttribute('aria-pressed', String(i === j)));
    updateRack();
  }
  select(selected);

  // The text and buttons work independently of WebGL.
  const T = window.THREE, canvas = $('rack'), hint = $('hint');
  if (!T) { stage.hidden = true; return; }
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let renderer;
  try {
    renderer = new T.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'low-power'});
  } catch {
    stage.hidden = true;
    return;
  }
  renderer.outputEncoding = T.sRGBEncoding;
  canvas.style.background = 'radial-gradient(ellipse at 55% 37%, #264779, #101f3a 65%, #060f21)';
  hint.textContent = 'Drag to rotate · Select a server';
  const scene = new T.Scene(), rack = new T.Group();
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 60);
  scene.add(rack, new T.HemisphereLight(0xddeaff, 0x445c90, 0.85));
  function light(color, intensity, x, y, z) {
    const source = new T.DirectionalLight(color, intensity);
    source.position.set(x, y, z);
    scene.add(source);
  }
  light(0xf3f8ff, 1.15, 4, 7, 5);
  light(0x568dff, 1.35, -4, 2, -2);

  // Bake the grille, fasteners, drive trays and status lights once. Selection
  // moves a single illuminated bezel, so labels never need repainting.
  function texture(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'));
    const map = new T.CanvasTexture(c);
    map.encoding = T.sRGBEncoding;
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return map;
  }
  function metal(g, w, h, colors) {
    const gradient = g.createLinearGradient(0, 0, 0, h);
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    g.fillStyle = gradient;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(170,200,255,.05)';
    for (let y = 1; y < h; y += 3) g.fillRect(0, y, w, 1);
  }
  function disc(g, x, y, radius, color) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, radius, 0, Math.PI * 2);
    g.fill();
  }
  function grille(g, x, y, cols, rows) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const left = x + c * 13 + (r % 2) * 6, top = y + r * 11;
        disc(g, left, top + 1.5, 5, '#425477');
        disc(g, left, top, 5, '#040b17');
      }
    }
  }
  function face(g, tag, i) {
    metal(g, 1024, 128, ['#526786', '#263854', '#101c33', '#223554']);
    g.fillStyle = '#869bb8';
    g.fillRect(0, 0, 1024, 3);
    g.fillStyle = '#040c1c';
    g.fillRect(0, 123, 1024, 5);
    for (const x of [25, 999]) {
      for (const y of [30, 97]) {
        disc(g, x, y, 15, '#061122');
        disc(g, x, y, 11, '#889bb7');
        g.fillStyle = '#15253f';
        g.fillRect(x - 7, y - 2, 14, 4);
        g.fillRect(x - 2, y - 7, 4, 14);
      }
    }
    g.fillStyle = '#07142b';
    g.fillRect(51, 13, 590, 100);
    g.fillStyle = '#174fc5';
    g.fillRect(54, 16, 100, 94);
    g.fillStyle = '#f2f7ff';
    g.font = 'bold 56px Consolas, monospace';
    g.fillText(String(42 - 2 * i), 70, 82);
    g.font = 'bold 76px Arial, sans-serif';
    g.fillText(tag, 176, 90, 446);
    grille(g, 660, 22, 8, 9);
    for (let j = 0; j < 4; j++) {
      const x = 770 + j * 51;
      g.fillStyle = '#050e1d';
      g.fillRect(x, 12, 49, 101);
      g.fillStyle = '#425778';
      g.fillRect(x + 4, 17, 40, 88);
      g.fillStyle = '#112038';
      g.fillRect(x + 7, 22, 34, 78);
      g.fillStyle = '#6380a7';
      g.fillRect(x + 11, 74, 26, 16);
      const color = j === 0 ? '#479cff' : (i + j) % 4 ? '#57f2cb' : '#364c67';
      g.shadowColor = color;
      g.shadowBlur = 12;
      g.fillStyle = color;
      g.fillRect(x + 13, 33, 22, 10);
      g.shadowBlur = 0;
    }
  }

  const width = 3.35, depth = 1.92, pitch = 0.46, height = pitch * skills.length;
  const cube = new T.BoxGeometry();
  function box(w, h, d, mat, x, y, z) {
    const mesh = new T.Mesh(cube, mat);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    rack.add(mesh);
    return mesh;
  }
  // r128 treats material colors as linear, unlike the sRGB canvas artwork.
  const srgb = hex => new T.Color(hex).convertSRGBToLinear();
  const steel = new T.MeshPhongMaterial({color: srgb(0x425980), specular: srgb(0x829ac8), shininess: 22});
  const inset = new T.MeshPhongMaterial({color: srgb(0x101d34)});
  const blue = new T.MeshBasicMaterial({color: srgb(0x347aff)});
  for (const sign of [-1, 1]) {
    const x = sign * (width / 2 + 0.088);
    box(0.14, height, depth, inset, x, 0, 0);
    box(0.14, height, 0.13, steel, x, 0, depth / 2);
    box(0.025, height, 0.02, blue, x, 0, depth / 2 + 0.07);
    box(width + 0.36, 0.115, depth + 0.16, steel, 0, sign * (height / 2 + 0.06), 0);
  }
  box(width + 0.06, height, 0.04, inset, 0, 0, -depth / 2);
  const chassis = new T.MeshPhongMaterial({
    map: texture(512, 128, g => {
      metal(g, 512, 128, ['#95a8c6', '#465a7c', '#253756']);
      grille(g, 24, 26, 16, 8);
      g.fillStyle = '#122341';
      g.fillRect(254, 39, 240, 42);
      g.fillStyle = '#869eba';
      g.fillRect(260, 44, 230, 14);
    })
  });
  const body = new T.BoxGeometry(width, 0.42, depth);
  const panel = new T.PlaneGeometry(width, 0.42);
  const servers = skills.map(([tag], i) => {
    const server = new T.Mesh(body, chassis);
    const map = texture(1024, 128, g => face(g, tag, i));
    const label = new T.Mesh(panel, new T.MeshBasicMaterial({map}));
    label.position.z = depth / 2 + 0.005;
    server.add(label);
    server.position.y = height / 2 - pitch * (i + 0.5);
    server.userData.index = i;
    rack.add(server);
    return server;
  });
  const bezel = box(width + 0.09, 0.486, 0.04, blue, 0, 0, 0);
  let angle = -0.29, hover = -1, down = null;
  rack.rotation.set(0.055, angle, 0);

  // Only schedule frames during interaction or while easing to a new pose.
  let active = false, visible = true, frame = null, last = 0;
  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    last = 0;
  }
  function invalidate() {
    if (active && dialog.open && visible && !document.hidden && frame === null) {
      frame = requestAnimationFrame(draw);
    }
  }
  function draw(now) {
    frame = null;
    if (!active || !dialog.open || !visible || document.hidden) return;
    const step = motion?.matches ? 1 : 1 - Math.exp(-(last ? now - last : 17) / 65);
    let moving = false;
    function ease(value, target) {
      if (step === 1 || Math.abs(target - value) < 0.001) return target;
      moving = true;
      return value + (target - value) * step;
    }
    rack.rotation.y = ease(rack.rotation.y, angle);
    servers.forEach((server, i) => {
      server.position.z = ease(server.position.z, i === selected ? 0.64 : i === hover ? 0.12 : 0);
    });
    const pos = servers[selected].position;
    bezel.position.set(0, pos.y, pos.z + depth / 2 - 0.02);
    renderer.render(scene, camera);
    last = moving ? now : 0;
    if (moving) invalidate();
  }

  let sizeKey = '';
  function resize() {
    if (!active || !dialog.open) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    const key = [w, h, ratio].join('/');
    if (key !== sizeKey) {
      sizeKey = key;
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const margin = Math.min(34, h * 0.14);
      const distance = Math.max(3.08 * h / (h - margin), 2.48 / camera.aspect);
      camera.position.z = distance / Math.tan(camera.fov * Math.PI / 360) + 1.6;
      camera.setViewOffset(w, h, 0, margin / 2, w, h);
      camera.updateProjectionMatrix();
    }
    invalidate();
  }

  const ray = new T.Raycaster(), pointer = new T.Vector2();
  function hit(e) {
    const r = canvas.getBoundingClientRect();
    pointer.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    ray.setFromCamera(pointer, camera);
    return ray.intersectObjects(servers, false)[0]?.object.userData.index ?? -1;
  }
  function highlight(i) {
    if (hover === i) return;
    hover = i;
    canvas.style.cursor = i < 0 ? 'grab' : 'pointer';
    invalidate();
  }
  function cancelDrag() {
    const id = down?.id;
    down = null;
    if (id != null && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    canvas.style.cursor = 'grab';
    highlight(-1);
  }
  canvas.addEventListener('pointerdown', e => {
    if (!active || down || e.button !== 0) return;
    down = {id: e.pointerId, x: e.clientX, y: e.clientY, angle, moved: false};
    canvas.setPointerCapture(e.pointerId);
    highlight(-1);
    canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', e => {
    if (!active) return;
    if (!down) {
      if (e.pointerType !== 'touch') highlight(hit(e));
      return;
    }
    if (e.pointerId !== down.id) return;
    const dx = e.clientX - down.x;
    if (!down.moved && Math.hypot(dx, e.clientY - down.y) < 5) return;
    down.moved = true;
    angle = Math.max(-1.05, Math.min(1.05, down.angle + dx * 0.009));
    invalidate();
  });
  canvas.addEventListener('pointerup', e => {
    if (!down || e.pointerId !== down.id) return;
    const i = down.moved ? -1 : hit(e);
    cancelDrag();
    if (i >= 0) select(i);
  });
  for (const event of ['pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(event, e => {
      if (e.pointerId === down?.id) cancelDrag();
    });
  }
  canvas.addEventListener('pointerleave', () => { if (!down) highlight(-1); });
  canvas.addEventListener('webglcontextrestored', invalidate);
  updateRack = invalidate;

  // preview.js loads this script once and dispatches startRack on each open.
  // Keep the GPU resources, but detach global listeners while closed.
  const observer = window.ResizeObserver ? new ResizeObserver(resize) : null;
  const intersection = window.IntersectionObserver ? new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) invalidate();
    else stop();
  }) : null;
  function visibility() {
    if (document.hidden) stop();
    else resize();
  }
  dialog.addEventListener('startRack', () => {
    if (!dialog.open || active) return;
    active = visible = true;
    if (observer) observer.observe(stage);
    else window.addEventListener('resize', resize);
    intersection?.observe(stage);
    document.addEventListener('visibilitychange', visibility);
    motion?.addEventListener?.('change', invalidate);
    resize();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open || !active) return;
    active = false;
    stop();
    cancelDrag();
    observer?.disconnect();
    intersection?.disconnect();
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', visibility);
    motion?.removeEventListener?.('change', invalidate);
  });
})();
