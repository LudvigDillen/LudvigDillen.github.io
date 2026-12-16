---
layout: project
permalink: /DeCo/
title: DeCo
subtitle: Training-Free Basis Maps for Depth Correction
description: "DeCo: Training-Free Basis Maps for Depth Correction. Project page."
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
  placeholder: "Teaser: depth error before and after DeCo (Fig. 1)"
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
  <div class="proj-placeholder"><i class="fa-regular fa-image"></i> Method figure: features → PCA → basis maps → corrected depth</div>
  <p class="proj-todo">To write: why log depth is linear in the last-layer features, and how a few coefficients per image correct it.</p>
</section>

<section class="proj-section" id="results" data-reveal>
  <p class="proj-eyebrow">Results</p>
  <h2 class="proj-h2">Better depth with a few parameters per image.</h2>
  <div class="proj-placeholder"><i class="fa-solid fa-chart-simple"></i> Depth completion results across monodepth models</div>
  <div class="proj-placeholder"><i class="fa-regular fa-image"></i> Integration into EPO, MP-SfM and BLASt3R</div>
</section>
