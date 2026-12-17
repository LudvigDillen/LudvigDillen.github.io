---
layout: project
permalink: /DeCo/
title: DeCo
subtitle: Training-Free Basis Maps for Depth Correction
description: "DeCo extracts a compact depth-correction basis from off-the-shelf depth networks, without training, and uses it to make feed-forward depth multi-view consistent."
nav: false
accent:
  light: "#2563eb"
  light_2: "#0d9488"
  dark: "#7aa2ff"
  dark_2: "#2dd4bf"
badges: [Preprint, Depth correction]
authors:
  - { name: Ludvig Dillén, url: /, affil: "1,2" }
  - { name: Sebastian Cavada, affil: "1" }
  - { name: Mårten Wadenbäck, affil: "3" }
  - { name: Anders Heyden, affil: "1" }
  - { name: Michael Felsberg, affil: "3" }
  - { name: Magnus Oskarsson, url: "https://portal.research.lu.se/sv/persons/magnus-oskarsson/", affil: "1" }
  - { name: Viktor Larsson, url: "https://vlarsson.github.io/", affil: "1" }
affiliations: [Lund University, KTH Royal Institute of Technology, Linköping University]
links:
  - { name: arXiv, url: "https://arxiv.org/abs/2612.24222", icon: ai ai-arxiv }
  - { name: PDF, url: "https://arxiv.org/pdf/2612.24222", icon: fa-regular fa-file-pdf }
  - { name: Code, url: "https://github.com/LudvigDillen/DeCo", icon: fa-brands fa-github }
teaser:
  width: 1036
  height: 690
  examples_label: ETH3D scene
  examples:
    - name: "electro"
      before: /assets/img/projects/deco/teaser/electro_DSC_9302_vggt.webp
      after: /assets/img/projects/deco/teaser/electro_DSC_9302_deco.webp
      thumb: /assets/img/projects/deco/teaser/electro_DSC_9302_thumb.webp
      before_label: "VGGT-Ω · median error <b>8.1 cm</b>"
      after_label: "DeCo · median error <b>2.0 cm</b>"
    - name: "delivery area"
      before: /assets/img/projects/deco/teaser/delivery_area_DSC_0697_vggt.webp
      after: /assets/img/projects/deco/teaser/delivery_area_DSC_0697_deco.webp
      thumb: /assets/img/projects/deco/teaser/delivery_area_DSC_0697_thumb.webp
      before_label: "VGGT-Ω · median error <b>8.6 cm</b>"
      after_label: "DeCo · median error <b>2.6 cm</b>"
    - name: "relief"
      before: /assets/img/projects/deco/teaser/relief_DSC_0442_vggt.webp
      after: /assets/img/projects/deco/teaser/relief_DSC_0442_deco.webp
      thumb: /assets/img/projects/deco/teaser/relief_DSC_0442_thumb.webp
      before_label: "VGGT-Ω · median error <b>4.0 cm</b>"
      after_label: "DeCo · median error <b>2.2 cm</b>"
    - name: "terrace"
      before: /assets/img/projects/deco/teaser/terrace_DSC_0271_vggt.webp
      after: /assets/img/projects/deco/teaser/terrace_DSC_0271_deco.webp
      thumb: /assets/img/projects/deco/teaser/terrace_DSC_0271_thumb.webp
      before_label: "VGGT-Ω · median error <b>2.2 cm</b>"
      after_label: "DeCo · median error <b>2.1 cm</b>"
    - name: "terrains"
      before: /assets/img/projects/deco/teaser/terrains_DSC_0651_vggt.webp
      after: /assets/img/projects/deco/teaser/terrains_DSC_0651_deco.webp
      thumb: /assets/img/projects/deco/teaser/terrains_DSC_0651_thumb.webp
      before_label: "VGGT-Ω · median error <b>2.1 cm</b>"
      after_label: "DeCo · median error <b>1.9 cm</b>"
    - name: "playground"
      before: /assets/img/projects/deco/teaser/playground_DSC_0586_vggt.webp
      after: /assets/img/projects/deco/teaser/playground_DSC_0586_deco.webp
      thumb: /assets/img/projects/deco/teaser/playground_DSC_0586_thumb.webp
      before_label: "VGGT-Ω · median error <b>1.4 cm</b>"
      after_label: "DeCo · median error <b>1.1 cm</b>"
    - name: "office"
      before: /assets/img/projects/deco/teaser/office_DSC_0239_vggt.webp
      after: /assets/img/projects/deco/teaser/office_DSC_0239_deco.webp
      thumb: /assets/img/projects/deco/teaser/office_DSC_0239_thumb.webp
      before_label: "VGGT-Ω · median error <b>4.2 cm</b>"
      after_label: "DeCo · median error <b>4.6 cm</b>"
  colorbar: { min: "0", max: "≥ 10 cm", label: "distance to laser scan" }
  caption: >-
    Distance to the laser scan for every pixel, in the image's own view: VGGT-Ω's depth and cameras on the left, DeCo's after joint refinement on
    the right. Drag to compare, and pick a scene below. The images are the ones shown in the paper, including two near-ties and one image where
    DeCo is worse (office).
highlights:
  - { value: "≈ 4", label: "depth parameters per image (median, ETH3D)" }
  - { value: "40.2 → 58.0%", label: "scene F1 at 5 cm on electro, the first example above" }
  - { value: "3.0 s", label: "to refine the depth and cameras of 45 images" }
  - { value: "17 vs 1.6M", label: "depth unknowns per image vs. dense refinement in MP-SfM" }
tldr: Off-the-shelf depth networks already contain a compact depth basis. DeCo extracts it, without any training.
abstract: >-
  Feed-forward models can now predict dense depth directly from images, either from a single image (monodepth) or multiple views (feed-forward
  reconstruction). While robust, the predicted depth maps are not always multi-view consistent. The common approach of correcting them with an affine
  transform per image is often insufficient as depth errors depend nonlinearly on depth and vary across image regions. Alternatives either refine the
  depth densely, with millions of parameters per image, or train a dedicated network to predict a low-dimensional depth basis. We show that such a basis
  can instead be extracted from off-the-shelf depth networks without any training. Since these networks typically predict log depth as a linear
  combination of the features entering their last layer, dimensionality reduction on these features yields a compact, spatially varying depth
  parameterization, which we call DeCo. We evaluate DeCo on depth completion using several monodepth models and integrate it into EPO, MP-SfM, and
  BLASt3R, improving depth accuracy with only a few parameters per image.
bibtex: |
  @article{dillen2026deco,
    title   = {DeCo: Training-Free Basis Maps for Depth Correction},
    author  = {Dill{\'e}n, Ludvig and Cavada, Sebastian and Wadenb{\"a}ck, M{\aa}rten and Heyden, Anders and Felsberg, Michael and Oskarsson, Magnus and Larsson, Viktor},
    journal = {arXiv preprint arXiv:2612.24222},
    year    = {2026}
  }
---

<section class="proj-section" id="method" data-reveal>
  <p class="proj-eyebrow">Method</p>
  <h2 class="proj-h2">A depth basis hiding in the last layer.</h2>
  <p class="proj-lead">
    Many depth networks end in a linear layer that turns a feature map into log-depth. Correcting that layer for one image is the same as adding a
    weighted sum of the network's own feature maps to its prediction. DeCo whitens these features per image and keeps the strongest directions as a
    basis, so each depth map is corrected by a handful of coefficients that are optimized jointly with the cameras.
  </p>
  <div class="proj-spectrum">
    <div class="proj-spectrum-item">
      <span class="proj-spectrum-count">1–2</span>
      <span class="proj-spectrum-name">Scale or affine</span>
      <span class="proj-spectrum-note">Too rigid. Depth errors depend non-linearly on depth and differ between image regions.</span>
    </div>
    <div class="proj-spectrum-item is-ours">
      <span class="proj-spectrum-count">3–30</span>
      <span class="proj-spectrum-name">DeCo</span>
      <span class="proj-spectrum-note">Spatially varying corrections from the network's own features. Like a learned basis, but with no training.</span>
    </div>
    <div class="proj-spectrum-item">
      <span class="proj-spectrum-count">1.6M</span>
      <span class="proj-spectrum-name">Dense refinement</span>
      <span class="proj-spectrum-note">Per-pixel unknowns, held in place only by regularization.</span>
    </div>
  </div>
  <p class="proj-caption">Depth unknowns per image for three ways of correcting a predicted depth map.</p>

  <figure class="proj-figure proj-wide">
    <a href="/assets/img/projects/deco/method_overview.webp" target="_blank" rel="noopener" class="proj-paper">
      <img src="/assets/img/projects/deco/method_overview.webp" alt="DeCo method overview: features entering the last layer of a frozen depth network are whitened per image, the top principal directions form a basis, and Levenberg–Marquardt refines the basis coefficients and cameras jointly." width="2400" height="793" loading="lazy">
    </a>
    <figcaption>
      A frozen feed-forward model predicts depth (and cameras, if multi-view). The features entering its last 1×1 layer are whitened per image, and the
      top principal directions form the basis. Levenberg–Marquardt optimizes the basis coefficients, a per-image scale and the cameras jointly.
      Click to enlarge.
    </figcaption>
  </figure>

  <div class="proj-cards">
    <div class="proj-card">
      <span class="proj-card-step">1</span>
      <h3>Linear in the features</h3>
      <p>The last layer maps features to log-depth, \(\log \hat{d} = \mathbf{A}\mathbf{f} + \mathbf{c}\). Correcting \(\mathbf{A}\) per image adds a combination of feature maps to the log-depth, which scales the depth by a positive, spatially varying factor.</p>
    </div>
    <div class="proj-card">
      <span class="proj-card-step">2</span>
      <h3>Whitened, low-rank basis</h3>
      <p>A per-image PCA of the features gives uncorrelated basis maps, ranked by explained variance. DeCo keeps enough of them to explain 95% of it, typically 3 to 30 per image.</p>
    </div>
    <div class="proj-card">
      <span class="proj-card-step">3</span>
      <h3>Joint refinement</h3>
      <p>The log-depth correction \(\boldsymbol{\beta}^\top\mathbf{z} + \Delta c\) is linear in its coefficients, so its Jacobian is just the basis maps: exact and constant. The network runs once, and Levenberg–Marquardt then refines depth and cameras together.</p>
    </div>
  </div>

  <h3 class="proj-h3">Try it: correct a depth map with a few numbers</h3>
  <p>
    VGGT-Ω's depth for one image of the ETH3D <i>electro</i> scene. Each slider weights one basis map: \(\Delta c\) scales the whole depth map,
    and each \(\beta_k\) bends it in the shape of its map. The error is the distance of every pixel's 3D point to the laser scan, computed live
    in your browser. <b>DeCo</b> sets the coefficients that the multi-view refinement found without seeing the scan, <b>Replay</b> follows
    Levenberg–Marquardt's path to them, and <b>Fit to scan</b> shows the best this basis can do for the image.
  </p>
  <div class="dx" data-src="/assets/data/deco/explorer/electro_DSC_9260">
    <div class="dx-picks" role="group" aria-label="Image">
      <button type="button" class="dx-pick" aria-pressed="true" data-src="/assets/data/deco/explorer/electro_DSC_9260">
        <img src="/assets/data/deco/explorer/electro_DSC_9260.jpg" alt="" width="72" height="48" loading="lazy"> Entrance · 8 maps
      </button>
      <button type="button" class="dx-pick" aria-pressed="false" data-src="/assets/data/deco/explorer/electro_DSC_9280">
        <img src="/assets/data/deco/explorer/electro_DSC_9280.jpg" alt="" width="72" height="48" loading="lazy"> Cabinet · 4 maps
      </button>
    </div>
    <div class="dx-views">
      <figure class="dx-view">
        <canvas class="dx-photo" width="518" height="345"></canvas>
        <figcaption>Image</figcaption>
      </figure>
      <figure class="dx-view">
        <canvas class="dx-correction" width="518" height="345"></canvas>
        <figcaption>Depth change <span class="dx-scale is-diverging" aria-hidden="true"></span> <span class="dx-corr-max">±2%</span></figcaption>
      </figure>
      <figure class="dx-view">
        <canvas class="dx-error" width="518" height="345"></canvas>
        <figcaption>Distance to laser scan <span class="dx-scale is-error" aria-hidden="true"></span> 0–10 cm</figcaption>
      </figure>
    </div>
    <div class="dx-bar">
      <button type="button" class="dx-play" aria-pressed="false"><i class="fa-solid fa-play"></i> Replay</button>
      <button type="button" class="dx-reset">VGGT-Ω</button>
      <button type="button" class="dx-deco">DeCo</button>
      <button type="button" class="dx-oracle" title="Coefficients fitted to the laser scan, which DeCo never sees">Fit to scan</button>
      <span class="dx-readout">Median error <b class="dx-median">–</b> · within 5 cm <b class="dx-within">–</b><span class="dx-state"></span></span>
    </div>
    <div class="dx-basis">
      <template><label class="dx-coef"><canvas></canvas><span class="dx-coef-name"></span><output></output><input type="range" value="0"></label></template>
    </div>
    <p class="dx-status">Loading the interactive figure…</p>
  </div>
  <p class="proj-caption">
    Every setting uses DeCo's refined camera, aligned to the scan. For the entrance, DeCo's coefficients beat any single scale (median 2.8 cm
    against 3.1 cm). For the cabinet, most of the gain comes from \(\Delta c\). Basis maps are shown from −3σ (blue) to +3σ (red).
  </p>

  <h3 class="proj-h3">What the basis looks like</h3>
  <p>
    Randomly sampled basis maps for one image. They follow the surfaces and boundaries that the network already represents. Maps framed in teal are
    the ones kept at 95% explained variance.
  </p>
  <div class="proj-pills" role="tablist" aria-label="Dataset for basis maps">
    <button type="button" role="tab" id="basis-tab-eth3d" aria-selected="true" aria-controls="basis-eth3d">ETH3D</button>
    <button type="button" role="tab" id="basis-tab-scannetpp" aria-selected="false" aria-controls="basis-scannetpp">ScanNet++</button>
    <button type="button" role="tab" id="basis-tab-amd" aria-selected="false" aria-controls="basis-amd">AerialMegaDepth</button>
  </div>
  <div id="basis-eth3d" role="tabpanel" aria-labelledby="basis-tab-eth3d">
    <figure class="proj-figure"><a class="proj-paper" href="/assets/img/projects/deco/basis_eth3d_1.webp" target="_blank" rel="noopener"><img src="/assets/img/projects/deco/basis_eth3d_1.webp" alt="An ETH3D image and its DeCo basis maps" width="1800" height="885" loading="lazy"></a></figure>
  </div>
  <div id="basis-scannetpp" role="tabpanel" aria-labelledby="basis-tab-scannetpp" hidden>
    <figure class="proj-figure"><a class="proj-paper" href="/assets/img/projects/deco/basis_scannetpp_1.webp" target="_blank" rel="noopener"><img src="/assets/img/projects/deco/basis_scannetpp_1.webp" alt="A ScanNet++ image and its DeCo basis maps" width="1800" height="885" loading="lazy"></a></figure>
  </div>
  <div id="basis-amd" role="tabpanel" aria-labelledby="basis-tab-amd" hidden>
    <figure class="proj-figure"><a class="proj-paper" href="/assets/img/projects/deco/basis_aerialmegadepth_1.webp" target="_blank" rel="noopener"><img src="/assets/img/projects/deco/basis_aerialmegadepth_1.webp" alt="An AerialMegaDepth image and its DeCo basis maps" width="1800" height="776" loading="lazy"></a></figure>
  </div>
</section>

<section class="proj-section" id="3d" data-reveal>
  <p class="proj-eyebrow">In 3D</p>
  <h2 class="proj-h2">From feed-forward to consistent.</h2>
  <p class="proj-lead">
    All 45 images of the ETH3D <i>electro</i> scene lifted to 3D, with VGGT-Ω's depth and cameras and with DeCo's. Every point is one pixel, so
    the slider moves each point from one reconstruction to the other.
  </p>
  <div class="dv" data-src="/assets/data/deco/pointclouds/electro">
    <div class="dv-stage">
      <div class="dv-poster">
        <button type="button" class="dv-load"><i class="fa-solid fa-cube"></i> Load the 3D view <small>5 MB</small></button>
        <p class="dv-status"></p>
      </div>
      <span class="dv-hint">Drag to orbit · scroll to zoom · right-drag to pan</span>
      <span class="dv-legend">0 <span class="dx-scale is-error" aria-hidden="true"></span> ≥ 10 cm</span>
    </div>
    <div class="dv-controls">
      <div class="dv-morph-row">
        <button type="button" class="dv-snap-vggt">VGGT-Ω</button>
        <input class="dv-morph" type="range" min="0" max="1" step="0.01" value="1" aria-label="Morph from VGGT-Ω to DeCo">
        <button type="button" class="dv-snap-deco">DeCo</button>
      </div>
      <div class="dv-toggles">
        <button type="button" data-dv-color="rgb" aria-pressed="true">Colors</button>
        <button type="button" data-dv-color="error" aria-pressed="false">Distance to scan</button>
        <span class="dv-sep" aria-hidden="true"></span>
        <button type="button" class="dv-gt" aria-pressed="false">Ground truth</button>
        <button type="button" class="dv-cams" aria-pressed="true">Cameras</button>
      </div>
    </div>
  </div>
  <p class="proj-caption">
    Points are thinned to one per 7 cm voxel. Ground truth: the laser-scan depth maps of ETH3D, lifted with the ground-truth cameras. Both
    reconstructions are aligned to it with a similarity transform fitted on their cameras.
  </p>
</section>

<section class="proj-section" id="results" data-reveal>
  <p class="proj-eyebrow">Results</p>
  <h2 class="proj-h2">More accurate depth from a handful of parameters.</h2>
  <p class="proj-lead">
    DeCo replaces the depth parameterization inside existing pipelines. We test it in edge-based multi-view refinement (EPO), incremental SfM
    (MP-SfM), bundle adjustment (BLASt3R) and sparse depth completion.
  </p>

  <div class="proj-tabs" role="tablist" aria-label="Experiment">
    <button type="button" role="tab" id="res-tab-epo" aria-selected="true" aria-controls="res-epo">Multi-view refinement</button>
    <button type="button" role="tab" id="res-tab-sfm" aria-selected="false" aria-controls="res-sfm">Incremental SfM</button>
    <button type="button" role="tab" id="res-tab-ba" aria-selected="false" aria-controls="res-ba">Bundle adjustment</button>
    <button type="button" role="tab" id="res-tab-completion" aria-selected="false" aria-controls="res-completion">Depth completion</button>
  </div>

  <div id="res-epo" role="tabpanel" aria-labelledby="res-tab-epo" class="proj-panel">
    <p>
      Refining VGGT-Ω predictions with EPO's edge-based optimization, with DeCo as the depth model. Pose: AUC at 5°. Depth: F1 at increasing distance
      thresholds. Time in seconds on one A100, without the VGGT-Ω forward pass that all methods share. Below each table are selected example error maps;
      randomly sampled ones are in the paper's supplementary material.
    </p>
    <div class="proj-pills" role="tablist" aria-label="Dataset for multi-view refinement">
      <button type="button" role="tab" id="epo-tab-eth3d" aria-selected="true" aria-controls="epo-eth3d">ETH3D</button>
      <button type="button" role="tab" id="epo-tab-scannetpp" aria-selected="false" aria-controls="epo-scannetpp">ScanNet++</button>
      <button type="button" role="tab" id="epo-tab-amd" aria-selected="false" aria-controls="epo-amd">AerialMegaDepth</button>
    </div>

    <div id="epo-eth3d" role="tabpanel" aria-labelledby="epo-tab-eth3d">
      <div class="proj-table-wrap">
        <table class="proj-table">
          <thead>
            <tr><th rowspan="2">Method</th><th>Pose (%) ↑</th><th colspan="4">Depth F1 (%) ↑</th><th rowspan="2">Time (s) ↓</th></tr>
            <tr><th>5°</th><th>2 cm</th><th>5 cm</th><th>10 cm</th><th>20 cm</th></tr>
          </thead>
          <tbody>
            <tr><td>VGGT-Ω</td><td>66.3</td><td class="is-second">24.0</td><td>53.4</td><td>72.8</td><td>84.6</td><td>–</td></tr>
            <tr><td>VGGT-Ω + BA</td><td class="is-best">84.6</td><td>23.5</td><td class="is-second">55.2</td><td class="is-second">75.7</td><td class="is-second">85.8</td><td>90.8</td></tr>
            <tr><td>EPO</td><td>78.2</td><td>21.4</td><td>54.4</td><td>74.9</td><td>85.2</td><td class="is-best">1.9</td></tr>
            <tr><td>EPO + Any2Full</td><td>78.2</td><td>19.3</td><td>48.5</td><td>68.6</td><td>80.7</td><td>6.6</td></tr>
            <tr class="is-ours"><td>DeCo</td><td class="is-second">79.3</td><td class="is-best">26.1</td><td class="is-best">58.8</td><td class="is-best">76.4</td><td class="is-best">86.4</td><td class="is-second">2.5</td></tr>
          </tbody>
        </table>
      </div>
      <figure class="proj-figure proj-wide"><a class="proj-paper" href="/assets/img/projects/deco/errors_eth3d_1.webp" target="_blank" rel="noopener"><img src="/assets/img/projects/deco/errors_eth3d_1.webp" alt="Depth error maps on an ETH3D facade for VGGT-Ω, EPO + Any2Full and DeCo" width="2047" height="428" loading="lazy"></a></figure>
      <figure class="proj-figure proj-wide"><a class="proj-paper" href="/assets/img/projects/deco/errors_eth3d_2.webp" target="_blank" rel="noopener"><img src="/assets/img/projects/deco/errors_eth3d_2.webp" alt="Depth error maps on an ETH3D office for VGGT-Ω, EPO + Any2Full and DeCo" width="2047" height="428" loading="lazy"></a></figure>
    </div>

    <div id="epo-scannetpp" role="tabpanel" aria-labelledby="epo-tab-scannetpp" hidden>
      <div class="proj-table-wrap">
        <table class="proj-table">
          <thead>
            <tr><th rowspan="2">Method</th><th>Pose (%) ↑</th><th colspan="4">Depth F1 (%) ↑</th><th rowspan="2">Time (s) ↓</th></tr>
            <tr><th>5°</th><th>2 cm</th><th>5 cm</th><th>10 cm</th><th>20 cm</th></tr>
          </thead>
          <tbody>
            <tr><td>VGGT-Ω</td><td>47.8</td><td>48.8</td><td>68.5</td><td>77.0</td><td>86.7</td><td>–</td></tr>
            <tr><td>VGGT-Ω + BA</td><td class="is-second">67.2</td><td>53.5</td><td>83.5</td><td>93.7</td><td>97.9</td><td>93.5</td></tr>
            <tr><td>EPO</td><td class="is-best">87.6</td><td class="is-second">60.4</td><td class="is-second">89.6</td><td class="is-best">97.3</td><td class="is-best">99.4</td><td class="is-best">5.0</td></tr>
            <tr><td>EPO + Any2Full</td><td class="is-best">87.6</td><td>50.9</td><td>78.2</td><td>90.4</td><td>96.3</td><td>24.6</td></tr>
            <tr class="is-ours"><td>DeCo</td><td class="is-best">87.6</td><td class="is-best">67.5</td><td class="is-best">90.2</td><td class="is-second">96.9</td><td class="is-second">99.2</td><td class="is-second">5.1</td></tr>
          </tbody>
        </table>
      </div>
      <figure class="proj-figure proj-wide"><a class="proj-paper" href="/assets/img/projects/deco/errors_scannetpp_4.webp" target="_blank" rel="noopener"><img src="/assets/img/projects/deco/errors_scannetpp_4.webp" alt="Depth error maps on a ScanNet++ office for VGGT-Ω, EPO + Any2Full and DeCo" width="2047" height="428" loading="lazy"></a></figure>
      <figure class="proj-figure proj-wide"><a class="proj-paper" href="/assets/img/projects/deco/errors_scannetpp_3.webp" target="_blank" rel="noopener"><img src="/assets/img/projects/deco/errors_scannetpp_3.webp" alt="Depth error maps on a ScanNet++ bathroom for VGGT-Ω, EPO + Any2Full and DeCo" width="2047" height="428" loading="lazy"></a></figure>
    </div>

    <div id="epo-amd" role="tabpanel" aria-labelledby="epo-tab-amd" hidden>
      <div class="proj-table-wrap">
        <table class="proj-table">
          <thead>
            <tr><th rowspan="2">Method</th><th>Pose (%) ↑</th><th colspan="4">Depth F1 (%) ↑</th><th rowspan="2">Time (s) ↓</th></tr>
            <tr><th>5°</th><th>0.5 m</th><th>1 m</th><th>2 m</th><th>5 m</th></tr>
          </thead>
          <tbody>
            <tr><td>VGGT-Ω</td><td>70.9</td><td>23.9</td><td>47.2</td><td>71.8</td><td class="is-second">90.2</td><td>–</td></tr>
            <tr><td>VGGT-Ω + BA</td><td>77.8</td><td>23.6</td><td>42.0</td><td>59.8</td><td>79.0</td><td>169.4</td></tr>
            <tr><td>EPO</td><td class="is-second">86.5</td><td>30.2</td><td>52.5</td><td>72.3</td><td>89.3</td><td class="is-second">5.9</td></tr>
            <tr><td>EPO + Any2Full</td><td class="is-second">86.5</td><td class="is-second">33.5</td><td class="is-second">55.4</td><td class="is-second">74.2</td><td>89.2</td><td>30.3</td></tr>
            <tr class="is-ours"><td>DeCo</td><td class="is-best">87.8</td><td class="is-best">38.6</td><td class="is-best">62.1</td><td class="is-best">79.6</td><td class="is-best">91.6</td><td class="is-best">5.0</td></tr>
          </tbody>
        </table>
      </div>
      <figure class="proj-figure proj-wide"><a class="proj-paper" href="/assets/img/projects/deco/errors_aerialmegadepth_3.webp" target="_blank" rel="noopener"><img src="/assets/img/projects/deco/errors_aerialmegadepth_3.webp" alt="Depth error maps on an AerialMegaDepth view of the Brandenburg Gate for VGGT-Ω, EPO + Any2Full and DeCo" width="2047" height="380" loading="lazy"></a></figure>
      <figure class="proj-figure proj-wide"><a class="proj-paper" href="/assets/img/projects/deco/errors_aerialmegadepth_2.webp" target="_blank" rel="noopener"><img src="/assets/img/projects/deco/errors_aerialmegadepth_2.webp" alt="Depth error maps on an AerialMegaDepth view of St. Peter's Square for VGGT-Ω, EPO + Any2Full and DeCo" width="2047" height="380" loading="lazy"></a></figure>
    </div>

  </div>

  <div id="res-sfm" role="tabpanel" aria-labelledby="res-tab-sfm" class="proj-panel" hidden>
    <p>
      MP-SfM with SuperPoint + LightGlue and MoGe-2 depth, where the rows differ only in how depth is refined. DeCo uses 16 basis maps plus a scale,
      where MP-SfM's dense refinement has 1.6 million unknowns per image. Pose AUC at 1° and 5°, averaged over three runs, on subsets with little and
      much visual overlap.
    </p>
    <div class="proj-table-wrap">
      <table class="proj-table">
        <thead>
          <tr><th rowspan="2">Depth refinement</th><th rowspan="2">Unknowns per image</th><th colspan="2">ETH3D, &lt;30% overlap</th><th colspan="2">ETH3D, all</th><th colspan="2">SMERF, low overlap</th><th colspan="2">SMERF, high overlap</th></tr>
          <tr><th>1°</th><th>5°</th><th>1°</th><th>5°</th><th>1°</th><th>5°</th><th>1°</th><th>5°</th></tr>
        </thead>
        <tbody>
          <tr><td>Scale</td><td>1</td><td>53.2</td><td>77.4</td><td>70.6</td><td>87.2</td><td>5.5</td><td>25.1</td><td>33.6</td><td>63.0</td></tr>
          <tr><td>Dense (MP-SfM)</td><td>1.6M</td><td class="is-second">56.9</td><td class="is-second">79.5</td><td class="is-second">73.9</td><td class="is-best">88.3</td><td class="is-second">5.6</td><td class="is-second">25.2</td><td class="is-second">43.2</td><td class="is-second">68.1</td></tr>
          <tr class="is-ours"><td>DeCo</td><td>17</td><td class="is-best">59.9</td><td class="is-best">79.9</td><td class="is-best">74.5</td><td class="is-second">88.0</td><td class="is-best">6.8</td><td class="is-best">26.4</td><td class="is-best">53.5</td><td class="is-best">74.8</td></tr>
        </tbody>
      </table>
    </div>
    <p class="proj-caption">Pose AUC in %, higher is better.</p>
  </div>

  <div id="res-ba" role="tabpanel" aria-labelledby="res-tab-ba" class="proj-panel" hidden>
    <p>
      Bundle adjustment on BLASt3R tracks, optimizing an affine log-depth per image (0) or 15 extra basis coefficients (15). BLASt3R's basis comes from a
      network head trained for the purpose. DeCo reads its basis off VGGT-Ω's last layer, with no training. The two depth networks differ, so compare
      within each pair.
    </p>
    <div class="proj-table-wrap">
      <table class="proj-table">
        <thead>
          <tr><th rowspan="2">Depth and basis</th><th colspan="4">ETH3D</th><th colspan="4">ScanNet++</th></tr>
          <tr><th>Pose 1°</th><th>F1 5 cm</th><th>F1 20 cm</th><th>Time (s)</th><th>Pose 1°</th><th>F1 5 cm</th><th>F1 20 cm</th><th>Time (s)</th></tr>
        </thead>
        <tbody>
          <tr><td>BLASt3R, affine (0)</td><td>84.2</td><td>66.1</td><td>89.8</td><td>60.6</td><td>91.6</td><td>92.7</td><td>99.3</td><td>334.3</td></tr>
          <tr><td>BLASt3R, learned basis (15)</td><td>83.9</td><td>72.3</td><td>92.0</td><td>69.0</td><td>91.0</td><td>95.1</td><td>99.5</td><td>376.1</td></tr>
          <tr class="is-group"><td>VGGT-Ω, affine (0)</td><td>84.2</td><td>64.1</td><td>88.8</td><td>42.2</td><td>91.6</td><td>86.0</td><td>98.8</td><td>265.3</td></tr>
          <tr class="is-ours"><td>VGGT-Ω, DeCo basis (15)</td><td>84.3</td><td>65.9</td><td>89.1</td><td>48.9</td><td>91.6</td><td>88.8</td><td>99.0</td><td>315.5</td></tr>
        </tbody>
      </table>
    </div>
    <p class="proj-caption">Pose AUC and depth F1 in %, higher is better. Time is the mean per scene on one A100.</p>
  </div>

  <div id="res-completion" role="tabpanel" aria-labelledby="res-tab-completion" class="proj-panel" hidden>
    <p>
      Fitting monodepth predictions to <i>K</i> ground-truth depths per image on ETH3D, with DeCo (17 unknowns) or an affine fit (2). DeCo is better for
      every network and every number of samples. AbsRel in %, on held-out pixels, or on all pixels when fitting to all of them.
    </p>
    <div class="proj-table-wrap">
      <table class="proj-table">
        <thead>
          <tr><th rowspan="2">Depth network</th><th colspan="2"><i>K</i> = 100</th><th colspan="2"><i>K</i> = 500</th><th colspan="2">All points</th></tr>
          <tr><th>Affine</th><th>DeCo</th><th>Affine</th><th>DeCo</th><th>Affine</th><th>DeCo</th></tr>
        </thead>
        <tbody>
          <tr><td>VGGT-Ω</td><td>1.66</td><td class="is-best">1.38</td><td>1.64</td><td class="is-best">1.28</td><td>1.64</td><td class="is-best">1.23</td></tr>
          <tr><td>DA3-Mono</td><td>4.28</td><td class="is-best">4.03</td><td>4.25</td><td class="is-best">3.48</td><td>4.24</td><td class="is-best">3.35</td></tr>
          <tr><td>UniDepth v2</td><td>3.02</td><td class="is-best">2.57</td><td>3.00</td><td class="is-best">2.31</td><td>2.99</td><td class="is-best">2.13</td></tr>
          <tr><td>MoGe-2</td><td>2.84</td><td class="is-best">2.07</td><td>2.81</td><td class="is-best">1.90</td><td>2.81</td><td class="is-best">1.83</td></tr>
        </tbody>
      </table>
    </div>
    <p class="proj-caption">AbsRel in %, lower is better. UniDepth v2 and MoGe-2 are given the ground-truth focal length.</p>
    <figure class="proj-figure proj-wide">
      <a class="proj-paper" href="/assets/img/projects/deco/completion_kicker.webp" target="_blank" rel="noopener"><img src="/assets/img/projects/deco/completion_kicker.webp" alt="MoGe-2 depth on an ETH3D office fitted to 100 ground-truth samples: relative error with an affine fit and with DeCo" width="1532" height="417" loading="lazy"></a>
      <figcaption>MoGe-2 on an ETH3D office, fitted to 100 ground-truth samples (white dots). AbsRel drops from 3.41% with an affine fit to 1.86% with DeCo.</figcaption>
    </figure>
  </div>
</section>

<script defer src="{{ '/assets/js/deco-explorer.js' | relative_url | bust_file_cache }}"></script>
<script defer src="{{ '/assets/js/deco-viewer.js' | relative_url | bust_file_cache }}"></script>
