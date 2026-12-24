import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { BoxThemeId } from '../data/santaContent';

interface GiftBox3DCanvasProps {
  selectedBox: BoxThemeId | null;
  lockedBoxes: BoxThemeId[];
  tapStage: number; // 0 = intact, 1 = ribbon flies off, 2 = intensely open & glowing, 3 = lid explodes off
  isShaking: boolean;
  vipUnlocked: boolean;
  onSelectBox: (id: BoxThemeId) => void;
  onLockedClick: () => void;
  onTapBox: (clientX: number, clientY: number) => void;
  onShakeDrag: () => void;
}

interface PaletteSpec {
  bodyHex: number;
  lidHex: number;
  trimHex: number;
  ribbonHex: number;
  gemHex: number;
  glowHex: number;
  bodyRough: number;
  bodyMetal: number;
  isGlass?: boolean;
}

const BOX_PALETTES: Record<BoxThemeId, PaletteSpec> = {
  gold: {
    bodyHex: 0xd4940f,
    lidHex: 0xf7b924,
    trimHex: 0xffe082,
    ribbonHex: 0xb80d29,
    gemHex: 0xff2247,
    glowHex: 0xffc83b,
    bodyRough: 0.22,
    bodyMetal: 0.92,
  },
  silver: {
    bodyHex: 0x94a3b8,
    lidHex: 0xdbe4ef,
    trimHex: 0xffffff,
    ribbonHex: 0x059669,
    gemHex: 0x34d399,
    glowHex: 0xa7f3d0,
    bodyRough: 0.18,
    bodyMetal: 0.96,
  },
  ice: {
    bodyHex: 0x0b65a6,
    lidHex: 0x38bdf8,
    trimHex: 0xe0f2fe,
    ribbonHex: 0xd98a00,
    gemHex: 0xffd166,
    glowHex: 0x38bdf8,
    bodyRough: 0.12,
    bodyMetal: 0.35,
    isGlass: true,
  },
};

// Reusable module-scope math helpers (zero GC inside animation loop)
const _vec3 = new THREE.Vector3();
const _pointer = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createFiligreeTexture(accentHex: string, bgHex: string, maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle embossed ornamental border + central snowflake motif
  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, size - 28, size - 28);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(24, 24, size - 48, size - 48);

  // Radial diagonal diamond weave
  ctx.globalAlpha = 0.14;
  for (let i = -size; i < size * 2; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i + size, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }

  // Central delicate star emblem
  ctx.globalAlpha = 0.32;
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(0, -68);
    ctx.moveTo(-14, -44);
    ctx.lineTo(0, -56);
    ctx.lineTo(14, -44);
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createGlowBeamTexture(colorHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0, colorHex);
  grad.addColorStop(0.35, colorHex + '88');
  grad.addColorStop(1, colorHex + '00');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface GiftRig {
  id: BoxThemeId;
  root: THREE.Group;
  hitMesh: THREE.Mesh;
  lidGroup: THREE.Group;
  ribbonBodyGroup: THREE.Group;
  ribbonLidGroup: THREE.Group;
  chainGroup: THREE.Group;
  glowCore: THREE.Mesh;
  lightCone: THREE.Mesh;
  runeRing: THREE.Mesh;
  runeRingInner: THREE.Mesh;
  starCore: THREE.Group;
  fireflies: THREE.Points;
  fireflyBase: Float32Array;
  boxMat: THREE.MeshPhysicalMaterial;
  hoverAmount: number;
  lidBurstVel: THREE.Vector3;
  ribbonBurstVel: THREE.Vector3;
  burstAge: number;
  targetPos: THREE.Vector3;
  targetScale: number;
  boxHeight: number;
}

function buildCompositeGiftRig(
  id: BoxThemeId,
  maxAniso: number,
  isSoftwareGl: boolean
): GiftRig {
  const pal = BOX_PALETTES[id];
  const root = new THREE.Group();
  root.userData.boxId = id;

  const filigreeTex = createFiligreeTexture(
    '#' + pal.trimHex.toString(16).padStart(6, '0'),
    '#' + pal.bodyHex.toString(16).padStart(6, '0'),
    maxAniso
  );

  // Materials with strong roughness/metalness contrast
  const boxMat = new THREE.MeshPhysicalMaterial({
    color: pal.bodyHex,
    map: filigreeTex,
    metalness: pal.bodyMetal,
    roughness: pal.bodyRough,
    clearcoat: pal.isGlass ? 1.0 : 0.65,
    clearcoatRoughness: 0.14,
    ior: pal.isGlass ? 1.7 : 1.5,
    transparent: Boolean(pal.isGlass),
    opacity: pal.isGlass ? (isSoftwareGl ? 0.72 : 0.88) : 1.0,
    emissive: pal.glowHex,
    emissiveIntensity: 0.08,
  });

  const lidMat = new THREE.MeshPhysicalMaterial({
    color: pal.lidHex,
    metalness: pal.isGlass ? 0.3 : 0.94,
    roughness: pal.isGlass ? 0.12 : 0.19,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    emissive: pal.glowHex,
    emissiveIntensity: 0.06,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: pal.trimHex,
    metalness: 0.96,
    roughness: 0.14,
  });

  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: pal.ribbonHex,
    metalness: 0.15,
    roughness: 0.48,
    sheen: 1.0,
    sheenRoughness: 0.38,
    sheenColor: new THREE.Color(pal.trimHex),
  });

  const gemMat = new THREE.MeshPhysicalMaterial({
    color: pal.gemHex,
    metalness: 0.2,
    roughness: 0.06,
    clearcoat: 1.0,
    emissive: pal.gemHex,
    emissiveIntensity: 0.45,
  });

  // DISTINCT 3D SILHOUETTE & ORNAMENTS PER BOX THEME!
  const isSilverHatbox = id === 'silver';
  const isIceHex = id === 'ice';

  const W = isSilverHatbox ? 1.62 : isIceHex ? 1.56 : 1.78;
  const H = isSilverHatbox ? 1.48 : isIceHex ? 1.24 : 1.06;
  const T = 0.09;
  const rad = isSilverHatbox ? 0.86 : 0.96;

  // 1. Hollow Box Base + Unique Architectural Trim
  if (isSilverHatbox) {
    // Tall luxury cylindrical velvet-metal hatbox (open-top hollow cylinder!)
    const wall = new THREE.Mesh(
      new THREE.CylinderGeometry(rad, rad * 0.96, H, 32, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: pal.bodyHex,
        map: filigreeTex,
        metalness: pal.bodyMetal,
        roughness: pal.bodyRough,
        clearcoat: 0.75,
        side: THREE.DoubleSide,
        emissive: pal.glowHex,
        emissiveIntensity: 0.07,
      })
    );
    wall.position.y = H / 2;
    root.add(wall);

    const floor = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.96, rad * 0.96, T, 32), boxMat);
    floor.position.y = T / 2;
    root.add(floor);

    const topRing = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.055, 12, 36), trimMat);
    topRing.rotation.x = Math.PI / 2;
    topRing.position.y = H;
    const botRing = new THREE.Mesh(new THREE.TorusGeometry(rad * 0.97, 0.06, 12, 36), trimMat);
    botRing.rotation.x = Math.PI / 2;
    botRing.position.y = 0.05;
    root.add(topRing, botRing);
  } else if (isIceHex) {
    // Dramatic 6-sided faceted Arctic Crystal Chest with frost spires!
    const hexWall = new THREE.Mesh(
      new THREE.CylinderGeometry(rad, rad * 0.86, H, 6, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: pal.bodyHex,
        map: filigreeTex,
        metalness: 0.35,
        roughness: 0.1,
        clearcoat: 1.0,
        ior: 1.75,
        transparent: true,
        opacity: isSoftwareGl ? 0.74 : 0.88,
        side: THREE.DoubleSide,
        emissive: pal.glowHex,
        emissiveIntensity: 0.14,
      })
    );
    hexWall.position.y = H / 2;
    root.add(hexWall);

    const hexFloor = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.86, rad * 0.86, T, 6), boxMat);
    hexFloor.position.y = T / 2;
    root.add(hexFloor);

    // 6 upward crystal frost spires ringing the hexagonal corners
    const spireGeo = new THREE.ConeGeometry(0.11, 0.42, 5);
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 + Math.PI / 6;
      const spire = new THREE.Mesh(spireGeo, trimMat);
      spire.position.set(Math.cos(ang) * (rad * 0.97), H + 0.12, Math.sin(ang) * (rad * 0.97));
      spire.rotation.z = -Math.cos(ang) * 0.18;
      spire.rotation.x = Math.sin(ang) * 0.18;
      root.add(spire);
    }

    const hexRim = new THREE.Mesh(new THREE.TorusGeometry(rad * 0.99, 0.045, 8, 6), trimMat);
    hexRim.rotation.x = Math.PI / 2;
    hexRim.rotation.z = Math.PI / 6;
    hexRim.position.y = H - 0.01;
    root.add(hexRim);
  } else {
    // Royal Wide Gold Treasure Chest
    const baseBottom = new THREE.Mesh(new THREE.BoxGeometry(W, T, W), boxMat);
    baseBottom.position.y = T / 2;
    root.add(baseBottom);

    const wallFBGeo = new THREE.BoxGeometry(W, H, T);
    const wallLRGeo = new THREE.BoxGeometry(T, H, W - T * 2);

    const frontWall = new THREE.Mesh(wallFBGeo, boxMat);
    frontWall.position.set(0, H / 2, W / 2 - T / 2);
    const backWall = new THREE.Mesh(wallFBGeo, boxMat);
    backWall.position.set(0, H / 2, -W / 2 + T / 2);
    const leftWall = new THREE.Mesh(wallLRGeo, boxMat);
    leftWall.position.set(-W / 2 + T / 2, H / 2, 0);
    const rightWall = new THREE.Mesh(wallLRGeo, boxMat);
    rightWall.position.set(W / 2 - T / 2, H / 2, 0);
    root.add(frontWall, backWall, leftWall, rightWall);

    const pilasterGeo = new THREE.BoxGeometry(0.12, H + 0.04, 0.12);
    const footGeo = new THREE.SphereGeometry(0.1, 14, 12);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const p = new THREE.Mesh(pilasterGeo, trimMat);
        p.position.set(sx * (W / 2 - 0.02), H / 2, sz * (W / 2 - 0.02));
        root.add(p);

        const foot = new THREE.Mesh(footGeo, trimMat);
        foot.position.set(sx * (W / 2 - 0.04), 0.05, sz * (W / 2 - 0.04));
        root.add(foot);
      }
    }

    const rimCollar = new THREE.Mesh(new THREE.BoxGeometry(W + 0.08, 0.06, W + 0.08), trimMat);
    rimCollar.position.y = H - 0.02;
    root.add(rimCollar);
  }

  // Glowing golden/emerald/ice inner core inside box
  const glowCoreMat = new THREE.MeshBasicMaterial({
    color: pal.glowHex,
    transparent: true,
    opacity: 0.9,
  });
  const glowCore = new THREE.Mesh(
    isSilverHatbox || isIceHex
      ? new THREE.CylinderGeometry(rad - 0.2, rad - 0.26, H - 0.3, isIceHex ? 6 : 20)
      : new THREE.BoxGeometry(W - 0.26, H - 0.28, W - 0.26),
    glowCoreMat
  );
  glowCore.position.y = H * 0.56;
  root.add(glowCore);

  // Volumetric light beam cone erupting from box top
  const coneTex = createGlowBeamTexture('#' + pal.glowHex.toString(16).padStart(6, '0'));
  const coneMat = new THREE.MeshBasicMaterial({
    map: coneTex,
    transparent: true,
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const lightCone = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 0.72, 2.75, 24, 1, true), coneMat);
  lightCone.position.y = H + 1.1;
  lightCone.renderOrder = 3;
  root.add(lightCone);

  // 2. UNIQUE Hidden Rising 3D Centerpiece Jewel inside each box!
  const starCore = new THREE.Group();
  starCore.position.y = H * 0.55;
  const starMat = new THREE.MeshPhysicalMaterial({
    color: isIceHex ? 0xe0f2fe : isSilverHatbox ? 0xf8fafc : 0xffe082,
    emissive: pal.glowHex,
    emissiveIntensity: 1.4,
    metalness: 0.9,
    roughness: 0.08,
  });
  if (isSilverHatbox) {
    // Glowing pearl moon sphere with tilted orbital ring
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), starMat);
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 10, 28), gemMat);
    orbit.rotation.x = Math.PI / 3;
    starCore.add(orb, orbit);
  } else if (isIceHex) {
    // Faceted Arctic icosahedron diamond crystal
    const crystal = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38, 0), starMat);
    const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), gemMat);
    starCore.add(crystal, inner);
  } else {
    // Royal double-star golden treasure octahedron
    const octa1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), starMat);
    const octa2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), gemMat);
    octa2.rotation.y = Math.PI / 4;
    octa2.rotation.x = Math.PI / 4;
    starCore.add(octa1, octa2);
  }
  root.add(starCore);

  // 3. Satin Metallic Body Ribbon Straps (fly off on Tap 1!)
  const ribbonBodyGroup = new THREE.Group();
  if (isSilverHatbox) {
    const sash = new THREE.Mesh(new THREE.CylinderGeometry(rad + 0.03, rad + 0.02, 0.28, 32, 1, true), ribbonMat);
    sash.position.y = H * 0.56;
    const pearlBrooch = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), gemMat);
    pearlBrooch.position.set(0, H * 0.56, rad + 0.05);
    ribbonBodyGroup.add(sash, pearlBrooch);
  } else if (isIceHex) {
    const hexSash = new THREE.Mesh(new THREE.CylinderGeometry(rad + 0.01, rad * 0.94, 0.22, 6, 1, true), ribbonMat);
    hexSash.position.y = H * 0.52;
    const starBrooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), gemMat);
    starBrooch.position.set(0, H * 0.52, rad * 0.9 + 0.06);
    ribbonBodyGroup.add(hexSash, starBrooch);
  } else {
    const rStrapX = new THREE.Mesh(new THREE.BoxGeometry(W + 0.09, H + 0.01, 0.26), ribbonMat);
    rStrapX.position.y = H / 2;
    const rStrapZ = new THREE.Mesh(new THREE.BoxGeometry(0.26, H + 0.01, W + 0.09), ribbonMat);
    rStrapZ.position.y = H / 2;
    const brooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), gemMat);
    brooch.scale.set(1, 1, 0.45);
    brooch.position.set(0, H * 0.55, W / 2 + 0.07);
    ribbonBodyGroup.add(rStrapX, rStrapZ, brooch);
  }
  root.add(ribbonBodyGroup);

  // 4. Independent 3D Lid Group matched to each unique shape!
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, H + 0.06, 0);

  const LW = W + 0.16;
  const LH = isSilverHatbox ? 0.34 : isIceHex ? 0.26 : 0.3;

  if (isSilverHatbox) {
    const cylLid = new THREE.Mesh(new THREE.CylinderGeometry(rad + 0.08, rad + 0.08, LH, 32), lidMat);
    cylLid.position.y = LH / 2;
    const cylTrim = new THREE.Mesh(new THREE.TorusGeometry(rad + 0.09, 0.04, 10, 32), trimMat);
    cylTrim.rotation.x = Math.PI / 2;
    cylTrim.position.y = 0.03;
    lidGroup.add(cylLid, cylTrim);
  } else if (isIceHex) {
    const hexLid = new THREE.Mesh(new THREE.CylinderGeometry(rad + 0.08, rad + 0.08, LH, 6), lidMat);
    hexLid.position.y = LH / 2;
    const capPeak = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.85, 0.36, 6), lidMat);
    capPeak.position.y = LH + 0.18;
    lidGroup.add(hexLid, capPeak);
  } else {
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(LW, LH, LW), lidMat);
    lidMesh.position.y = LH / 2;
    const lidTrim = new THREE.Mesh(new THREE.BoxGeometry(LW + 0.06, 0.05, LW + 0.06), trimMat);
    lidTrim.position.y = 0.03;
    lidGroup.add(lidMesh, lidTrim);
  }

  // Unique Sculptural Ribbon Bow / Finial on Lid
  const ribbonLidGroup = new THREE.Group();
  if (isSilverHatbox) {
    const loopGeo = new THREE.TorusGeometry(0.24, 0.072, 12, 24, Math.PI * 1.6);
    for (let i = 0; i < 6; i++) {
      const loop = new THREE.Mesh(loopGeo, ribbonMat);
      const angle = (i * Math.PI) / 3;
      loop.position.set(Math.cos(angle) * 0.24, LH + 0.18, Math.sin(angle) * 0.24);
      loop.rotation.y = -angle;
      loop.rotation.x = 0.5;
      ribbonLidGroup.add(loop);
    }
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), trimMat);
    pearl.position.set(0, LH + 0.22, 0);
    ribbonLidGroup.add(pearl);
  } else if (isIceHex) {
    const crystalTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), gemMat);
    crystalTop.position.set(0, LH + 0.44, 0);
    crystalTop.scale.set(0.85, 1.35, 0.85);
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 6), ribbonMat);
    haloRing.rotation.x = Math.PI / 2;
    haloRing.position.set(0, LH + 0.3, 0);
    ribbonLidGroup.add(crystalTop, haloRing);
  } else {
    const lidRibX = new THREE.Mesh(new THREE.BoxGeometry(LW + 0.07, LH + 0.02, 0.26), ribbonMat);
    lidRibX.position.y = LH / 2;
    const lidRibZ = new THREE.Mesh(new THREE.BoxGeometry(0.26, LH + 0.02, LW + 0.07), ribbonMat);
    lidRibZ.position.y = LH / 2;
    ribbonLidGroup.add(lidRibX, lidRibZ);

    const loopGeo = new THREE.TorusGeometry(0.28, 0.082, 12, 26, Math.PI * 1.6);
    for (let i = 0; i < 4; i++) {
      const loop = new THREE.Mesh(loopGeo, ribbonMat);
      const angle = (i * Math.PI) / 2 + Math.PI / 4;
      loop.position.set(Math.cos(angle) * 0.24, LH + 0.22, Math.sin(angle) * 0.24);
      loop.rotation.y = -angle;
      loop.rotation.x = 0.45;
      loop.scale.set(1.2, 0.9, 1.0);
      ribbonLidGroup.add(loop);
    }
    const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 14), trimMat);
    clasp.position.set(0, LH + 0.14, 0);
    const claspGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), gemMat);
    claspGem.position.set(0, LH + 0.28, 0);
    ribbonLidGroup.add(clasp, claspGem);
  }

  lidGroup.add(ribbonLidGroup);
  root.add(lidGroup);

  // 5. Frosty Metallic Chains & Padlock (visible ONLY when box is locked by FOMO!)
  const chainGroup = new THREE.Group();
  const chainMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.85,
    roughness: 0.28,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.22,
  });
  const chainA = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.058, 10, 32), chainMat);
  chainA.position.y = H * 0.56;
  chainA.rotation.set(Math.PI / 2, 0.52, 0);
  const chainB = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.058, 10, 32), chainMat);
  chainB.position.y = H * 0.56;
  chainB.rotation.set(Math.PI / 2, -0.52, 0);

  const lockBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.34, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.35 })
  );
  lockBody.position.set(0, H * 0.52, W / 2 + 0.18);
  const lockShackle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.036, 8, 18, Math.PI), chainMat);
  lockShackle.position.set(0, H * 0.69, W / 2 + 0.18);
  const keyhole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
  );
  keyhole.rotation.x = Math.PI / 2;
  keyhole.position.set(0, H * 0.53, W / 2 + 0.27);
  chainGroup.add(chainA, chainB, lockBody, lockShackle, keyhole);
  chainGroup.visible = false;
  root.add(chainGroup);

  // 6. Rotating Celestial Magic Ring underneath box
  const runeRing = new THREE.Mesh(
    new THREE.RingGeometry(1.24, 1.38, 48),
    new THREE.MeshBasicMaterial({
      color: pal.glowHex,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  runeRing.rotation.x = -Math.PI / 2;
  runeRing.position.y = -0.02;
  root.add(runeRing);

  const runeRingInner = new THREE.Mesh(
    new THREE.RingGeometry(0.96, 1.01, 36),
    new THREE.MeshBasicMaterial({
      color: 0xfff8e1,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  runeRingInner.rotation.x = -Math.PI / 2;
  runeRingInner.position.y = -0.01;
  root.add(runeRingInner);

  // 7. Rising 3D Firefly Particles
  const fCount = 28;
  const fPos = new Float32Array(fCount * 3);
  const fireflyBase = new Float32Array(fCount * 3);
  for (let i = 0; i < fCount; i++) {
    const r = 0.2 + Math.random() * 0.95;
    const ang = Math.random() * Math.PI * 2;
    const y = H + Math.random() * 1.9;
    fPos[i * 3] = Math.cos(ang) * r;
    fPos[i * 3 + 1] = y;
    fPos[i * 3 + 2] = Math.sin(ang) * r;
    fireflyBase[i * 3] = ang;
    fireflyBase[i * 3 + 1] = y;
    fireflyBase[i * 3 + 2] = r;
  }
  const fGeo = new THREE.BufferGeometry();
  fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  const fMat = new THREE.PointsMaterial({
    color: pal.glowHex,
    size: 0.11,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fireflies = new THREE.Points(fGeo, fMat);
  root.add(fireflies);

  // Simplified proxy hit box for ultra-fast raycasting
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.35, H + 0.9, W + 0.35),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = H / 2 + 0.2;
  hitMesh.userData.boxId = id;
  hitMesh.layers.set(1);
  root.add(hitMesh);

  return {
    id,
    root,
    hitMesh,
    lidGroup,
    ribbonBodyGroup,
    ribbonLidGroup,
    chainGroup,
    glowCore,
    lightCone,
    runeRing,
    runeRingInner,
    starCore,
    fireflies,
    fireflyBase,
    boxMat,
    hoverAmount: 0,
    lidBurstVel: new THREE.Vector3(0.4, 4.8, -0.4),
    ribbonBurstVel: new THREE.Vector3(2.8, 2.2, 1.2),
    burstAge: 0,
    targetPos: new THREE.Vector3(0, 0, 0),
    targetScale: 1,
    boxHeight: H,
  };
}

export function GiftBox3DCanvas({
  selectedBox,
  lockedBoxes,
  tapStage,
  isShaking,
  vipUnlocked,
  onSelectBox,
  onLockedClick,
  onTapBox,
  onShakeDrag,
}: GiftBox3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    selectedBox,
    lockedBoxes,
    tapStage,
    isShaking,
    vipUnlocked,
  });
  const callbacksRef = useRef({
    onSelectBox,
    onLockedClick,
    onTapBox,
    onShakeDrag,
  });

  useEffect(() => {
    stateRef.current = { selectedBox, lockedBoxes, tapStage, isShaking, vipUnlocked };
  }, [selectedBox, lockedBoxes, tapStage, isShaking, vipUnlocked]);

  useEffect(() => {
    callbacksRef.current = { onSelectBox, onLockedClick, onTapBox, onShakeDrag };
  }, [onSelectBox, onLockedClick, onTapBox, onShakeDrag]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(0, 2.35, 8.2);
    camera.lookAt(0, 0.88, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Mandatory studio environment map for gleaming metallic PBR reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Warm/cool 3-point studio lighting rig
    const hemi = new THREE.HemisphereLight(0xcce7ff, 0x0b1d16, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe8b8, 2.8);
    keyLight.position.set(4.5, 7.5, 6.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.85);
    rimLight.position.set(-5.2, 4.0, -4.5);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight(0xffb703, 2.2, 16);
    warmFill.position.set(0, 1.9, 2.8);
    scene.add(warmFill);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const order: BoxThemeId[] = ['gold', 'silver', 'ice'];
    const rigs: Record<BoxThemeId, GiftRig> = {
      gold: buildCompositeGiftRig('gold', maxAniso, isSoftwareGl),
      silver: buildCompositeGiftRig('silver', maxAniso, isSoftwareGl),
      ice: buildCompositeGiftRig('ice', maxAniso, isSoftwareGl),
    };

    const hitMeshes: THREE.Mesh[] = [];
    order.forEach((id) => {
      scene.add(rigs[id].root);
      hitMeshes.push(rigs[id].hitMesh);
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let hoveredId: BoxThemeId | null = null;
    let dragActive = false;
    let dragStartX = 0;
    let dragMoved = false;
    let lastShakeTime = 0;
    let dragAngle = 0;
    let pointerNormX = 0;
    let pointerNormY = 0;

    const getHitBox = (clientX: number, clientY: number): BoxThemeId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        return hits[0].object.userData.boxId as BoxThemeId;
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNormX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNormY = ((e.clientY - rect.top) / rect.height) * 2 - 1;

      if (dragActive) {
        const dx = e.clientX - dragStartX;
        if (Math.abs(dx) > 10) dragMoved = true;
        dragAngle = THREE.MathUtils.clamp(dx * 0.012, -0.75, 0.75);
        const now = Date.now();
        if (Math.abs(dx) > 28 && now - lastShakeTime > 520) {
          lastShakeTime = now;
          callbacksRef.current.onShakeDrag();
        }
        return;
      }

      const hit = getHitBox(e.clientX, e.clientY);
      hoveredId = hit;
      renderer.domElement.style.cursor = hit
        ? stateRef.current.lockedBoxes.includes(hit) && !stateRef.current.vipUnlocked
          ? 'not-allowed'
          : 'pointer'
        : 'default';
    };

    const onPointerDown = (e: PointerEvent) => {
      const hit = getHitBox(e.clientX, e.clientY);
      if (!hit) return;
      dragActive = true;
      dragStartX = e.clientX;
      dragMoved = false;
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragActive) return;
      dragActive = false;
      const wasDrag = dragMoved;
      const hit = getHitBox(e.clientX, e.clientY);
      if (wasDrag || !hit) return;

      const s = stateRef.current;
      const isLocked = s.lockedBoxes.includes(hit) && !s.vipUnlocked;
      if (isLocked) {
        callbacksRef.current.onLockedClick();
      } else if (!s.selectedBox) {
        callbacksRef.current.onSelectBox(hit);
      } else if (hit === s.selectedBox && s.tapStage < 3) {
        callbacksRef.current.onTapBox(e.clientX, e.clientY);
      } else if (hit !== s.selectedBox && s.tapStage === 0) {
        // Before Tap 1, clicking another unlocked box smoothly swaps it to center stage!
        callbacksRef.current.onSelectBox(hit);
      }
    };

    const onResize = () => {
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 340;
      camera.aspect = nw / nh;
      // Keep all 3 boxes comfortably framed on mobile & desktop
      camera.position.z = nw < 420 ? 12.2 : nw < 560 ? 11.0 : nw < 760 ? 9.4 : 8.2;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    onResize();

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    // Animation loop with software WebGL pacing guard
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += delta;

      const s = stateRef.current;
      dragAngle = THREE.MathUtils.damp(dragAngle, 0, 7, delta);

      const spreadX = container.clientWidth < 420 ? 1.95 : container.clientWidth < 560 ? 2.15 : 2.95;

      order.forEach((id, idx) => {
        const rig = rigs[id];
        const isSelected = s.selectedBox === id;
        const isLocked = s.lockedBoxes.includes(id) && !s.vipUnlocked;
        const isHovered = hoveredId === id && !isLocked;

        // Compute target placement
        if (!s.selectedBox) {
          rig.targetPos.set((idx - 1) * spreadX, 0, isHovered ? 0.55 : 0);
          rig.targetScale = isHovered ? 1.09 : 0.92;
        } else if (isSelected) {
          rig.targetPos.set(0, -0.05, 0.95);
          rig.targetScale = 1.24;
        } else {
          // Unselected locked boxes step aside gracefully
          const others = order.filter((o) => o !== s.selectedBox);
          const side = id === others[0] ? -1 : 1;
          rig.targetPos.set(side * (spreadX + 0.85), -0.1, -1.25);
          rig.targetScale = 0.72;
        }

        rig.hoverAmount = THREE.MathUtils.damp(rig.hoverAmount, isHovered ? 1 : 0, 8, delta);
        rig.root.position.x = THREE.MathUtils.damp(rig.root.position.x, rig.targetPos.x, 6, delta);
        rig.root.position.z = THREE.MathUtils.damp(rig.root.position.z, rig.targetPos.z, 6, delta);

        const floatY = isLocked ? 0 : Math.sin(elapsed * 2.1 + idx * 1.4) * 0.085;
        const trembleY = isSelected && (s.isShaking || s.tapStage === 2) ? Math.sin(elapsed * 42) * 0.06 : 0;
        rig.root.position.y = THREE.MathUtils.damp(
          rig.root.position.y,
          rig.targetPos.y + floatY + trembleY,
          9,
          delta
        );

        const curScale = THREE.MathUtils.damp(rig.root.scale.x, rig.targetScale, 7, delta);
        rig.root.scale.setScalar(curScale);

        // Smooth rotation + tremble shake
        const trembleZ = isSelected && (s.isShaking || s.tapStage === 2) ? Math.sin(elapsed * 48) * 0.1 : 0;
        const baseRotY = isSelected
          ? Math.sin(elapsed * 0.75) * 0.25 + pointerNormX * 0.35 + dragAngle
          : (idx - 1) * -0.28 + Math.sin(elapsed * 0.6 + idx) * 0.12 + pointerNormX * 0.15;
        rig.root.rotation.y = THREE.MathUtils.damp(rig.root.rotation.y, baseRotY, 6, delta);
        rig.root.rotation.x = THREE.MathUtils.damp(rig.root.rotation.x, pointerNormY * 0.08, 6, delta);
        rig.root.rotation.z = trembleZ;

        // Locked Frosty Chain state
        rig.chainGroup.visible = isLocked;
        rig.boxMat.emissiveIntensity = isLocked
          ? 0
          : s.vipUnlocked && (isSelected || !s.selectedBox)
            ? 0.26 + Math.sin(elapsed * 3.5) * 0.08
            : 0.08 + rig.hoverAmount * 0.14;

        // Lid & Ribbon choreography for active box
        if (isSelected && s.tapStage >= 3) {
          rig.burstAge += delta;
          rig.lidGroup.position.x += rig.lidBurstVel.x * delta;
          rig.lidGroup.position.y += rig.lidBurstVel.y * delta;
          rig.lidGroup.position.z += rig.lidBurstVel.z * delta;
          rig.lidGroup.rotation.x += delta * 2.8;
          rig.lidGroup.rotation.z -= delta * 3.2;

          rig.starCore.position.y = THREE.MathUtils.damp(rig.starCore.position.y, 2.35, 5, delta);
          rig.starCore.rotation.y += delta * 3.4;
          rig.starCore.scale.setScalar(THREE.MathUtils.damp(rig.starCore.scale.x, 1.85, 5, delta));

          (rig.lightCone.material as THREE.MeshBasicMaterial).opacity = 0.85;
          rig.lightCone.scale.setScalar(1.38);
        } else {
          rig.burstAge = 0;
          const bh = rig.boxHeight;
          const targetLidY =
            isSelected && s.tapStage === 2
              ? bh + 0.38
              : isSelected
                ? bh + 0.14
                : bh + 0.06 + Math.sin(elapsed * 2.5 + idx) * 0.02;
          const targetLidRot = isSelected && s.tapStage === 2 ? -0.26 : -0.05;
          rig.lidGroup.position.x = THREE.MathUtils.damp(rig.lidGroup.position.x, 0, 8, delta);
          rig.lidGroup.position.y = THREE.MathUtils.damp(rig.lidGroup.position.y, targetLidY, 8, delta);
          rig.lidGroup.position.z = THREE.MathUtils.damp(rig.lidGroup.position.z, 0, 8, delta);
          rig.lidGroup.rotation.z = THREE.MathUtils.damp(rig.lidGroup.rotation.z, targetLidRot, 8, delta);
          rig.lidGroup.rotation.x = THREE.MathUtils.damp(rig.lidGroup.rotation.x, 0, 8, delta);

          // Ribbon flies off gracefully on Tap 1!
          const ribbonOff = isSelected && s.tapStage >= 1;
          rig.ribbonBodyGroup.position.y = THREE.MathUtils.damp(
            rig.ribbonBodyGroup.position.y,
            ribbonOff ? 2.6 : 0,
            5,
            delta
          );
          rig.ribbonBodyGroup.rotation.y = THREE.MathUtils.damp(
            rig.ribbonBodyGroup.rotation.y,
            ribbonOff ? 3.2 : 0,
            4,
            delta
          );
          rig.ribbonBodyGroup.scale.setScalar(
            THREE.MathUtils.damp(rig.ribbonBodyGroup.scale.x, ribbonOff ? 0.001 : 1, 6, delta)
          );
          rig.ribbonLidGroup.scale.setScalar(
            THREE.MathUtils.damp(rig.ribbonLidGroup.scale.x, ribbonOff ? 0.001 : 1, 6, delta)
          );

          // Hidden glowing star peeks up on Tap 2
          rig.starCore.position.y = THREE.MathUtils.damp(
            rig.starCore.position.y,
            isSelected && s.tapStage === 2 ? bh + 0.25 : bh * 0.56,
            6,
            delta
          );
          rig.starCore.rotation.y += delta * 1.4;
          rig.starCore.scale.setScalar(isSelected && s.tapStage === 2 ? 1.05 : 0.45);

          // Volumetric light beam pulse
          const beamMat = rig.lightCone.material as THREE.MeshBasicMaterial;
          const beamTarget = isLocked ? 0 : isSelected && s.tapStage === 2 ? 0.68 : isSelected ? 0.42 : 0.22;
          beamMat.opacity = THREE.MathUtils.damp(beamMat.opacity, beamTarget + Math.sin(elapsed * 3 + idx) * 0.06, 6, delta);
          rig.lightCone.scale.set(1, isSelected && s.tapStage === 2 ? 1.3 : 1.0, 1);
        }

        // Magic ring rotations
        rig.runeRing.rotation.z += delta * 0.55;
        rig.runeRingInner.rotation.z -= delta * 0.75;
        (rig.runeRing.material as THREE.MeshBasicMaterial).opacity = isLocked ? 0.08 : isSelected ? 0.68 : 0.34;
        (rig.runeRingInner.material as THREE.MeshBasicMaterial).opacity = isLocked ? 0.05 : isSelected ? 0.48 : 0.2;

        // Rising 3D fireflies
        const posAttr = rig.fireflies.geometry.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const base = rig.fireflyBase;
        rig.fireflies.visible = !isLocked;
        if (!isLocked) {
          for (let i = 0; i < arr.length / 3; i++) {
            const ang = base[i * 3] + elapsed * 0.65;
            const r = base[i * 3 + 2] * (isSelected && s.tapStage >= 2 ? 1.25 : 0.9);
            const h = rig.boxHeight + ((elapsed * 0.85 + base[i * 3 + 1]) % 2.1);
            arr[i * 3] = Math.cos(ang) * r;
            arr[i * 3 + 1] = h;
            arr[i * 3 + 2] = Math.sin(ang) * r;
          }
          posAttr.needsUpdate = true;
        }
      });

      // Keep module helper referenced cleanly without lint noise
      _vec3.set(0, 0.88, 0);
      camera.lookAt(_vec3);

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="relative w-full h-[240px] sm:h-[300px] md:h-[360px] touch-none select-none"
      aria-label="صحنه سه‌بعدی جعبه‌های جادویی بابانوئل"
    />
  );
}
