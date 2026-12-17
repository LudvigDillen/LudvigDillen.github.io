/*
 * DeCo 3D viewer (_pages/deco.md, .dv). Loads three.js on demand.
 *
 * Every point is one image pixel lifted twice, with VGGT-Ω's depth and camera
 * and with DeCo's (both in the metric ETH3D frame), so the "morph" slider moves
 * each point from one reconstruction to the other. <src>.bin holds int16 [N,3]
 * VGGT-Ω and DeCo positions (quantized over box_min..box_max), uint8 [N,3]
 * colours, uint8 [N] distances to the laser scan for each method (steps of
 * error_step_cm, 255 = no scan coverage), then int16 [M,3] positions and uint8
 * [M,3] colours of the ground-truth points. <src>.json holds the sizes, the
 * box, the up direction and the cameras.
 */
(function () {
  "use strict";

  var THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/+esm";
  var CONTROLS_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js/+esm";
  var RDYLBU = ["#313695", "#4575b4", "#74add1", "#abd9e9", "#e0f3f8", "#ffffbf", "#fee090", "#fdae61", "#f46d43", "#d73027", "#a50026"];

  var VERTEX = [
    "attribute vec3 position2;",
    "attribute vec3 color;",
    "attribute float error1;",
    "attribute float error2;",
    "uniform float morph;",
    "uniform float pointSize;",
    "uniform float pointScale;",
    "uniform float maxPointSize;",
    "uniform float errorMode;",
    "uniform vec3 stops[11];",
    "uniform float errorMax;",
    "uniform float errorStep;",
    "varying vec3 vColor;",
    "vec3 ramp(float t) {",
    "  float x = clamp(t, 0.0, 1.0) * 10.0;",
    "  int i = int(min(floor(x), 9.0));",
    "  vec3 a = stops[0]; vec3 b = stops[1];",
    "  for (int k = 0; k < 10; k++) { if (k == i) { a = stops[k]; b = stops[k + 1]; } }",
    "  return mix(a, b, x - float(i));",
    "}",
    "void main() {",
    "  vec3 p = mix(position, position2, morph);",
    "  vec4 mv = modelViewMatrix * vec4(p, 1.0);",
    "  gl_Position = projectionMatrix * mv;",
    "  gl_PointSize = clamp(pointSize * pointScale / -mv.z, 1.5, maxPointSize);",
    "  vColor = color;",
    "  if (errorMode > 0.5) {",
    "    float e1 = error1 * 255.0; float e2 = error2 * 255.0;",
    "    if (e1 > 254.5 || e2 > 254.5) {",
    "      float g = dot(color, vec3(0.333));",
    "      vColor = vec3(g * 0.45 + 0.45);",
    "    } else {",
    "      vColor = ramp(mix(e1, e2, morph) * errorStep / errorMax);",
    "    }",
    "  }",
    "}",
  ].join("\n");

  var FRAGMENT = [
    "varying vec3 vColor;",
    "void main() {",
    "  vec2 d = gl_PointCoord - 0.5;",
    "  if (dot(d, d) > 0.25) discard;",
    "  gl_FragColor = vec4(vColor, 1.0);",
    "}",
  ].join("\n");

  var LINE_VERTEX = [
    "attribute vec3 position2;",
    "uniform float morph;",
    "void main() {",
    "  gl_Position = projectionMatrix * modelViewMatrix * vec4(mix(position, position2, morph), 1.0);",
    "}",
  ].join("\n");

  var LINE_FRAGMENT = ["uniform vec3 lineColor;", "uniform float opacity;", "void main() { gl_FragColor = vec4(lineColor, opacity); }"].join("\n");

  function hexColors(THREE) {
    return RDYLBU.map(function (h) {
      return new THREE.Color(h).convertLinearToSRGB();
    });
  }

  // Frustum lines (8 segments) for each camera, in the ETH3D frame.
  function frustums(cameras, depth) {
    var out = [];
    cameras.forEach(function (cam) {
      var m = cam.c2w;
      var w = cam.w || 518,
        h = cam.h || 345,
        fx = cam.fx || 400,
        fy = cam.fy || 400;
      var corners = [
        [-w / 2 / fx, -h / 2 / fy],
        [w / 2 / fx, -h / 2 / fy],
        [w / 2 / fx, h / 2 / fy],
        [-w / 2 / fx, h / 2 / fy],
      ].map(function (c) {
        var x = c[0] * depth,
          y = c[1] * depth,
          z = depth;
        return [
          m[0][0] * x + m[0][1] * y + m[0][2] * z + m[0][3],
          m[1][0] * x + m[1][1] * y + m[1][2] * z + m[1][3],
          m[2][0] * x + m[2][1] * y + m[2][2] * z + m[2][3],
        ];
      });
      var o = [m[0][3], m[1][3], m[2][3]];
      for (var i = 0; i < 4; i++) {
        out.push(o, corners[i], corners[i], corners[(i + 1) % 4]);
      }
    });
    return new Float32Array([].concat.apply([], [].concat.apply([], out)));
  }

  function Viewer(root) {
    this.root = root;
    this.src = root.getAttribute("data-src");
    this.status = root.querySelector(".dv-status");
  }

  Viewer.prototype.load = function () {
    var self = this;
    this.root.classList.add("is-loading");
    this.status.textContent = "Loading…";
    Promise.all([
      import(THREE_URL),
      import(CONTROLS_URL),
      fetch(this.src + ".json").then(function (r) {
        return r.json();
      }),
      fetch(this.src + ".bin").then(function (r) {
        return r.arrayBuffer();
      }),
    ])
      .then(function (parts) {
        self.init(parts[0], parts[1].OrbitControls, parts[2], parts[3]);
      })
      .catch(function () {
        self.root.classList.remove("is-loading");
        self.status.textContent = "The 3D view could not be loaded.";
      });
  };

  Viewer.prototype.init = function (THREE, OrbitControls, meta, buffer) {
    var self = this;
    var N = meta.points,
      M = meta.gt_points;
    var stage = this.root.querySelector(".dv-stage");
    var renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x0f1117, 1);
    stage.appendChild(renderer.domElement);
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(50, 1, 0.05, 2000);

    // Points are stored in [-1, 1] over the box; map back to metres, then centre and turn +up to +y.
    var lo = new THREE.Vector3().fromArray(meta.box_min),
      hi = new THREE.Vector3().fromArray(meta.box_max);
    var boxCenter = lo.clone().add(hi).multiplyScalar(0.5),
      half = hi.clone().sub(lo).multiplyScalar(0.5);
    var world = new THREE.Group();
    world.quaternion.setFromUnitVectors(new THREE.Vector3().fromArray(meta.up).normalize(), new THREE.Vector3(0, 1, 0));
    var center = new THREE.Vector3().fromArray(meta.center);
    world.position.copy(center.clone().applyQuaternion(world.quaternion).negate());
    scene.add(world);
    var boxed = function (object) {
      object.scale.copy(half);
      object.position.copy(boxCenter);
      world.add(object);
    };

    var errorStops = hexColors(THREE);
    var uniforms = {
      morph: { value: 1 },
      pointSize: { value: meta.voxel_m * 1.1 },
      pointScale: { value: 400 },
      maxPointSize: { value: 9 },
      errorMode: { value: 0 },
      stops: { value: errorStops },
      errorMax: { value: 10 },
      errorStep: { value: meta.error_step_cm },
    };
    var material = new THREE.ShaderMaterial({ uniforms: uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT });

    var geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Int16Array(buffer, 0, 3 * N), 3, true));
    geometry.setAttribute("position2", new THREE.BufferAttribute(new Int16Array(buffer, 6 * N, 3 * N), 3, true));
    geometry.setAttribute("color", new THREE.BufferAttribute(new Uint8Array(buffer, 12 * N, 3 * N), 3, true));
    geometry.setAttribute("error1", new THREE.BufferAttribute(new Uint8Array(buffer, 15 * N, N), 1, true));
    geometry.setAttribute("error2", new THREE.BufferAttribute(new Uint8Array(buffer, 16 * N, N), 1, true));
    var points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    boxed(points);

    // Ground truth: copied, since its int16 block may start at an odd byte.
    var gtPos = new Int16Array(buffer.slice(17 * N, 17 * N + 6 * M));
    var gtGeometry = new THREE.BufferGeometry();
    gtGeometry.setAttribute("position", new THREE.BufferAttribute(gtPos, 3, true));
    gtGeometry.setAttribute("position2", new THREE.BufferAttribute(gtPos, 3, true));
    gtGeometry.setAttribute("color", new THREE.BufferAttribute(new Uint8Array(buffer, 17 * N + 6 * M, 3 * M), 3, true));
    var gtZero = new Uint8Array(M);
    gtGeometry.setAttribute("error1", new THREE.BufferAttribute(gtZero, 1, true));
    gtGeometry.setAttribute("error2", new THREE.BufferAttribute(gtZero, 1, true));
    var gtUniforms = THREE.UniformsUtils.clone(uniforms);
    gtUniforms.stops.value = errorStops;
    var gtPoints = new THREE.Points(gtGeometry, new THREE.ShaderMaterial({ uniforms: gtUniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT }));
    gtPoints.frustumCulled = false;
    gtPoints.visible = false;
    boxed(gtPoints);

    // Cameras: the methods' frustums morph with the points; ground truth in white.
    var diag = hi.clone().sub(lo).length();
    var depth = diag * 0.012;
    var lineUniforms = { morph: uniforms.morph, lineColor: { value: new THREE.Color(0x2dd4bf) }, opacity: { value: 0.9 } };
    var camGeometry = new THREE.BufferGeometry();
    camGeometry.setAttribute("position", new THREE.BufferAttribute(frustums(meta.cameras.vggt, depth), 3));
    camGeometry.setAttribute("position2", new THREE.BufferAttribute(frustums(meta.cameras.deco, depth), 3));
    var cams = new THREE.LineSegments(
      camGeometry,
      new THREE.ShaderMaterial({ uniforms: lineUniforms, vertexShader: LINE_VERTEX, fragmentShader: LINE_FRAGMENT, transparent: true })
    );
    cams.frustumCulled = false;
    world.add(cams);
    var gtLines = frustums(meta.cameras.gt, depth);
    var gtCamGeometry = new THREE.BufferGeometry();
    gtCamGeometry.setAttribute("position", new THREE.BufferAttribute(gtLines, 3));
    gtCamGeometry.setAttribute("position2", new THREE.BufferAttribute(gtLines, 3));
    var gtCams = new THREE.LineSegments(
      gtCamGeometry,
      new THREE.ShaderMaterial({
        uniforms: { morph: uniforms.morph, lineColor: { value: new THREE.Color(0xffffff) }, opacity: { value: 0.55 } },
        vertexShader: LINE_VERTEX,
        fragmentShader: LINE_FRAGMENT,
        transparent: true,
      })
    );
    gtCams.frustumCulled = false;
    gtCams.visible = false;
    world.add(gtCams);

    // Start behind and above one of the ground-truth cameras, looking at the scene.
    var start =
      meta.cameras.gt.filter(function (c) {
        return c.name === meta.start_camera;
      })[0] || meta.cameras.gt[0];
    var toView = function (v) {
      return v.applyQuaternion(world.quaternion).add(world.position);
    };
    var m = start.c2w;
    var eye = toView(new THREE.Vector3(m[0][3], m[1][3], m[2][3]));
    var forward = new THREE.Vector3(m[0][2], m[1][2], m[2][2]).applyQuaternion(world.quaternion).normalize();
    var target = toView(center.clone());
    var along = Math.max(diag * 0.15, target.clone().sub(eye).dot(forward));
    target = eye.clone().add(forward.clone().multiplyScalar(along));
    eye.add(forward.clone().multiplyScalar(-diag * 0.22)).add(new THREE.Vector3(0, diag * 0.1, 0));
    camera.position.copy(eye);
    var controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.update();

    var resize = function () {
      var w = stage.clientWidth,
        h = stage.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      var scale = (h * renderer.getPixelRatio()) / (2 * Math.tan((camera.fov * Math.PI) / 360));
      uniforms.pointScale.value = scale;
      gtUniforms.pointScale.value = scale;
      uniforms.maxPointSize.value = gtUniforms.maxPointSize.value = 9 * renderer.getPixelRatio();
    };
    resize();
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(stage);
    else window.addEventListener("resize", resize);

    var visible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
      }).observe(stage);
    }
    var loop = function () {
      requestAnimationFrame(loop);
      if (!visible) return;
      controls.update();
      renderer.render(scene, camera);
    };
    loop();

    // Controls.
    var morph = this.root.querySelector(".dv-morph");
    var setMorph = function () {
      uniforms.morph.value = parseFloat(morph.value);
    };
    morph.addEventListener("input", setMorph);
    setMorph();
    this.root.querySelectorAll("[data-dv-color]").forEach(function (button) {
      button.addEventListener("click", function () {
        var mode = button.getAttribute("data-dv-color") === "error" ? 1 : 0;
        uniforms.errorMode.value = mode;
        self.root.classList.toggle("is-error", mode === 1);
        self.root.querySelectorAll("[data-dv-color]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === button ? "true" : "false");
        });
      });
    });
    var toggle = function (selector, objects) {
      var button = self.root.querySelector(selector);
      button.addEventListener("click", function () {
        var on = button.getAttribute("aria-pressed") !== "true";
        button.setAttribute("aria-pressed", on ? "true" : "false");
        objects.forEach(function (o) {
          o.visible = on;
        });
      });
    };
    toggle(".dv-gt", [gtPoints, gtCams]);
    toggle(".dv-cams", [cams]);
    this.root.querySelector(".dv-snap-vggt").addEventListener("click", function () {
      morph.value = 0;
      setMorph();
    });
    this.root.querySelector(".dv-snap-deco").addEventListener("click", function () {
      morph.value = 1;
      setMorph();
    });

    this.root.classList.remove("is-loading");
    this.root.classList.add("is-ready");
    this.status.textContent = "";
  };

  document.querySelectorAll(".dv[data-src]").forEach(function (root) {
    var viewer = new Viewer(root);
    var button = root.querySelector(".dv-load");
    if (button)
      button.addEventListener("click", function () {
        button.disabled = true;
        viewer.load();
      });
  });
})();
