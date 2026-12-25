let kingdomRenderer = null;
let kingdomScene = null;
let kingdomCamera = null;
let kingdomControls = null;
let kingdomAnimationId = null;
let kingdomNotes = [];
let kingdomTrackIndex = 0;

function openKingdom3D() {
  document.getElementById('level-page').classList.add('hidden');
  document.getElementById('kingdom3d-screen').classList.remove('hidden');
  initKingdom3D();
}

function closeKingdom3D() {
  document.getElementById('kingdom3d-screen').classList.add('hidden');
  document.getElementById('level-page').classList.remove('hidden');
  if (kingdomAnimationId !== null) cancelAnimationFrame(kingdomAnimationId);
}

function initKingdom3D() {
  if (typeof THREE === 'undefined') return;

  const container = document.getElementById('kingdom3d-container');
  container.innerHTML = '';

  kingdomScene = new THREE.Scene();
  kingdomScene.background = new THREE.Color('#fff5f8');

  kingdomCamera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
  kingdomCamera.position.set(0, 7, 18);

  kingdomRenderer = new THREE.WebGLRenderer({ antialias: true });
  kingdomRenderer.setSize(container.clientWidth, container.clientHeight);
  kingdomRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(kingdomRenderer.domElement);

  if (typeof THREE.OrbitControls !== 'undefined') {
    kingdomControls = new THREE.OrbitControls(kingdomCamera, kingdomRenderer.domElement);
    kingdomControls.enableDamping = true;
  }

  kingdomScene.add(new THREE.HemisphereLight('#ffffff', '#7ccfb4', 1.4));
  const light = new THREE.DirectionalLight('#ffffff', 1.2);
  light.position.set(8, 14, 10);
  kingdomScene.add(light);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(14, 48),
    new THREE.MeshStandardMaterial({ color: '#b8e8dc', roughness: 0.8 })
  );
  floor.rotation.x = -Math.PI / 2;
  kingdomScene.add(floor);

  const colors = ['#ffc2d1', '#caf0f8', '#ffe5b4'];
  kingdomNotes = [];
  for (let i = 0; i < 3; i++) {
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 3.5, 12),
      new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.45 })
    );
    stem.position.set((i - 1) * 5, 2.2, 0);
    kingdomScene.add(stem);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 24, 24),
      new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.35 })
    );
    head.position.set((i - 1) * 5 - 0.5, 0.8, 0);
    head.userData.trackIndex = i;
    kingdomScene.add(head);
    kingdomNotes.push(head);
  }

  kingdomRenderer.domElement.addEventListener('pointerdown', onKingdomPointerDown);
  animateKingdom3D();
}

function onKingdomPointerDown(event) {
  if (!kingdomRenderer || !kingdomCamera) return;
  const rect = kingdomRenderer.domElement.getBoundingClientRect();
  const pointer = new THREE.Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  );
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(pointer, kingdomCamera);
  const hit = raycaster.intersectObjects(kingdomNotes)[0];
  if (hit) {
    kingdomTrackIndex = hit.object.userData.trackIndex;
    if (typeof playTrack === 'function') playTrack(kingdomTrackIndex);
  }
}

function animateKingdom3D() {
  kingdomAnimationId = requestAnimationFrame(animateKingdom3D);
  kingdomNotes.forEach((note, index) => {
    note.position.y = 0.8 + Math.sin(performance.now() * 0.002 + index) * 0.35;
  });
  if (kingdomControls) kingdomControls.update();
  kingdomRenderer.render(kingdomScene, kingdomCamera);
}
