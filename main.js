(function () {
  const container = document.getElementById('app');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // Camera
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 1.4, 8);

  // Controls
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 4;
  controls.maxDistance = 16;
  controls.target.set(0, 0.8, 0);

  // Lights
  const ambient = new THREE.AmbientLight(0x6070a0, 0.5);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
  keyLight.position.set(4, 6, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 30;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x66aaff, 0.6);
  rimLight.position.set(-6, 4, -4);
  scene.add(rimLight);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.ShadowMaterial({ opacity: 0.18 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.01;
  floor.receiveShadow = true;
  scene.add(floor);

  // Materials
  const metalMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x7fb3ff,
    metalness: 0.8,
    roughness: 0.35,
    transmission: 0.0,
    envMapIntensity: 1.0,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2
  });

  const bevel = 0.08;
  const textOptions = {
    size: 1.2,
    height: 0.5,
    curveSegments: 10,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.8,
    bevelOffset: 0,
    bevelSegments: 4
  };

  const group = new THREE.Group();
  scene.add(group);

  // Load font and build text
  const loader = new THREE.FontLoader();
  loader.load(
    'https://unpkg.com/three@0.160.0/examples/fonts/helvetiker_bold.typeface.json',
    function (font) {
      const textGeo = new THREE.TextGeometry('BIRDS', { ...textOptions, font });
      textGeo.computeBoundingBox();
      textGeo.center();
      const textMesh = new THREE.Mesh(textGeo, metalMaterial);
      textMesh.castShadow = true;
      textMesh.receiveShadow = true;
      group.add(textMesh);

      // Back plate for subtle contrast
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(7.8, 2.2, 0.12),
        new THREE.MeshPhysicalMaterial({ color: 0x0f172a, metalness: 0, roughness: 0.9 })
      );
      plate.position.z = -0.35;
      plate.receiveShadow = true;
      group.add(plate);

      // Decorative ring
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(5.2, 0.04, 16, 160),
        new THREE.MeshBasicMaterial({ color: 0x3b82f6 })
      );
      torus.rotation.x = Math.PI / 2.8;
      torus.position.y = 0.1;
      group.add(torus);

      // Entrance animation
      group.scale.set(0.8, 0.8, 0.8);
      group.position.y = 0.4;
    },
    undefined,
    function (err) {
      console.error('Failed to load font', err);
    }
  );

  // Animation
  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.005;
    group.rotation.y = Math.sin(t) * 0.08;
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  // Resize
  function onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  window.addEventListener('resize', onResize);

  // Fullscreen on double-click
  window.addEventListener('dblclick', function () {
    const elem = renderer.domElement;
    if (!document.fullscreenElement) {
      if (elem.requestFullscreen) elem.requestFullscreen();
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
    }
  });
})();


