---
layout: compress
---

window.MathJax = {
  tex: {
    inlineMath: [['$', '$'], ['\\(', '\\)']],
    displayMath: [['$$', '$$'], ['\\[', '\\]']],
    tags: 'ams'
  },
  output: {
    fontPath: {{ '/assets/mathjax-newcm-font' | relative_url | jsonify }}
  }
};
