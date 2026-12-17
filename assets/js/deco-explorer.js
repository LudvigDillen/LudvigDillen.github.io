/*
 * DeCo basis explorer (_pages/deco.md, .dx).
 *
 * The corrected depth of one ETH3D image is d = s * d0 * exp(c), where
 * c = sum_k beta_k z_k + dc is a weighted sum of whitened basis maps z_k on the
 * feature grid, upsampled bilinearly to the depth grid (as DeCo does). For every
 * pixel the data holds L = log(s d0 / z_gt) and w = z_gt |r . n|, so the
 * point-to-plane distance to the laser scan is w |exp(L + c) - 1|.
 * Files: <src>.json (sizes, value ranges, LM history), <src>.bin (uint16 L,
 * uint16 w, float32 basis maps), <src>.jpg (the image).
 */
(function () {
  "use strict";

  // ColorBrewer RdYlBu (reversed) and RdBu (reversed), as in matplotlib.
  var RDYLBU = ["#313695", "#4575b4", "#74add1", "#abd9e9", "#e0f3f8", "#ffffbf", "#fee090", "#fdae61", "#f46d43", "#d73027", "#a50026"];
  var RDBU = ["#053061", "#2166ac", "#4393c3", "#92c5de", "#d1e5f0", "#f7f7f7", "#fddbc7", "#f4a582", "#d6604d", "#b2182b", "#67001f"];
  var ERROR_MAX_CM = 10;

  function lut(stops) {
    var rgb = stops.map(function (h) {
      return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    });
    var table = new Uint8ClampedArray(256 * 3);
    for (var i = 0; i < 256; i++) {
      var t = (i / 255) * (rgb.length - 1);
      var j = Math.min(Math.floor(t), rgb.length - 2);
      var f = t - j;
      for (var c = 0; c < 3; c++) table[3 * i + c] = Math.round(rgb[j][c] * (1 - f) + rgb[j + 1][c] * f);
    }
    return table;
  }
  var ERROR_LUT = lut(RDYLBU);
  var DIVERGING_LUT = lut(RDBU);

  // Bilinear sampling positions, PyTorch's align_corners=False convention.
  function axis(outSize, inSize) {
    var i0 = new Int32Array(outSize);
    var i1 = new Int32Array(outSize);
    var w = new Float32Array(outSize);
    var scale = inSize / outSize;
    for (var x = 0; x < outSize; x++) {
      var src = Math.max(0, (x + 0.5) * scale - 0.5);
      var a = Math.min(Math.floor(src), inSize - 1);
      i0[x] = a;
      i1[x] = Math.min(a + 1, inSize - 1);
      w[x] = src - a;
    }
    return { i0: i0, i1: i1, w: w };
  }

  function fmt(value, digits) {
    var s = value.toFixed(digits);
    return value >= 0 ? "+" + s : s.replace("-", "−");
  }

  function Explorer(root) {
    var self = this;
    this.root = root;
    this.status = root.querySelector(".dx-status");
    root.querySelector(".dx-reset").addEventListener("click", function () {
      if (!self.meta) return;
      self.stop();
      self.set(
        self.final.map(function () {
          return 0;
        }),
        "VGGT-Ω depth"
      );
    });
    root.querySelector(".dx-deco").addEventListener("click", function () {
      if (!self.meta) return;
      self.stop();
      self.set(self.final.slice(), "DeCo");
    });
    var oracle = root.querySelector(".dx-oracle");
    if (oracle) {
      oracle.addEventListener("click", function () {
        if (!self.meta || !self.meta.oracle) return;
        self.stop();
        self.set(self.meta.oracle.slice(), "Fitted to the laser scan");
      });
    }
    root.querySelector(".dx-play").addEventListener("click", function () {
      if (!self.meta) return;
      if (self.timer) self.stop();
      else self.play();
    });
    // Optional image picker: buttons with data-src.
    var picks = Array.prototype.slice.call(root.querySelectorAll(".dx-pick"));
    picks.forEach(function (pick) {
      pick.addEventListener("click", function () {
        picks.forEach(function (p) {
          p.setAttribute("aria-pressed", p === pick ? "true" : "false");
        });
        self.load(pick.getAttribute("data-src"));
      });
    });
    this.load(root.getAttribute("data-src"));
  }

  Explorer.prototype.load = function (src) {
    var self = this;
    this.stop();
    this.src = src;
    this.root.classList.remove("is-ready");
    if (this.status) this.status.textContent = "Loading the interactive figure…";
    Promise.all([
      fetch(src + ".json").then(function (r) {
        return r.json();
      }),
      fetch(src + ".bin").then(function (r) {
        return r.arrayBuffer();
      }),
    ])
      .then(function (data) {
        if (self.src === src) self.init(data[0], data[1]);
      })
      .catch(function () {
        if (self.status) self.status.textContent = "The interactive figure could not be loaded.";
      });
  };

  Explorer.prototype.init = function (meta, buffer) {
    var self = this;
    var W = meta.width,
      H = meta.height,
      N = W * H;
    var fw = meta.feature_width,
      fh = meta.feature_height,
      rank = meta.rank;
    this.meta = meta;
    this.W = W;
    this.H = H;
    this.fw = fw;
    this.fh = fh;
    this.rank = rank;

    var Lq = new Uint16Array(buffer, 0, N);
    var Wq = new Uint16Array(buffer, 2 * N, N);
    this.basis = new Float32Array(buffer, 4 * N, rank * fw * fh);
    this.L = new Float32Array(N);
    this.Wt = new Float32Array(N);
    this.valid = new Uint8Array(N);
    var lr = meta.L_range,
      wr = meta.W_range,
      count = 0;
    for (var i = 0; i < N; i++) {
      if (Lq[i] === 65535 || Wq[i] === 65535) continue;
      this.L[i] = lr[0] + (Lq[i] / 65534) * (lr[1] - lr[0]);
      this.Wt[i] = wr[0] + (Wq[i] / 65534) * (wr[1] - wr[0]);
      this.valid[i] = 1;
      count++;
    }
    this.count = count;
    this.ax = axis(W, fw);
    this.ay = axis(H, fh);
    this.grid = new Float32Array(fw * fh);
    this.corr = new Float32Array(N);

    // The photo, drawn once, desaturated and dimmed where there is no ground truth.
    var photo = new Image();
    var src = this.src;
    photo.onload = function () {
      if (self.src !== src) return;
      var c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      var ctx = c.getContext("2d");
      ctx.drawImage(photo, 0, 0, W, H);
      self.photo = ctx.getImageData(0, 0, W, H).data;
      self.root.querySelector(".dx-photo").getContext("2d").drawImage(photo, 0, 0, W, H);
      self.render();
    };
    photo.src = this.src + ".jpg";

    ["dx-photo", "dx-correction", "dx-error"].forEach(function (name) {
      var canvas = self.root.querySelector("." + name);
      canvas.width = W;
      canvas.height = H;
    });
    this.errorCtx = this.root.querySelector(".dx-error").getContext("2d");
    this.corrCtx = this.root.querySelector(".dx-correction").getContext("2d");
    this.errorImage = this.errorCtx.createImageData(W, H);
    this.corrImage = this.corrCtx.createImageData(W, H);

    // States: the feed-forward depth (all zero) and DeCo's final coefficients.
    var history = meta.history;
    this.final = history[history.length - 1].theta.slice();
    this.steps = history.filter(function (h) {
      return h.free;
    });
    var largest = this.final.reduce(function (m, v) {
      return Math.max(m, Math.abs(v));
    }, 0);
    this.range = Math.max(0.02, Math.ceil(largest * 3 * 200) / 200);
    this.corrRange = 0; // set from DeCo's correction on first render
    this.photo = null;
    this.theta = this.final.slice();

    this.buildSliders();
    var oracleButton = this.root.querySelector(".dx-oracle");
    if (oracleButton) oracleButton.hidden = !meta.oracle;
    this.root.classList.add("is-ready");
    if (this.status) this.status.textContent = "";
    this.set(this.final.slice(), "DeCo");
  };

  Explorer.prototype.buildSliders = function () {
    var self = this;
    var list = this.root.querySelector(".dx-basis");
    var template = list.querySelector("template");
    list.querySelectorAll(".dx-coef").forEach(function (old) {
      old.remove();
    });
    this.inputs = [];
    this.outputs = [];
    for (var k = 0; k <= this.rank; k++) {
      var item = template.content.firstElementChild.cloneNode(true);
      var isScale = k === this.rank;
      var thumb = item.querySelector("canvas");
      var name = item.querySelector(".dx-coef-name");
      if (isScale) {
        item.classList.add("is-scale");
        name.innerHTML = "Δc";
        this.drawBasis(thumb, -1);
      } else {
        name.innerHTML = "β<sub>" + (k + 1) + "</sub>";
        this.drawBasis(thumb, k);
      }
      var input = item.querySelector("input");
      input.min = -this.range;
      input.max = this.range;
      input.step = this.range / 200;
      input.setAttribute("aria-label", isScale ? "Log-scale offset" : "Coefficient of basis map " + (k + 1));
      (function (index) {
        input.addEventListener("input", function () {
          self.stop();
          self.theta[index] = parseFloat(this.value);
          self.update("Custom");
        });
      })(k);
      this.inputs.push(input);
      this.outputs.push(item.querySelector("output"));
      list.appendChild(item);
    }
  };

  Explorer.prototype.drawBasis = function (canvas, k) {
    var fw = this.fw,
      fh = this.fh;
    canvas.width = fw;
    canvas.height = fh;
    var ctx = canvas.getContext("2d");
    var img = ctx.createImageData(fw, fh);
    var off = k * fw * fh;
    for (var i = 0; i < fw * fh; i++) {
      // k = -1: the constant map of the log-scale offset, drawn at +1.
      var value = k < 0 ? 1 : this.basis[off + i];
      var t = Math.max(0, Math.min(255, Math.round(((value / 3 + 1) / 2) * 255)));
      img.data[4 * i] = DIVERGING_LUT[3 * t];
      img.data[4 * i + 1] = DIVERGING_LUT[3 * t + 1];
      img.data[4 * i + 2] = DIVERGING_LUT[3 * t + 2];
      img.data[4 * i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  };

  Explorer.prototype.set = function (theta, label, iteration) {
    this.theta = theta;
    for (var k = 0; k < theta.length; k++) this.inputs[k].value = theta[k];
    this.update(label, iteration);
  };

  Explorer.prototype.update = function (label, iteration) {
    for (var k = 0; k < this.theta.length; k++) this.outputs[k].textContent = fmt(this.theta[k], 3);
    this.state = label;
    this.iteration = iteration;
    this.render();
  };

  Explorer.prototype.render = function () {
    var W = this.W,
      H = this.H,
      fw = this.fw,
      fh = this.fh,
      rank = this.rank;
    var grid = this.grid,
      basis = this.basis,
      theta = this.theta;
    // Correction on the feature grid, then bilinear upsampling.
    for (var i = 0; i < fw * fh; i++) grid[i] = theta[rank];
    for (var k = 0; k < rank; k++) {
      var b = theta[k];
      if (!b) continue;
      var off = k * fw * fh;
      for (var j = 0; j < fw * fh; j++) grid[j] += b * basis[off + j];
    }
    var ax = this.ax,
      ay = this.ay,
      corr = this.corr;
    for (var y = 0; y < H; y++) {
      var r0 = ay.i0[y] * fw,
        r1 = ay.i1[y] * fw,
        wy = ay.w[y];
      for (var x = 0; x < W; x++) {
        var a = ax.i0[x],
          c = ax.i1[x],
          wx = ax.w[x];
        var top = grid[r0 + a] * (1 - wx) + grid[r0 + c] * wx;
        var bottom = grid[r1 + a] * (1 - wx) + grid[r1 + c] * wx;
        corr[y * W + x] = top * (1 - wy) + bottom * wy;
      }
    }
    if (!this.corrRange) {
      // Colour range: DeCo's depth change at the 98th percentile of the valid pixels.
      var mags = [];
      for (var p = 0; p < W * H; p += 7) if (this.valid[p]) mags.push(Math.abs(Math.exp(corr[p]) - 1));
      mags.sort(function (a, b) {
        return a - b;
      });
      var m = mags.length ? mags[Math.floor(mags.length * 0.98)] : 0.01;
      this.corrRange = Math.max(0.01, Math.ceil(m * 100) / 100);
      var label = this.root.querySelector(".dx-corr-max");
      if (label) label.textContent = "±" + Math.round(this.corrRange * 100) + "%";
    }

    // Error and correction images, plus the median error from a histogram.
    var photo = this.photo,
      L = this.L,
      Wt = this.Wt,
      valid = this.valid;
    var e = this.errorImage.data,
      q = this.corrImage.data;
    var bins = new Uint32Array(1001),
      within = 0;
    for (var n = 0; n < W * H; n++) {
      var o = 4 * n;
      var g = photo ? (photo[o] + photo[o + 1] + photo[o + 2]) / 3 : 200;
      if (!valid[n]) {
        var bg = g * 0.55 + 102;
        e[o] = e[o + 1] = e[o + 2] = bg;
        e[o + 3] = 255;
        q[o] = q[o + 1] = q[o + 2] = bg;
        q[o + 3] = 255;
        continue;
      }
      var cm = Wt[n] * Math.abs(Math.exp(L[n] + corr[n]) - 1) * 100;
      bins[Math.min(1000, Math.floor(cm * 20))]++;
      if (cm < 5) within++;
      var t = Math.min(255, Math.round((cm / ERROR_MAX_CM) * 255));
      e[o] = ERROR_LUT[3 * t];
      e[o + 1] = ERROR_LUT[3 * t + 1];
      e[o + 2] = ERROR_LUT[3 * t + 2];
      e[o + 3] = 255;
      var u = Math.max(0, Math.min(255, Math.round(((Math.exp(corr[n]) - 1) / this.corrRange + 1) * 127.5)));
      q[o] = DIVERGING_LUT[3 * u];
      q[o + 1] = DIVERGING_LUT[3 * u + 1];
      q[o + 2] = DIVERGING_LUT[3 * u + 2];
      q[o + 3] = 255;
    }
    this.errorCtx.putImageData(this.errorImage, 0, 0);
    this.corrCtx.putImageData(this.corrImage, 0, 0);

    var half = this.count / 2,
      seen = 0,
      median = 0;
    for (var bIndex = 0; bIndex < bins.length; bIndex++) {
      seen += bins[bIndex];
      if (seen >= half) {
        median = (bIndex + 0.5) / 20;
        break;
      }
    }
    this.root.querySelector(".dx-median").textContent = median.toFixed(1) + " cm";
    this.root.querySelector(".dx-within").textContent = Math.round((100 * within) / this.count) + "%";
    var state = this.state || "";
    if (this.iteration !== undefined) state = "LM iteration " + this.iteration + " of " + this.meta.history.length;
    this.root.querySelector(".dx-state").textContent = state;
  };

  Explorer.prototype.play = function () {
    var self = this,
      steps = this.steps,
      start = performance.now(),
      perStep = 260;
    var zero = this.final.map(function () {
      return 0;
    });
    var path = [zero].concat(
      steps.map(function (s) {
        return s.theta;
      })
    );
    var iters = [steps[0].it].concat(
      steps.map(function (s) {
        return s.it + 1;
      })
    );
    this.root.classList.add("is-playing");
    this.root.querySelector(".dx-play").setAttribute("aria-pressed", "true");
    var frame = function (now) {
      // requestAnimationFrame can stamp the first frame slightly before start.
      var f = Math.max(0, (now - start) / perStep);
      var i = Math.min(Math.floor(f), path.length - 1);
      var j = Math.min(i + 1, path.length - 1);
      var w = Math.min(1, f - i);
      w = w * w * (3 - 2 * w);
      self.set(
        path[i].map(function (v, k) {
          return v * (1 - w) + path[j][k] * w;
        }),
        "",
        iters[i]
      );
      if (i < path.length - 1) self.timer = requestAnimationFrame(frame);
      else {
        self.stop();
        self.set(self.final.slice(), "DeCo");
      }
    };
    this.timer = requestAnimationFrame(frame);
  };

  Explorer.prototype.stop = function () {
    if (this.timer) cancelAnimationFrame(this.timer);
    this.timer = null;
    this.root.classList.remove("is-playing");
    this.root.querySelector(".dx-play").setAttribute("aria-pressed", "false");
  };

  var roots = document.querySelectorAll(".dx[data-src]");
  if (!roots.length) return;
  var start = function (root) {
    if (!root.explorer) root.explorer = new Explorer(root);
  };
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            start(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "400px" }
    );
    roots.forEach(function (root) {
      observer.observe(root);
    });
  } else {
    roots.forEach(start);
  }
})();
