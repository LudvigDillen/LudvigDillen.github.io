---
layout: project
permalink: /ON3R/
title: ON3R
subtitle: Sparse-View Localization via Online Neural 3D Regression
description: "ON3R: Sparse-View Localization via Online Neural 3D Regression (CVPR 2026). Project page."
nav: false
accent:
  light: "#3f51e0"
  light_2: "#8b5cf6"
  dark: "#8d9cff"
  dark_2: "#c4b5fd"
badges: [CVPR 2026, Visual localization]
authors:
  - { name: Ludvig Dillén, url: / }
  - { name: Magnus Oskarsson, url: "https://portal.research.lu.se/sv/persons/magnus-oskarsson/" }
  - { name: Viktor Larsson, url: "https://vlarsson.github.io/" }
affiliations: ["Centre for Mathematical Sciences, Lund University"]
links:
  - {
      name: Paper,
      url: "https://openaccess.thecvf.com/content/CVPR2026/papers/Dillen_Sparse-View_Localization_via_Online_Neural_3D_Regression_CVPR_2026_paper.pdf",
      icon: fa-regular fa-file-pdf,
    }
  - {
      name: Supp,
      url: "https://openaccess.thecvf.com/content/CVPR2026/supplemental/Dillen_Sparse-View_Localization_via_CVPR_2026_supplemental.pdf",
      icon: fa-regular fa-file-lines,
    }
  - { name: Code, url: "https://github.com/LudvigDillen/ON3R", icon: fa-brands fa-github }
  - { name: Video, url: "https://www.youtube.com/watch?v=TGc1dTexHQA", icon: fa-brands fa-youtube }
  - { name: Poster, url: "https://cvpr.thecvf.com/media/PosterPDFs/CVPR%202026/37203.png?t=1779176476.8928816", icon: fa-regular fa-image }
teaser:
  placeholder: "Teaser: query localized against a few posed, barely overlapping views (Fig. 1)"
tldr: Localize a query image from a handful of posed views, with no 3D map, by training a small network on the fly.
abstract: >-
  We present ON3R, an online-trained neural regressor addressing sparse-view structureless localization, where database images have limited visual
  overlap and no pre-built 3D map. Given any sparse matches between a query and a K-tuple of posed database views, ON3R predicts 3D coordinates for
  matched query keypoints, supervised by database reprojection residuals and a monocular depth prior. Afterwards, the absolute pose of the query is
  estimated via P3P-RANSAC and refined with lightweight bundle adjustment. Across MegaDepth, Cambridge Landmarks, and a sparsified version of Aachen
  Day-Night, ON3R outperforms existing methods. ON3R is particularly effective when the data is extremely sparse – we focus on K ≤ 10 database images.
bibtex: |
  @InProceedings{Dillen_2026_CVPR,
    author    = {Dill\'en, Ludvig and Oskarsson, Magnus and Larsson, Viktor},
    title     = {Sparse-View Localization via Online Neural 3D Regression},
    booktitle = {Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)},
    month     = {June},
    year      = {2026},
    pages     = {21794-21804}
  }
---

<section class="proj-section" id="method" data-reveal>
  <p class="proj-eyebrow">Method</p>
  <h2 class="proj-h2">Train a 3D regressor online, for every query.</h2>
  <div class="proj-placeholder"><i class="fa-regular fa-image"></i> Pipeline: matches → online 3D regression → P3P-RANSAC → bundle adjustment</div>
  <p class="proj-todo">To write: supervision from database reprojection residuals and the monocular depth prior.</p>
</section>

<section class="proj-section" id="results" data-reveal>
  <p class="proj-eyebrow">Results</p>
  <h2 class="proj-h2">Strongest when the views are sparsest.</h2>
  <div class="proj-placeholder"><i class="fa-solid fa-chart-simple"></i> Results on MegaDepth, Cambridge Landmarks and sparse Aachen Day-Night (K ≤ 10)</div>
  <div class="proj-placeholder"><i class="fa-brands fa-youtube"></i> Video</div>
</section>
