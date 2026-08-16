/**
 * procedural-frame.js — builds a spectacle frame in Three.js at run time.
 *
 * Two render modes, chosen per catalogue entry (frames-data.js):
 *   - IMAGE mode (`image` set): a real product photo (background
 *     removed), shown as a textured plane. This is what most catalogue
 *     entries use now, by explicit choice, so the exact selected product
 *     appears on the face rather than a generic same-for-every-square
 *     shape approximation. Sized to the same real-mm target
 *     frameSpecWidthMm() gives a procedural frame, so PD-based fit
 *     accuracy carries over unchanged — see face-metrics.js, which
 *     doesn't need to know or care which mode is active. Trade-off: a
 *     flat photo has no true 3D depth, so it won't foreshorten/occlude
 *     correctly at extreme head angles, though it's still a child of
 *     the tracked face anchor and so still moves/rotates with the head.
 *   - PROCEDURAL mode (no `image`): the original rim/lens/bridge/temple
 *     geometry built from GEOMETRY (frames-data.js). No .glb, no
 *     external 3D asset — every shape comes from the same
 *     rounded-rectangle + extrude routine.
 *
 * Registered as the A-Frame component `procedural-frame`, applied to
 * #frameRig (a child of the #anchor168 face anchor). A `shape`, `image`,
 * or sunglasses-tint change triggers a full dispose-and-rebuild; a
 * colour-only change on a procedural-mode frame updates the existing rim
 * material in place instead (rebuilding on every colour click would
 * stutter S5's swatch picker for no reason). Image-mode frames only ever
 * offer one colour (see frames-data.js), so a colour-only update never
 * actually happens for them. Scale/position updates (face-metrics.js,
 * every frame) never touch this file either way.
 */

(function () {
  'use strict';

  const RIM_DEPTH = 0.005;

  /**
   * A rounded rectangle centred on the origin, with an independent
   * corner radius per corner, built from moveTo/lineTo/quadraticCurveTo.
   * `PathClass` is THREE.Shape (filled, can hold holes) or THREE.Path
   * (open, used as a hole or turned into its own Shape by the caller).
   */
  function roundedRectPath(PathClass, w, h, r) {
    const hw = w / 2;
    const hh = h / 2;
    const tl = Math.min(r.tl, hw, hh);
    const tr = Math.min(r.tr, hw, hh);
    const br = Math.min(r.br, hw, hh);
    const bl = Math.min(r.bl, hw, hh);

    const path = new PathClass();
    path.moveTo(-hw + tl, hh);
    path.lineTo(hw - tr, hh);
    path.quadraticCurveTo(hw, hh, hw, hh - tr);
    path.lineTo(hw, -hh + br);
    path.quadraticCurveTo(hw, -hh, hw - br, -hh);
    path.lineTo(-hw + bl, -hh);
    path.quadraticCurveTo(-hw, -hh, -hw, -hh + bl);
    path.lineTo(-hw, hh - tl);
    path.quadraticCurveTo(-hw, hh, -hw + tl, hh);
    return path;
  }

  /** Mutates an existing material's visible properties in place (no new object, no geometry touched). */
  function applyColourToMaterial(material, colourKey) {
    const c = COLOURS[colourKey] || COLOURS.black;
    material.color.setHex(c.hex);
    material.metalness = c.metalness;
    material.roughness = c.roughness;
    material.opacity = c.opacity;
    material.transparent = c.opacity < 1;
    material.needsUpdate = true;
  }

  function buildFrameMaterial(colourKey) {
    const material = new THREE.MeshStandardMaterial();
    applyColourToMaterial(material, colourKey);
    return material;
  }

  /** Sunglasses get a tinted lens (see SUNGLASS_TINTS); regular frames get a near-clear one. No new geometry either way. */
  function buildLensGlassMaterial(sunglasses, tintKey) {
    const tint = sunglasses ? (SUNGLASS_TINTS[tintKey] || SUNGLASS_TINTS.dark) : null;
    return new THREE.MeshStandardMaterial({
      color: tint ? tint.hex : 0xffffff,
      metalness: 0,
      roughness: 0.05,
      opacity: tint ? tint.opacity : 0.12,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }

  /** One lens: an extruded rim ring (outer shape with an inset hole) plus a glass fill. */
  function buildLens(geom, rimMaterial, glassMaterial) {
    const outer = roundedRectPath(THREE.Shape, geom.w, geom.h, geom.r);

    const insetR = {
      tl: Math.max(0, geom.r.tl - geom.rim),
      tr: Math.max(0, geom.r.tr - geom.rim),
      br: Math.max(0, geom.r.br - geom.rim),
      bl: Math.max(0, geom.r.bl - geom.rim)
    };
    const innerW = geom.w - geom.rim * 2;
    const innerH = geom.h - geom.rim * 2;

    const hole = roundedRectPath(THREE.Path, innerW, innerH, insetR);
    outer.holes.push(hole);

    const rimGeometry = new THREE.ExtrudeGeometry(outer, { depth: RIM_DEPTH, bevelEnabled: false });
    const rimMesh = new THREE.Mesh(rimGeometry, rimMaterial);
    rimMesh.position.z = -RIM_DEPTH / 2;

    const glassShape = roundedRectPath(THREE.Shape, innerW, innerH, insetR);
    const glassGeometry = new THREE.ShapeGeometry(glassShape);
    const glassMesh = new THREE.Mesh(glassGeometry, glassMaterial);
    glassMesh.position.z = 0;

    const lensGroup = new THREE.Group();
    lensGroup.add(rimMesh);
    lensGroup.add(glassMesh);
    return lensGroup;
  }

  function buildFrameGroup(geom, rimMaterial, sunglasses, tintKey) {
    const group = new THREE.Group();

    const halfGap = geom.bridge / 2;
    const lensCentreX = geom.w / 2 + halfGap;

    const rightLens = buildLens(geom, rimMaterial, buildLensGlassMaterial(sunglasses, tintKey));
    rightLens.position.x = lensCentreX;
    // Mirrored tilt so the pair stays symmetrical (cat-eye style corners
    // lift outward-up on both sides, not the same direction on both).
    rightLens.rotation.z = -geom.tilt;
    group.add(rightLens);

    const leftLens = buildLens(geom, rimMaterial, buildLensGlassMaterial(sunglasses, tintKey));
    leftLens.position.x = -lensCentreX;
    leftLens.rotation.z = geom.tilt;
    group.add(leftLens);

    // Bridge: a small block spanning the gap between the two lenses'
    // inner-top edges.
    const bridgeGeometry = new THREE.BoxGeometry(geom.bridge, geom.rim * 1.6, RIM_DEPTH);
    const bridgeMesh = new THREE.Mesh(bridgeGeometry, rimMaterial);
    bridgeMesh.position.set(0, geom.h * 0.18, -RIM_DEPTH / 2);
    group.add(bridgeMesh);

    // Hinge blocks + temple arms on each outer edge, running backward
    // (toward the ears). If arms appear to point forward instead, flip
    // the sign of templeLength below — coordinate convention depends on
    // which way MindAR's face anchor is facing.
    const hingeSize = geom.rim * 1.6;
    const templeLength = 0.09;
    const templeThickness = geom.rim * 1.2;

    [1, -1].forEach((side) => {
      const outerX = side * (lensCentreX + geom.w / 2);

      const hingeGeometry = new THREE.BoxGeometry(hingeSize, hingeSize, hingeSize);
      const hingeMesh = new THREE.Mesh(hingeGeometry, rimMaterial);
      hingeMesh.position.set(outerX, 0, 0);
      group.add(hingeMesh);

      const templeGeometry = new THREE.BoxGeometry(templeThickness, templeThickness, templeLength);
      const templeMesh = new THREE.Mesh(templeGeometry, rimMaterial);
      templeMesh.position.set(outerX, 0, -(templeLength / 2 + hingeSize / 2));
      group.add(templeMesh);
    });

    return group;
  }

  function disposeGroup(group) {
    if (!group) return;
    group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
        materials.forEach((m) => {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      }
    });
  }

  const textureLoader = new THREE.TextureLoader();

  /**
   * A single textured plane built from a real product photo. Loading is
   * async (TextureLoader.load's callback), so this returns an EMPTY
   * group immediately — safe to setObject3D() right away, since A-Frame
   * doesn't need the group populated up front, and the mesh just appears
   * once the (same-origin, normally fast) image finishes loading. Width
   * matches frameNaturalWidth(shape) exactly — the same number
   * face-metrics.js's PD-scaling formula already assumes for this
   * shape — so that formula needs no changes to work in either mode;
   * height follows from the image's own aspect ratio so the photo isn't
   * stretched.
   */
  function buildImagePlaneGroup(shape, imageUrl) {
    const group = new THREE.Group();
    const naturalWidth = window.frameNaturalWidth(shape);

    textureLoader.load(
      imageUrl,
      (texture) => {
        if (typeof THREE.SRGBColorSpace !== 'undefined') texture.colorSpace = THREE.SRGBColorSpace;
        const aspect = texture.image.width / texture.image.height;
        const height = naturalWidth / aspect;

        const geometry = new THREE.PlaneGeometry(naturalWidth, height);
        const material = new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          alphaTest: 0.05, // discards the near-transparent cutout fringe instead of alpha-blending/sorting it
          side: THREE.DoubleSide,
          toneMapped: false
        });
        group.add(new THREE.Mesh(geometry, material));
      },
      undefined,
      (err) => console.error('[procedural-frame] failed to load frame image:', imageUrl, err)
    );

    return group;
  }

  AFRAME.registerComponent('procedural-frame', {
    schema: {
      shape: { type: 'string', default: 'square' },
      colour: { type: 'string', default: 'black' },
      sunglasses: { type: 'boolean', default: false },
      tint: { type: 'string', default: 'dark' },
      image: { type: 'string', default: '' }
    },

    init: function () {
      this.group = null;
      this.rimMaterial = null;
    },

    update: function (oldData) {
      const isFirstBuild = !this.group;
      const needsRebuild = isFirstBuild
        || oldData.shape !== this.data.shape
        || oldData.sunglasses !== this.data.sunglasses
        || oldData.tint !== this.data.tint
        || oldData.image !== this.data.image;

      if (needsRebuild) {
        this.rebuild();
      } else if (oldData.colour !== this.data.colour && this.rimMaterial) {
        // Only meaningful in procedural mode — image-mode frames only
        // ever offer one colour (frames-data.js), so this branch is
        // unreachable for them in practice, but the rimMaterial guard
        // keeps it a safe no-op rather than an error if it ever did fire.
        applyColourToMaterial(this.rimMaterial, this.data.colour);
      }
    },

    remove: function () {
      this.disposeCurrent();
    },

    disposeCurrent: function () {
      if (!this.group) return;
      disposeGroup(this.group);
      this.el.removeObject3D('procedural-frame');
      this.group = null;
      this.rimMaterial = null;
    },

    rebuild: function () {
      // Dispose before rebuilding — otherwise switching frames leaks a
      // full set of geometries/materials on every switch.
      this.disposeCurrent();

      if (this.data.image) {
        this.rimMaterial = null; // no rim material in image mode — nothing to recolour in place
        this.group = buildImagePlaneGroup(this.data.shape, this.data.image);
      } else {
        const geom = GEOMETRY[this.data.shape] || GEOMETRY.square;
        this.rimMaterial = buildFrameMaterial(this.data.colour);
        this.group = buildFrameGroup(geom, this.rimMaterial, this.data.sunglasses, this.data.tint);
      }

      this.el.setObject3D('procedural-frame', this.group);
    }
  });
})();
