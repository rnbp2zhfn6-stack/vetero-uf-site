/*
 * VeteRo procedural 3D viewer.
 * Three.js is fetched only when a viewer approaches the viewport.
 * This is a purpose-built digital reconstruction, not a scan of the physical pillow.
 */
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js";
let threeModulePromise = null;

function loadThree() {
  if (!threeModulePromise) {
    threeModulePromise = import(THREE_URL).catch(error => {
      threeModulePromise = null;
      throw error;
    });
  }
  return threeModulePromise;
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const smooth01 = value => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};

function makeWovenMaps(THREE, base, dark, light, seed) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  let state = seed >>> 0;
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };

  for (let y = 0; y < size; y += 3) {
    ctx.strokeStyle = random() > .5 ? light : dark;
    ctx.globalAlpha = .12 + random() * .08;
    ctx.lineWidth = .65 + random() * .5;
    ctx.beginPath();
    ctx.moveTo(0, y + random());
    ctx.lineTo(size, y + random());
    ctx.stroke();
  }
  for (let x = 0; x < size; x += 3) {
    ctx.strokeStyle = random() > .5 ? light : dark;
    ctx.globalAlpha = .10 + random() * .08;
    ctx.lineWidth = .55 + random() * .45;
    ctx.beginPath();
    ctx.moveTo(x + random(), 0);
    ctx.lineTo(x + random(), size);
    ctx.stroke();
  }
  ctx.globalAlpha = .06;
  for (let i = 0; i < 1600; i += 1) {
    ctx.fillStyle = random() > .5 ? light : dark;
    const px = random() * size;
    const py = random() * size;
    ctx.fillRect(px, py, 1, 1);
  }
  ctx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(7, 2);

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext("2d");
  bumpCtx.fillStyle = "#888888";
  bumpCtx.fillRect(0, 0, size, size);
  bumpCtx.strokeStyle = "#b5b5b5";
  bumpCtx.lineWidth = 1;
  for (let y = 0; y < size; y += 3) {
    bumpCtx.beginPath();
    bumpCtx.moveTo(0, y);
    bumpCtx.lineTo(size, y);
    bumpCtx.stroke();
  }
  bumpCtx.strokeStyle = "#696969";
  for (let x = 0; x < size; x += 3) {
    bumpCtx.beginPath();
    bumpCtx.moveTo(x, 0);
    bumpCtx.lineTo(x, size);
    bumpCtx.stroke();
  }
  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(7, 2);
  return { map, bump };
}

function makeFabricMaterial(THREE, palette) {
  const maps = makeWovenMaps(
    THREE,
    palette.base,
    palette.dark,
    palette.light,
    palette.seed
  );
  return new THREE.MeshStandardMaterial({
    map: maps.map,
    bumpMap: maps.bump,
    bumpScale: palette.bump || .006,
    roughness: .96,
    metalness: 0,
    side: THREE.DoubleSide
  });
}

function createCushion(THREE, options) {
  const length = options.length;
  const width = options.width;
  const height = options.height;
  const columns = 8;
  const rows = 2;
  const showChannels = options.channels !== false;
  const group = new THREE.Group();

  function surfaceHeight(x, z, isTop) {
    const edgeX = smooth01((length / 2 - Math.abs(x)) / .22);
    const edgeZ = smooth01((width / 2 - Math.abs(z)) / .14);
    const edge = edgeX * edgeZ;

    const cellX = (x + length / 2) / length * columns;
    const cellZ = (z + width / 2) / width * rows;
    const fractX = cellX - Math.floor(cellX);
    const fractZ = cellZ - Math.floor(cellZ);
    const bump = Math.pow(Math.max(0, Math.sin(Math.PI * fractX)), .62)
      * Math.pow(Math.max(0, Math.sin(Math.PI * fractZ)), .65);

    const seamDistanceX = Math.min(fractX, 1 - fractX) * (length / columns);
    const seamDistanceZ = Math.min(fractZ, 1 - fractZ) * (width / rows);
    const grooveX = Math.exp(-Math.pow(seamDistanceX / .026, 2));
    const grooveZ = Math.exp(-Math.pow(seamDistanceZ / .022, 2));

    if (isTop) {
      if (showChannels) {
        return .018 + edge * (height * .43 + bump * .045 - grooveX * .052 - grooveZ * .046);
      }
      const softFold = Math.cos((x / length) * Math.PI * 2) * Math.cos((z / width) * Math.PI) * .008;
      return .018 + edge * (height * .43 + softFold);
    }
    return -.018 - edge * (height * .38 + (showChannels ? bump * .018 : .006));
  }

  function buildSurface(isTop) {
    const segX = 224;
    const segZ = 56;
    const positions = [];
    const uvs = [];
    const indices = [];
    for (let j = 0; j <= segZ; j += 1) {
      const z = -width / 2 + (j / segZ) * width;
      for (let i = 0; i <= segX; i += 1) {
        const x = -length / 2 + (i / segX) * length;
        positions.push(x, surfaceHeight(x, z, isTop), z);
        uvs.push(i / segX, j / segZ);
      }
    }
    for (let j = 0; j < segZ; j += 1) {
      for (let i = 0; i < segX; i += 1) {
        const a = j * (segX + 1) + i;
        const b = a + 1;
        const c = a + segX + 1;
        const d = c + 1;
        if (isTop) indices.push(a, c, b, b, c, d);
        else indices.push(a, b, c, b, d, c);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  }

  const fabric = options.fabric;
  const top = new THREE.Mesh(buildSurface(true), fabric);
  top.castShadow = true;
  top.receiveShadow = true;
  const bottom = new THREE.Mesh(buildSurface(false), fabric);
  bottom.castShadow = true;
  bottom.receiveShadow = true;
  group.add(top, bottom);

  const perimeterPoints = [];
  const edgeSteps = 80;
  for (let i = 0; i <= edgeSteps; i += 1) {
    const x = -length / 2 + (i / edgeSteps) * length;
    perimeterPoints.push([x, -width / 2]);
  }
  for (let i = 1; i <= 24; i += 1) {
    const z = -width / 2 + (i / 24) * width;
    perimeterPoints.push([length / 2, z]);
  }
  for (let i = 1; i <= edgeSteps; i += 1) {
    const x = length / 2 - (i / edgeSteps) * length;
    perimeterPoints.push([x, width / 2]);
  }
  for (let i = 1; i < 24; i += 1) {
    const z = width / 2 - (i / 24) * width;
    perimeterPoints.push([-length / 2, z]);
  }
  const sidePositions = [];
  const sideIndices = [];
  perimeterPoints.forEach(([x, z]) => {
    sidePositions.push(x, surfaceHeight(x, z, true), z);
    sidePositions.push(x, surfaceHeight(x, z, false), z);
  });
  for (let i = 0; i < perimeterPoints.length; i += 1) {
    const next = (i + 1) % perimeterPoints.length;
    const a = i * 2;
    const b = a + 1;
    const c = next * 2;
    const d = c + 1;
    sideIndices.push(a, b, c, b, d, c);
  }
  const sideGeometry = new THREE.BufferGeometry();
  sideGeometry.setAttribute("position", new THREE.Float32BufferAttribute(sidePositions, 3));
  sideGeometry.setIndex(sideIndices);
  sideGeometry.computeVertexNormals();
  const side = new THREE.Mesh(sideGeometry, fabric);
  side.castShadow = true;
  side.receiveShadow = true;
  group.add(side);

  const thread = new THREE.MeshStandardMaterial({
    color: options.threadColor,
    roughness: .95,
    metalness: 0
  });
  const addSeam = points => {
    const curve = new THREE.CatmullRomCurve3(points);
    const seam = new THREE.Mesh(
      new THREE.TubeGeometry(curve, Math.max(32, points.length * 2), options.seamRadius || .006, 5, false),
      thread
    );
    seam.castShadow = true;
    group.add(seam);
  };

  if (showChannels) {
    for (let column = 1; column < columns; column += 1) {
      const x = -length / 2 + (column / columns) * length;
      const points = [];
      for (let i = 0; i <= 42; i += 1) {
        const z = -width / 2 + .07 + (i / 42) * (width - .14);
        points.push(new THREE.Vector3(x, surfaceHeight(x, z, true) + .006, z));
      }
      addSeam(points);
    }
    for (let row = 1; row < rows; row += 1) {
      const z = -width / 2 + (row / rows) * width;
      const points = [];
      for (let i = 0; i <= 120; i += 1) {
        const x = -length / 2 + .10 + (i / 120) * (length - .20);
        points.push(new THREE.Vector3(x, surfaceHeight(x, z, true) + .006, z));
      }
      addSeam(points);
    }
  } else {
    const edgeSeam = perimeterPoints.map(([x,z]) => {
      const insetX = x * .985;
      const insetZ = z * .91;
      return new THREE.Vector3(insetX, surfaceHeight(insetX,insetZ,true) + .004, insetZ);
    });
    addSeam(edgeSeam);
  }

  return { group, surfaceHeight, length, width, columns, rows };
}

function createRibbon(THREE, points, width, material, segments = 36) {
  const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
  const planeNormal = new THREE.Vector3(0, 0, 1);
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const point = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    let side = new THREE.Vector3().crossVectors(tangent, planeNormal).normalize();
    if (side.lengthSq() < .001) side.set(1, 0, 0);
    positions.push(
      point.x + side.x * width / 2,
      point.y + side.y * width / 2,
      point.z + side.z * width / 2
    );
    positions.push(
      point.x - side.x * width / 2,
      point.y - side.y * width / 2,
      point.z - side.z * width / 2
    );
    uvs.push(t, 0, t, 1);
  }
  for (let i = 0; i < segments; i += 1) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createBow(THREE, side, material, parent) {
  const root = new THREE.Group();
  root.position.set(side * 2.92, .145, 0);
  root.userData.homePosition = root.position.clone();
  root.userData.homeRotation = root.rotation.z;
  parent.add(root);

  const transform = points => points.map(([x, y, z]) => [x * side, y, z]);
  const loopA = transform([
    [0, 0, 0], [.12, .13, .02], [.34, .17, .03],
    [.42, .07, .025], [.30, -.035, .01], [.12, -.025, 0], [0, 0, 0]
  ]);
  const loopB = transform([
    [0, 0, 0], [.12, .13, -.02], [.34, .17, -.03],
    [.42, .07, -.025], [.30, -.035, -.01], [.12, -.025, 0], [0, 0, 0]
  ]);
  const tailA = transform([
    [0, 0, 0], [.18, -.12, .04], [.38, -.21, .08], [.55, -.31, .07]
  ]);
  const tailB = transform([
    [0, 0, 0], [.13, -.11, -.05], [.28, -.25, -.10], [.43, -.35, -.11]
  ]);

  root.add(
    createRibbon(THREE, loopA, .115, material, 40),
    createRibbon(THREE, loopB, .115, material, 40),
    createRibbon(THREE, tailA, .135, material, 32),
    createRibbon(THREE, tailB, .135, material, 32)
  );

  const knot = new THREE.Mesh(
    new THREE.SphereGeometry(.09, 16, 12),
    material
  );
  knot.scale.set(.78, .68, 1.12);
  root.add(knot);

  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(.54, 16, 10),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false
    })
  );
  hit.userData.tieRoot = root;
  root.add(hit);
  return root;
}

function createShadow(THREE) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(64, 64, 6, 64, 64, 62);
  gradient.addColorStop(0, "rgba(45,48,40,.25)");
  gradient.addColorStop(.45, "rgba(45,48,40,.12)");
  gradient.addColorStop(1, "rgba(45,48,40,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(7.5, 2.5),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      opacity: .8
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -.34;
  shadow.renderOrder = 1;
  return shadow;
}

function createScene(THREE, stage) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 60);
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: false
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const smallScreen = window.matchMedia("(max-width: 760px)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, smallScreen ? 1.2 : 1.5));
  renderer.domElement.className = "vetero-3d-canvas";
  renderer.domElement.setAttribute("aria-label", "Interaktiv digital modell av VeteRo. Dra för att vrida, zooma med mushjulet eller nyp på pekskärm. Piltangenterna fungerar när visningen har fokus.");
  renderer.domElement.tabIndex = 0;
  stage.appendChild(renderer.domElement);

  const hemisphere = new THREE.HemisphereLight(0xfff8ec, 0x777468, 2.05);
  scene.add(hemisphere);
  const keyLight = new THREE.DirectionalLight(0xfff4e3, 3.1);
  keyLight.position.set(-3.8, 6.5, 4.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -5;
  keyLight.shadow.camera.right = 5;
  keyLight.shadow.camera.top = 4;
  keyLight.shadow.camera.bottom = -4;
  keyLight.shadow.bias = -.00025;
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0xdce5d2, 1.35);
  fillLight.position.set(4, 2.8, -4.5);
  scene.add(fillLight);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.ShadowMaterial({ color: 0x4c4a41, opacity: .12 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.37;
  floor.receiveShadow = true;
  scene.add(floor);
  scene.add(createShadow(THREE));

  const outerFabric = makeFabricMaterial(THREE, {
    base: "#e5ddce",
    dark: "#b9ad9b",
    light: "#f6f1e7",
    seed: 319,
    bump: .008
  });
  const innerFabric = makeFabricMaterial(THREE, {
    base: "#454942",
    dark: "#282d28",
    light: "#687064",
    seed: 817,
    bump: .007
  });
  const outerThread = new THREE.MeshStandardMaterial({ color: 0xc3b7a5, roughness: .98 });
  const innerThread = new THREE.MeshStandardMaterial({ color: 0x777d70, roughness: .98 });
  const ribbonMaterial = makeFabricMaterial(THREE, {
    base: "#e8dfd0",
    dark: "#bfb29f",
    light: "#f8f2e8",
    seed: 993,
    bump: .007
  });

  const model = new THREE.Group();
  model.rotation.y = -.13;
  scene.add(model);

  const innerGroup = new THREE.Group();
  innerGroup.position.y = -.105;
  model.add(innerGroup);
  const inner = createCushion(THREE, {
    length: 5.78,
    width: 1.34,
    height: .30,
    fabric: innerFabric,
    threadColor: 0x7d8378,
    seamRadius: .0065
  });
  innerGroup.add(inner.group);

  const seedGeometry = new THREE.SphereGeometry(.031, 8, 7);
  seedGeometry.scale(1.55, .64, .78);
  const seedMaterial = new THREE.MeshStandardMaterial({
    color: 0xb58a50,
    roughness: .84,
    metalness: 0
  });
  const seedCount = 8 * 2 * 5;
  const grains = new THREE.InstancedMesh(seedGeometry, seedMaterial, seedCount);
  grains.castShadow = true;
  grains.receiveShadow = true;
  const seedRecords = [];
  const dummy = new THREE.Object3D();
  let seedIndex = 0;
  let randomSeed = 42;
  const random = () => {
    randomSeed = (randomSeed * 1664525 + 1013904223) >>> 0;
    return randomSeed / 4294967296;
  };
  for (let row = 0; row < 2; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      const cellLeft = -inner.length / 2 + column * (inner.length / 8);
      const cellTop = -inner.width / 2 + row * (inner.width / 2);
      for (let grain = 0; grain < 5; grain += 1) {
        const x = cellLeft + .12 + random() * (inner.length / 8 - .24);
        const z = cellTop + .07 + random() * (inner.width / 2 - .14);
        const y = inner.surfaceHeight(x, z, true) + .036;
        const record = {
          x,
          y,
          z,
          targetX: x,
          targetZ: z,
          rotation: random() * Math.PI
        };
        seedRecords.push(record);
        dummy.position.set(x, y, z);
        dummy.rotation.set(random() * .25, random() * .5, record.rotation);
        const size = .78 + random() * .45;
        dummy.scale.set(size, size, size);
        dummy.updateMatrix();
        grains.setMatrixAt(seedIndex, dummy.matrix);
        seedIndex += 1;
      }
    }
  }
  grains.instanceMatrix.needsUpdate = true;
  grains.visible = false;
  innerGroup.add(grains);

  const outerGroup = new THREE.Group();
  outerGroup.position.y = .055;
  model.add(outerGroup);
  const outer = createCushion(THREE, {
    length: 6,
    width: 1.5,
    height: .28,
    fabric: outerFabric,
    threadColor: 0xc8bdac,
    seamRadius: .004,
    channels: false
  });
  outerGroup.add(outer.group);

  const tieRoots = [
    createBow(THREE, -1, ribbonMaterial, outerGroup),
    createBow(THREE, 1, ribbonMaterial, outerGroup)
  ];

  const cameraState = {
    yaw: .45,
    pitch: .76,
    radius: 10.0,
    target: new THREE.Vector3(0, -.01, 0)
  };
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const tieTargets = [];
  tieRoots.forEach(root => {
    const target = root.children.find(child => child.userData.tieRoot === root);
    if (target) tieTargets.push(target);
  });

  return {
    scene,
    camera,
    renderer,
    model,
    outerGroup,
    innerGroup,
    grains,
    seedRecords,
    tieRoots,
    tieTargets,
    raycaster,
    pointer,
    cameraState,
    materials: [outerFabric, innerFabric, outerThread, innerThread, ribbonMaterial, seedMaterial],
    geometries: [seedGeometry]
  };
}

function startViewer(root, THREE) {
  const stage = root.querySelector("[data-vr3d-stage]");
  const poster = root.querySelector("[data-vr3d-poster]");
  const loader = root.querySelector("[data-vr3d-loader]");
  const status = root.querySelector("[data-vr3d-status]");
  const insideButton = root.querySelector("[data-vr3d-inside]");
  const resetButton = root.querySelector("[data-vr3d-reset]");
  const spinButton = root.querySelector("[data-vr3d-spin]");
  if (!stage) return () => {};

  const view = createScene(THREE, stage);
  const {
    scene, camera, renderer, model, outerGroup, innerGroup, grains,
    seedRecords, tieRoots, tieTargets, raycaster, pointer, cameraState
  } = view;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let inside = false;
  let spinning = !reducedMotion;
  let autoPauseUntil = 0;
  let visible = true;
  let pageVisible = !document.hidden;
  let raf = 0;
  let lastTime = 0;
  let velocityYaw = 0;
  let velocityPitch = 0;
  let tug = null;
  let tugPointer = null;
  let gesture = "none";
  let activePointer = null;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let pinchStartDistance = 0;
  let pinchStartRadius = cameraState.radius;
  let pinchStartMidpoint = { x: 0, y: 0 };
  let pinchStartTarget = { x: 0, y: 0 };
  let resizeObserver = null;
  let visibilityObserver = null;
  let resizeFallback = false;
  let destroyed = false;

  function setStatus(message) {
    if (status) status.textContent = message;
  }

  function updateCamera() {
    const { yaw, pitch, radius, target } = cameraState;
    const horizontal = radius * Math.cos(pitch);
    camera.position.set(
      target.x + Math.sin(yaw) * horizontal,
      target.y + Math.sin(pitch) * radius,
      target.z + Math.cos(yaw) * horizontal
    );
    camera.lookAt(target);
  }

  function renderOnce() {
    if (destroyed || !visible || !pageVisible) return;
    updateCamera();
    renderer.render(scene, camera);
  }

  function requestFrame() {
    if (!raf && visible && pageVisible && !destroyed) {
      raf = window.requestAnimationFrame(tick);
    }
  }

  function updateGrains(delta) {
    if (!inside) return;
    const gravityX = clamp(Math.sin(cameraState.yaw) * Math.sin(cameraState.pitch) * .14, -.12, .12);
    const gravityZ = clamp(-Math.cos(cameraState.yaw) * Math.sin(cameraState.pitch) * .06, -.06, .06);
    const object = new THREE.Object3D();
    for (let i = 0; i < seedRecords.length; i += 1) {
      const seed = seedRecords[i];
      const cellColumn = Math.floor((seed.x + innerGroup.position.x + 5.78 / 2) / (5.78 / 8));
      const cellRow = seed.z > 0 ? 1 : 0;
      const left = -5.78 / 2 + clamp(cellColumn, 0, 7) * (5.78 / 8);
      const right = left + 5.78 / 8;
      const near = cellRow === 0 ? -1.34 / 2 + .04 : 0 + .04;
      const far = cellRow === 0 ? 0 - .04 : 1.34 / 2 - .04;
      seed.targetX = clamp(seed.x + gravityX, left + .045, right - .045);
      seed.targetZ = clamp(seed.z + gravityZ, near, far);
      const amount = 1 - Math.pow(.001, delta);
      seed.x += (seed.targetX - seed.x) * amount;
      seed.z += (seed.targetZ - seed.z) * amount;
      object.position.set(seed.x, seed.y, seed.z);
      object.rotation.set(.08, .12, seed.rotation);
      object.scale.setScalar(1);
      object.updateMatrix();
      grains.setMatrixAt(i, object.matrix);
    }
    grains.instanceMatrix.needsUpdate = true;
  }

  function tick(now) {
    raf = 0;
    if (destroyed || !visible || !pageVisible) return;
    const delta = lastTime ? Math.min((now - lastTime) / 1000, .04) : .016;
    lastTime = now;
    let moving = false;

    if (spinning && !reducedMotion && now > autoPauseUntil && !activePointer) {
      cameraState.yaw += delta * .115;
      moving = true;
    }
    if (!activePointer && (Math.abs(velocityYaw) > .00004 || Math.abs(velocityPitch) > .00004)) {
      cameraState.yaw += velocityYaw;
      cameraState.pitch = clamp(cameraState.pitch + velocityPitch, .16, 1.43);
      const decay = Math.pow(.06, delta);
      velocityYaw *= decay;
      velocityPitch *= decay;
      moving = true;
    }

    const targetY = inside ? .58 : .055;
    const gap = targetY - outerGroup.position.y;
    if (Math.abs(gap) > .001) {
      outerGroup.position.y += gap * Math.min(1, delta * 6.5);
      moving = true;
    } else {
      outerGroup.position.y = targetY;
    }

    tieRoots.forEach(root => {
      if (root === tug) {
        moving = true;
        return;
      }
      const home = root.userData.homePosition;
      const dx = home.x - root.position.x;
      const dy = home.y - root.position.y;
      const dz = home.z - root.position.z;
      if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > .001) {
        const spring = Math.min(1, delta * 9);
        root.position.x += dx * spring;
        root.position.y += dy * spring;
        root.position.z += dz * spring;
        root.rotation.z += (root.userData.homeRotation - root.rotation.z) * spring;
        moving = true;
      }
    });

    updateGrains(delta);
    updateCamera();
    renderer.render(scene, camera);

    if (moving || activePointer || tug || (spinning && !reducedMotion)) {
      requestFrame();
    }
  }

  function resize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderOnce();
  }

  function resetView() {
    cameraState.yaw = .45;
    cameraState.pitch = .76;
    cameraState.radius = 10.0;
    cameraState.target.set(0, -.01, 0);
    velocityYaw = 0;
    velocityPitch = 0;
    renderOnce();
    requestFrame();
    setStatus(inside ? "Innerkudden visas. Vänd modellen för att se facken från fler håll." : "Dra för att vrida kudden. Nyp eller scrolla för att zooma.");
  }

  function setInside(next) {
    inside = next;
    grains.visible = inside;
    if (insideButton) {
      insideButton.setAttribute("aria-pressed", String(inside));
      insideButton.textContent = inside ? "Visa hela kudden" : "Visa insidan";
    }
    setStatus(inside
      ? "Örngottet har lyfts undan. Nu syns innerkudden, sömmarna och vetekornen i sina fack."
      : "Hela kudden visas. Dra i ett knytband för att se hur det rör sig.");
    requestFrame();
  }

  function toggleSpin() {
    spinning = !spinning;
    autoPauseUntil = 0;
    if (spinButton) {
      spinButton.setAttribute("aria-pressed", String(spinning));
      spinButton.textContent = spinning ? "Pausa snurr" : "Starta snurr";
    }
    if (spinning) requestFrame();
    else renderOnce();
  }

  function pointerCoordinates(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function findTie(event) {
    pointerCoordinates(event);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(tieTargets, false);
    if (!hits.length) return null;
    return hits[0].object.userData.tieRoot || null;
  }

  const pointerPositions = new Map();

  function onPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0 && event.button !== 2) return;
    renderer.domElement.focus({ preventScroll: true });
    renderer.domElement.setPointerCapture?.(event.pointerId);
    pointerPositions.set(event.pointerId, { x: event.clientX, y: event.clientY });
    autoPauseUntil = performance.now() + 3200;
    velocityYaw = 0;
    velocityPitch = 0;

    if (pointerPositions.size === 1 && event.button !== 2 && !event.shiftKey) {
      const hit = findTie(event);
      if (hit && !inside) {
        tug = hit;
        tugPointer = event.pointerId;
        gesture = "tug";
        activePointer = event.pointerId;
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
        renderer.domElement.classList.add("is-tugging");
        setStatus("Du drar i knytbandet. Släpp för att låta det falla tillbaka.");
        return;
      }
    }

    if (pointerPositions.size === 2) {
      const values = [...pointerPositions.values()];
      pinchStartDistance = Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y);
      pinchStartRadius = cameraState.radius;
      pinchStartMidpoint = { x: (values[0].x + values[1].x) / 2, y: (values[0].y + values[1].y) / 2 };
      pinchStartTarget = { x: cameraState.target.x, y: cameraState.target.y };
      gesture = "pinch";
      activePointer = event.pointerId;
      return;
    }

    if (event.button === 2 || event.shiftKey) gesture = "pan";
    else gesture = "rotate";
    activePointer = event.pointerId;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    renderer.domElement.classList.add("is-dragging");
  }

  function onPointerMove(event) {
    if (!pointerPositions.has(event.pointerId)) return;
    pointerPositions.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (gesture === "pinch" && pointerPositions.size >= 2) {
      const values = [...pointerPositions.values()];
      const distance = Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y);
      if (pinchStartDistance > 0) {
        const midX = (values[0].x + values[1].x) / 2;
        const midY = (values[0].y + values[1].y) / 2;
        cameraState.radius = clamp(pinchStartRadius * (pinchStartDistance / Math.max(30, distance)), 6.1, 12.5);
        const panScale = pinchStartRadius * .00125;
        cameraState.target.x = clamp(pinchStartTarget.x - (midX - pinchStartMidpoint.x) * panScale, -1.2, 1.2);
        cameraState.target.y = clamp(pinchStartTarget.y + (midY - pinchStartMidpoint.y) * panScale, -.7, .8);
        requestFrame();
      }
      return;
    }

    if (event.pointerId !== activePointer) return;
    const dx = event.clientX - lastPointerX;
    const dy = event.clientY - lastPointerY;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;

    if (gesture === "tug" && tug && tugPointer === event.pointerId) {
      tug.position.z = clamp(tug.position.z + dx * .0024, -.30, .30);
      tug.position.y = clamp(tug.position.y - dy * .0014, tug.userData.homePosition.y - .16, tug.userData.homePosition.y + .14);
      tug.rotation.z = clamp(tug.rotation.z + dx * .001, -.16, .16);
      requestFrame();
      return;
    }

    if (gesture === "rotate") {
      cameraState.yaw -= dx * .0062;
      cameraState.pitch = clamp(cameraState.pitch + dy * .0045, .16, 1.43);
      velocityYaw = -dx * .00048;
      velocityPitch = dy * .00034;
    } else if (gesture === "pan") {
      const panScale = cameraState.radius * .0016;
      cameraState.target.x -= dx * panScale;
      cameraState.target.y += dy * panScale;
      cameraState.target.x = clamp(cameraState.target.x, -1.2, 1.2);
      cameraState.target.y = clamp(cameraState.target.y, -.7, .8);
    }
    requestFrame();
  }

  function onPointerUp(event) {
    pointerPositions.delete(event.pointerId);
    if (gesture === "tug" && event.pointerId === tugPointer) {
      tug = null;
      tugPointer = null;
      gesture = "none";
      activePointer = null;
      renderer.domElement.classList.remove("is-tugging");
      setStatus("Knytbandet faller tillbaka på plats.");
      requestFrame();
      return;
    }
    if (event.pointerId === activePointer) {
      activePointer = null;
      gesture = "none";
      renderer.domElement.classList.remove("is-dragging");
      requestFrame();
    }
    if (pointerPositions.size < 2 && gesture === "pinch") {
      gesture = "none";
      activePointer = null;
    }
  }

  function onWheel(event) {
    event.preventDefault();
    autoPauseUntil = performance.now() + 3200;
    cameraState.radius = clamp(cameraState.radius + event.deltaY * .006, 6.1, 12.5);
    requestFrame();
  }

  function onKeyDown(event) {
    const key = event.key;
    if (key === "ArrowLeft") cameraState.yaw -= .12;
    else if (key === "ArrowRight") cameraState.yaw += .12;
    else if (key === "ArrowUp") cameraState.pitch = clamp(cameraState.pitch + .08, .16, 1.43);
    else if (key === "ArrowDown") cameraState.pitch = clamp(cameraState.pitch - .08, .16, 1.43);
    else if (key === "+" || key === "=") cameraState.radius = clamp(cameraState.radius - .35, 6.1, 12.5);
    else if (key === "-") cameraState.radius = clamp(cameraState.radius + .35, 6.1, 12.5);
    else if (key === "Home") resetView();
    else if (key === " ") {
      event.preventDefault();
      toggleSpin();
      return;
    } else return;
    event.preventDefault();
    autoPauseUntil = performance.now() + 3200;
    velocityYaw = 0;
    velocityPitch = 0;
    requestFrame();
  }

  function onContextMenu(event) {
    event.preventDefault();
  }

  insideButton?.addEventListener("click", () => setInside(!inside));
  resetButton?.addEventListener("click", resetView);
  spinButton?.addEventListener("click", toggleSpin);
  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointermove", onPointerMove);
  renderer.domElement.addEventListener("pointerup", onPointerUp);
  renderer.domElement.addEventListener("pointercancel", onPointerUp);
  renderer.domElement.addEventListener("wheel", onWheel, { passive: false });
  renderer.domElement.addEventListener("keydown", onKeyDown);
  renderer.domElement.addEventListener("contextmenu", onContextMenu);

  function onContextLost(event) {
    event.preventDefault();
    spinning = false;
    activePointer = null;
    tug = null;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    renderer.domElement.style.visibility = "hidden";
    if (poster) {
      poster.hidden = false;
      poster.classList.remove("is-poster-hidden");
    }
    root.dataset.vr3dState = "fallback";
    [insideButton, resetButton, spinButton].forEach(button => {
      if (button) button.disabled = true;
    });
    setStatus("3D-visningen pausades av webbläsaren. Produktbilden visas i stället.");
  }
  renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);

  function setVisible(next) {
    visible = next;
    if (!visible && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
      lastTime = 0;
    } else if (visible) {
      requestFrame();
    }
  }

  if ("IntersectionObserver" in window) {
    visibilityObserver = new IntersectionObserver(entries => {
      setVisible(Boolean(entries[0]?.isIntersecting));
    }, { rootMargin: "160px 0px", threshold: .01 });
    visibilityObserver.observe(root);
  } else {
    visible = true;
  }

  const visibilityListener = () => {
    pageVisible = !document.hidden;
    if (pageVisible) requestFrame();
    else if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
      lastTime = 0;
    }
  };
  document.addEventListener("visibilitychange", visibilityListener);

  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
  } else {
    window.addEventListener("resize", resize);
    resizeFallback = true;
  }
  resize();

  if (poster) {
    poster.classList.add("is-poster-ready");
    poster.addEventListener("transitionend", () => {
      if (poster.classList.contains("is-poster-hidden")) poster.hidden = true;
    }, { once: true });
  }
  root.dataset.vr3dState = "ready";
  loader?.classList.add("is-hidden");
  if (poster) {
    poster.classList.add("is-poster-hidden");
    window.setTimeout(() => { poster.hidden = true; }, 480);
  }
  setStatus(reducedMotion
    ? "Dra för att vrida. Använd piltangenterna när visningen har fokus."
    : "Dra för att vrida, nyp eller scrolla för att zooma. Prova att dra i knytpartiet.");
  if (insideButton) insideButton.disabled = false;
  if (resetButton) resetButton.disabled = false;
  if (spinButton) {
    spinButton.disabled = reducedMotion;
    spinButton.textContent = reducedMotion ? "Automatisk rotation avstängd" : "Pausa snurr";
    spinButton.setAttribute("aria-pressed", String(spinning));
  }
  renderOnce();
  if (spinning && !reducedMotion) requestFrame();

  function dispose() {
    if (destroyed) return;
    destroyed = true;
    if (raf) cancelAnimationFrame(raf);
    visibilityObserver?.disconnect();
    resizeObserver?.disconnect();
    if (resizeFallback) window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", visibilityListener);
    renderer.domElement.removeEventListener("pointerdown", onPointerDown);
    renderer.domElement.removeEventListener("pointermove", onPointerMove);
    renderer.domElement.removeEventListener("pointerup", onPointerUp);
    renderer.domElement.removeEventListener("pointercancel", onPointerUp);
    renderer.domElement.removeEventListener("wheel", onWheel);
    renderer.domElement.removeEventListener("keydown", onKeyDown);
    renderer.domElement.removeEventListener("contextmenu", onContextMenu);
    renderer.domElement.removeEventListener("webglcontextlost", onContextLost);

    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();
    scene.traverse(object => {
      if (object.geometry) geometries.add(object.geometry);
      if (object.material) {
        const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
        objectMaterials.forEach(material => {
          materials.add(material);
          Object.values(material).forEach(value => {
            if (value && value.isTexture) textures.add(value);
          });
        });
      }
    });
    textures.forEach(texture => texture.dispose());
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  }
  window.addEventListener("pagehide", dispose, { once: true });
  return dispose;
}

async function initialise(root) {
  if (root.dataset.vr3dState === "loading" || root.dataset.vr3dState === "ready") return;
  root.dataset.vr3dState = "loading";
  const status = root.querySelector("[data-vr3d-status]");
  const loader = root.querySelector("[data-vr3d-loader]");
  if (status) status.textContent = "Förbereder visningen…";
  loader?.classList.remove("is-hidden");
  try {
    const THREE = await loadThree();
    startViewer(root, THREE);
  } catch (error) {
    root.dataset.vr3dState = "fallback";
    loader?.classList.add("is-hidden");
    root.querySelectorAll("[data-vr3d-inside],[data-vr3d-reset],[data-vr3d-spin]").forEach(button => {
      button.disabled = true;
    });
    if (status) status.textContent = "3D-vyn kunde inte starta i den här webbläsaren. Produktbilden visas i stället.";
  }
}

function registerViewer(root) {
  if (!("IntersectionObserver" in window)) {
    initialise(root);
    return;
  }
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      initialise(root);
    }
  }, { rootMargin: "260px 0px", threshold: .01 });
  observer.observe(root);
}

document.querySelectorAll("[data-vetero-3d]").forEach(registerViewer);
