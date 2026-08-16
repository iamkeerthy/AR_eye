/**
 * face-scan-render.js — pure canvas drawing for the Face Scan panel.
 *
 * Takes (ctx, spec) and draws. No DOM access beyond the given context,
 * no timers, no tracker imports — face-scan-panel.js's state machine
 * computes `spec` fresh each frame and this file just paints it.
 *
 * Performance, per the brief: edges are one beginPath()/stroke() batch
 * total (not one per edge), nodes are exactly two fill passes total (one
 * blurred with a single shadowBlur set for the whole batch, one sharp
 * with no shadow) rather than a per-node shadowBlur call, and nothing
 * here allocates a gradient.
 */

(function () {
  'use strict';

  const NODE_RADIUS = 2;
  const NODE_CORE_RADIUS = NODE_RADIUS * 0.6;

  function drawSearchingPlaceholder(ctx, spec) {
    const { width, height } = spec;
    const cx = width / 2;
    const cy = height / 2;
    const rx = width * 0.26;
    const ry = height * 0.32;

    ctx.save();
    ctx.strokeStyle = 'rgba(150, 215, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const pulse = spec.searchingPulse || 0; // 0..1, expected to loop
    const growth = 1 + pulse * 0.35;
    ctx.save();
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(150, 215, 255, ${0.35 * (1 - pulse)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * growth, ry * growth, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawEdges(ctx, spec, baseOpacity) {
    if (!spec.points) return;
    ctx.save();
    ctx.strokeStyle = `rgba(150, 215, 255, ${baseOpacity})`;
    ctx.lineWidth = 0.7;
    ctx.beginPath();

    window.FACE_SCAN_EDGE_GROUP_ORDER.forEach((group) => {
      const progress = spec.edgeProgress ? (spec.edgeProgress[group] != null ? spec.edgeProgress[group] : 1) : 1;
      if (progress <= 0) return;

      window.FACE_SCAN_EDGES[group].forEach((pair) => {
        const a = spec.points[pair[0]];
        const b = spec.points[pair[1]];
        if (!a || !b) return;
        const bx = a.x + (b.x - a.x) * progress;
        const by = a.y + (b.y - a.y) * progress;
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(bx, by);
      });
    });

    ctx.stroke();
    ctx.restore();
  }

  function drawNodes(ctx, spec, baseOpacity) {
    if (!spec.points) return;
    const names = spec.revealedNodes || Object.keys(spec.points);

    // Pass 1: blurred glow — one shadowBlur set for the whole batch.
    ctx.save();
    ctx.shadowColor = '#7FE7FF';
    ctx.shadowBlur = 6;
    ctx.fillStyle = `rgba(127, 231, 255, ${baseOpacity})`;
    ctx.beginPath();
    names.forEach((name) => {
      const p = spec.points[name];
      if (!p) return;
      const scale = spec.nodeScale && spec.nodeScale[name] != null ? spec.nodeScale[name] : 1;
      if (scale <= 0) return;
      ctx.moveTo(p.x + NODE_RADIUS * scale, p.y);
      ctx.arc(p.x, p.y, NODE_RADIUS * scale, 0, Math.PI * 2);
    });
    ctx.fill();
    ctx.restore();

    // Pass 2: sharp core, no shadow.
    ctx.save();
    ctx.fillStyle = `rgba(200, 245, 255, ${Math.min(1, baseOpacity + 0.35)})`;
    ctx.beginPath();
    names.forEach((name) => {
      const p = spec.points[name];
      if (!p) return;
      const scale = spec.nodeScale && spec.nodeScale[name] != null ? spec.nodeScale[name] : 1;
      if (scale <= 0) return;
      ctx.moveTo(p.x + NODE_CORE_RADIUS * scale, p.y);
      ctx.arc(p.x, p.y, NODE_CORE_RADIUS * scale, 0, Math.PI * 2);
    });
    ctx.fill();
    ctx.restore();
  }

  function drawMeasureHighlight(ctx, spec) {
    const h = spec.measureHighlight;
    if (!h || !spec.points) return;
    const a = spec.points[h.pointA];
    const b = spec.points[h.pointB];
    if (!a || !b) return;

    const progress = h.progress != null ? h.progress : 1;
    const bx = a.x + (b.x - a.x) * progress;
    const by = a.y + (b.y - a.y) * progress;

    ctx.save();
    ctx.strokeStyle = '#7FE7FF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(bx, by);
    ctx.stroke();

    ctx.fillStyle = '#7FE7FF';
    ctx.beginPath();
    ctx.moveTo(a.x + 2, a.y);
    ctx.arc(a.x, a.y, 2, 0, Math.PI * 2);
    ctx.moveTo(bx + 2, by);
    ctx.arc(bx, by, 2, 0, Math.PI * 2);
    ctx.fill();

    const midX = (a.x + bx) / 2;
    const midY = (a.y + by) / 2;
    ctx.font = '600 9px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fillText(h.label + (h.value != null ? ' ' + h.value : ''), midX, midY - 6);
    ctx.restore();
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} spec
   * @param {number} spec.width
   * @param {number} spec.height
   * @param {Object<string,{x:number,y:number}>|null} spec.points - normalised panel-space points, or null when no face
   * @param {string} spec.phase - 'searching' | 'detect' | 'connect' | 'measure' | 'locked'
   * @param {number} spec.searchingPulse - 0..1, only used in 'searching'
   * @param {string[]} [spec.revealedNodes] - node names currently visible; all points if omitted
   * @param {Object<string,number>} [spec.nodeScale] - per-node 0..1+ scale (for pop-in overshoot)
   * @param {number} spec.nodeOpacity - base node opacity for this frame
   * @param {Object<string,number>} [spec.edgeProgress] - per-group 0..1 stroke-reveal progress; 1 if omitted
   * @param {number} spec.edgeOpacity - base edge opacity for this frame
   * @param {object|null} [spec.measureHighlight] - { pointA, pointB, label, value, progress }
   */
  function render(ctx, spec) {
    ctx.clearRect(0, 0, spec.width, spec.height);

    if (!spec.points || spec.phase === 'searching') {
      drawSearchingPlaceholder(ctx, spec);
      return;
    }

    drawEdges(ctx, spec, spec.edgeOpacity);
    drawNodes(ctx, spec, spec.nodeOpacity);

    if (spec.phase === 'measure') {
      drawMeasureHighlight(ctx, spec);
    }
  }

  window.faceScanRender = { render };
})();
