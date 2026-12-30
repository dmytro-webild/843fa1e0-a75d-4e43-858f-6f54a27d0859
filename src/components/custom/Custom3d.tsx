/* eslint-disable */
import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';

const GROUND_Y = 0.28;
const WALL_BASE_Y = 0.44;
const WALL_H = 1.35;
const EAVE_Y = WALL_BASE_Y + WALL_H; // 1.79
const UV_SCALE = 1.35;

function createWorldUVBox(
  width: number,
  height: number,
  depth: number,
  scale = UV_SCALE
): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(width, height, depth);
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));

    if (nx > 0.5) {
      uv.setXY(i, (z + depth / 2) * scale, (y + height / 2) * scale);
    } else if (ny > 0.5) {
      uv.setXY(i, (x + width / 2) * scale, (z + depth / 2) * scale);
    } else {
      uv.setXY(i, (x + width / 2) * scale, (y + height / 2) * scale);
    }
  }
  uv.needsUpdate = true;
  return geo;
}

function createGablePrism(
  width: number,
  height: number,
  depth: number,
  scale = UV_SCALE,
  vOffset = 0
): THREE.BufferGeometry {
  const hw = width / 2;
  const hd = depth / 2;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];

  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    n: [number, number, number],
    uva: [number, number],
    uvb: [number, number],
    uvc: [number, number]
  ) => {
    positions.push(...a, ...b, ...c);
    normals.push(...n, ...n, ...n);
    uvs.push(...uva, ...uvb, ...uvc);
  };

  // Front triangle (+Z)
  pushTri(
    [-hw, 0, hd],
    [hw, 0, hd],
    [0, height, hd],
    [0, 0, 1],
    [0, vOffset],
    [width * scale, vOffset],
    [hw * scale, vOffset + height * scale]
  );

  // Back triangle (-Z)
  pushTri(
    [hw, 0, -hd],
    [-hw, 0, -hd],
    [0, height, -hd],
    [0, 0, -1],
    [0, vOffset],
    [width * scale, vOffset],
    [hw * scale, vOffset + height * scale]
  );

  // Left slope
  const slopeLen = Math.hypot(hw, height);
  const lnx = -height / slopeLen;
  const lny = hw / slopeLen;
  pushTri(
    [-hw, 0, -hd],
    [-hw, 0, hd],
    [0, height, hd],
    [lnx, lny, 0],
    [0, 0],
    [depth * scale, 0],
    [depth * scale, slopeLen * scale]
  );
  pushTri(
    [-hw, 0, -hd],
    [0, height, hd],
    [0, height, -hd],
    [lnx, lny, 0],
    [0, 0],
    [depth * scale, slopeLen * scale],
    [0, slopeLen * scale]
  );

  // Right slope
  const rnx = height / slopeLen;
  const rny = hw / slopeLen;
  pushTri(
    [hw, 0, hd],
    [hw, 0, -hd],
    [0, height, -hd],
    [rnx, rny, 0],
    [0, 0],
    [depth * scale, 0],
    [depth * scale, slopeLen * scale]
  );
  pushTri(
    [hw, 0, hd],
    [0, height, -hd],
    [0, height, hd],
    [rnx, rny, 0],
    [0, 0],
    [depth * scale, slopeLen * scale],
    [0, slopeLen * scale]
  );

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  srgb = true,
  repeatX = 1,
  repeatY = 1
): THREE.Texture {
  if (typeof document === 'undefined') {
    const fallback = new THREE.DataTexture(new Uint8Array([220, 220, 220, 255]), 1, 1);
    fallback.needsUpdate = true;
    return fallback;
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface RoofSlopeProps {
  ridgeLength: number;
  run: number;
  rise: number;
  shingleMat: THREE.Material;
  trimMat: THREE.Material;
  flip?: boolean;
}

function RoofSlope({
  ridgeLength,
  run,
  rise,
  shingleMat,
  trimMat,
  flip = false,
}: RoofSlopeProps) {
  const theta = Math.atan2(rise, run);
  const slopeLen = Math.hypot(run, rise);
  const deckT = 0.055;
  const shingleT = 0.036;

  const { deckGeo, shingleGeo } = useMemo(() => {
    return {
      deckGeo: createWorldUVBox(ridgeLength, deckT, slopeLen, 1.4),
      shingleGeo: createWorldUVBox(ridgeLength + 0.02, shingleT, slopeLen + 0.02, 1.9),
    };
  }, [ridgeLength, slopeLen]);

  useEffect(() => {
    return () => {
      deckGeo.dispose();
      shingleGeo.dispose();
    };
  }, [deckGeo, shingleGeo]);

  return (
    <group rotation={[0, flip ? Math.PI : 0, 0]}>
      <group rotation={[theta, 0, 0]}>
        <mesh
          geometry={deckGeo}
          material={trimMat}
          position={[0, deckT / 2, slopeLen / 2]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={shingleGeo}
          material={shingleMat}
          position={[0, deckT + shingleT / 2, slopeLen / 2 + 0.005]}
          castShadow
          receiveShadow
        />
      </group>
    </group>
  );
}

interface WindowUnitProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  width: number;
  height: number;
  panesX?: number;
  panesY?: number;
  withShutters?: boolean;
  trimMat: THREE.Material;
  glassMat: THREE.Material;
  shutterMat: THREE.Material;
  backingMat: THREE.Material;
}

function WindowUnit({
  position,
  rotation = [0, 0, 0],
  width,
  height,
  panesX = 2,
  panesY = 2,
  withShutters = true,
  trimMat,
  glassMat,
  shutterMat,
  backingMat,
}: WindowUnitProps) {
  const frameT = 0.042;
  const depth = 0.06;
  const innerW = width - frameT * 2;
  const innerH = height - frameT * 2;
  const shutterW = Math.min(0.145, width * 0.28);

  const vBars: number[] = [];
  for (let i = 1; i < panesX; i++) {
    vBars.push(-innerW / 2 + (innerW * i) / panesX);
  }
  const hBars: number[] = [];
  for (let j = 1; j < panesY; j++) {
    hBars.push(-innerH / 2 + (innerH * j) / panesY);
  }

  return (
    <group position={position} rotation={rotation}>
      {/* Warm interior backing */}
      <mesh position={[0, 0, 0.006]} material={backingMat}>
        <planeGeometry args={[innerW, innerH]} />
      </mesh>

      {/* Reflective architectural glass */}
      <mesh position={[0, 0, 0.016]} material={glassMat}>
        <boxGeometry args={[innerW, innerH, 0.012]} />
      </mesh>

      {/* Top header & bottom sill */}
      <mesh position={[0, height / 2 + 0.018, 0.025]} material={trimMat} castShadow>
        <boxGeometry args={[width + 0.07, 0.052, depth + 0.025]} />
      </mesh>
      <mesh position={[0, -height / 2 - 0.014, 0.032]} material={trimMat} castShadow>
        <boxGeometry args={[width + 0.08, 0.042, depth + 0.04]} />
      </mesh>

      {/* Left & right jambs */}
      <mesh position={[-width / 2 + frameT / 2, 0, 0.02]} material={trimMat} castShadow>
        <boxGeometry args={[frameT, height, depth]} />
      </mesh>
      <mesh position={[width / 2 - frameT / 2, 0, 0.02]} material={trimMat} castShadow>
        <boxGeometry args={[frameT, height, depth]} />
      </mesh>

      {/* Mullions */}
      {vBars.map((x, idx) => (
        <mesh key={`v-${idx}`} position={[x, 0, 0.026]} material={trimMat}>
          <boxGeometry args={[0.018, innerH, 0.02]} />
        </mesh>
      ))}
      {hBars.map((y, idx) => (
        <mesh key={`h-${idx}`} position={[0, y, 0.026]} material={trimMat}>
          <boxGeometry args={[innerW, 0.02, 0.02]} />
        </mesh>
      ))}

      {/* Louvered shutters */}
      {withShutters && (
        <>
          <mesh
            position={[-width / 2 - shutterW / 2 - 0.022, 0, 0.018]}
            material={shutterMat}
            castShadow
          >
            <boxGeometry args={[shutterW, height + 0.01, 0.028]} />
          </mesh>
          <mesh
            position={[width / 2 + shutterW / 2 + 0.022, 0, 0.018]}
            material={shutterMat}
            castShadow
          >
            <boxGeometry args={[shutterW, height + 0.01, 0.028]} />
          </mesh>
        </>
      )}
    </group>
  );
}

export function Custom3d() {
  const textures = useMemo(() => {
    // 1. Horizontal Clapboard Siding
    const sidingColor = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#e7e2d7';
      ctx.fillRect(0, 0, w, h);
      const planks = 8;
      const ph = h / planks;
      for (let i = 0; i < planks; i++) {
        const y = i * ph;
        const grad = ctx.createLinearGradient(0, y, 0, y + ph);
        grad.addColorStop(0, '#ded8cb');
        grad.addColorStop(0.18, '#eae5da');
        grad.addColorStop(0.88, '#e4dfd3');
        grad.addColorStop(1, '#bfb8a9');
        ctx.fillStyle = grad;
        ctx.fillRect(0, y, w, ph);

        ctx.fillStyle = 'rgba(95, 88, 76, 0.28)';
        ctx.fillRect(0, y + ph - 3, w, 3);
      }
      for (let n = 0; n < 1800; n++) {
        const rx = (n * 73) % w;
        const ry = (n * 137) % h;
        ctx.fillStyle = n % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(80,75,65,0.04)';
        ctx.fillRect(rx, ry, 18, 1.5);
      }
    });

    const sidingBump = makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        const planks = 8;
        const ph = h / planks;
        for (let i = 0; i < planks; i++) {
          const y = i * ph;
          const grad = ctx.createLinearGradient(0, y, 0, y + ph);
          grad.addColorStop(0, '#707070');
          grad.addColorStop(0.9, '#e8e8e8');
          grad.addColorStop(1, '#303030');
          ctx.fillStyle = grad;
          ctx.fillRect(0, y, w, ph);
        }
      },
      false
    );

    // 2. Architectural Charcoal Shingles
    const shingleColor = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#2d333b';
      ctx.fillRect(0, 0, w, h);
      const rows = 10;
      const cols = 6;
      const rh = h / rows;
      const cw = w / cols;
      const shades = ['#2c3138', '#343a42', '#3b414a', '#272c33', '#373e47'];

      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + offset;
          const y = r * rh;
          ctx.fillStyle = shades[Math.abs(r * 7 + c * 3) % shades.length];
          ctx.fillRect(x + 1.5, y + 1.5, cw - 3, rh - 3);

          ctx.fillStyle = 'rgba(15, 18, 22, 0.45)';
          ctx.fillRect(x, y + rh - 3.5, cw, 3.5);
        }
      }
      for (let i = 0; i < 3500; i++) {
        const gx = (i * 97) % w;
        const gy = (i * 193) % h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
        ctx.fillRect(gx, gy, 2, 2);
      }
    });

    // 3. Heritage Red Brick
    const brickColor = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#c8c1b4';
      ctx.fillRect(0, 0, w, h);
      const rows = 12;
      const cols = 6;
      const rh = h / rows;
      const cw = w / cols;
      const tones = ['#8d4231', '#7f392a', '#9c4b38', '#743426', '#934736'];

      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + offset;
          const y = r * rh;
          ctx.fillStyle = tones[Math.abs(r * 5 + c * 11) % tones.length];
          ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
        }
      }
    });

    // 4. Cut Ashlar Stone Foundation & Walkway
    const stoneColor = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#9c968b';
      ctx.fillRect(0, 0, w, h);
      const rows = 6;
      const cols = 4;
      const rh = h / rows;
      const cw = w / cols;
      const stones = ['#b8b2a6', '#aba599', '#c4beb2', '#a19b90'];

      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          ctx.fillStyle = stones[Math.abs(r * 3 + c * 7) % stones.length];
          ctx.fillRect(c * cw + offset + 4, r * rh + 4, cw - 8, rh - 8);
        }
      }
    });

    // 5.Manicured Lawn Turf
    const lawnColor = makeCanvasTexture(
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#4e7d3e';
        ctx.fillRect(0, 0, w, h);
        const greens = ['#467337', '#568844', '#5e914b', '#3f6931'];
        for (let i = 0; i < 6000; i++) {
          ctx.fillStyle = greens[i % greens.length];
          const x = (i * 83) % w;
          const y = (i * 149) % h;
          ctx.fillRect(x, y, 3, 5);
        }
      },
      true,
      4,
      4
    );

    // 6. Real Estate "SOLD" Main Plaque
    const soldPlaque = makeCanvasTexture(512, 340, (ctx, w, h) => {
      ctx.fillStyle = '#f8f7f3';
      ctx.fillRect(0, 0, w, h);

      // Crimson interior panel
      ctx.fillStyle = '#b41f1f';
      ctx.fillRect(16, 16, w - 32, h - 32);

      // Crisp inner gold/white pinstripe border
      ctx.strokeStyle = '#f5e6c8';
      ctx.lineWidth = 5;
      ctx.strokeRect(28, 28, w - 56, h - 56);

      // Bold "SOLD" typography
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 132px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SOLD', w / 2, h / 2 + 6);
    });
    soldPlaque.wrapS = THREE.ClampToEdgeWrapping;
    soldPlaque.wrapT = THREE.ClampToEdgeWrapping;

    // 7. Top Rider "FAST CASH" Plaque
    const riderPlaque = makeCanvasTexture(512, 140, (ctx, w, h) => {
      ctx.fillStyle = '#1b2b3a';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#d8b467';
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, w - 20, h - 20);

      ctx.fillStyle = '#f7e5b7';
      ctx.font = '800 66px Arial, Helvetica, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FAST CASH', w / 2, h / 2 + 3);
    });
    riderPlaque.wrapS = THREE.ClampToEdgeWrapping;
    riderPlaque.wrapT = THREE.ClampToEdgeWrapping;

    return {
      sidingColor,
      sidingBump,
      shingleColor,
      brickColor,
      stoneColor,
      lawnColor,
      soldPlaque,
      riderPlaque,
    };
  }, []);

  const materials = useMemo(() => {
    return {
      plinthWalnut: new THREE.MeshPhysicalMaterial({
        name: 'parcel_plinth_walnut',
        color: '#231f1c',
        roughness: 0.35,
        metalness: 0.08,
        clearcoat: 0.35,
        clearcoatRoughness: 0.25,
      }),
      plinthRimGold: new THREE.MeshStandardMaterial({
        name: 'parcel_plinth_brass_inlay',
        color: '#c6a15b',
        roughness: 0.28,
        metalness: 0.85,
      }),
      lawn: new THREE.MeshStandardMaterial({
        name: 'front_yard_lawn_turf',
        map: textures.lawnColor,
        roughness: 0.92,
        metalness: 0.0,
      }),
      mulch: new THREE.MeshStandardMaterial({
        name: 'garden_bed_mulch',
        color: '#3b291e',
        roughness: 0.95,
      }),
      stone: new THREE.MeshStandardMaterial({
        name: 'foundation_ashlar_stone',
        map: textures.stoneColor,
        roughness: 0.82,
      }),
      paverStone: new THREE.MeshStandardMaterial({
        name: 'walkway_flagstone_pavers',
        color: '#b8b2a6',
        roughness: 0.76,
      }),
      siding: new THREE.MeshStandardMaterial({
        name: 'house_clapboard_siding',
        map: textures.sidingColor,
        bumpMap: textures.sidingBump,
        bumpScale: 0.015,
        roughness: 0.65,
      }),
      trimWhite: new THREE.MeshStandardMaterial({
        name: 'architectural_white_trim',
        color: '#f5f3ee',
        roughness: 0.42,
      }),
      shingles: new THREE.MeshStandardMaterial({
        name: 'roof_charcoal_shingles',
        map: textures.shingleColor,
        bumpMap: textures.shingleColor,
        bumpScale: 0.02,
        roughness: 0.78,
      }),
      brick: new THREE.MeshStandardMaterial({
        name: 'heritage_red_brick',
        map: textures.brickColor,
        bumpMap: textures.brickColor,
        bumpScale: 0.018,
        roughness: 0.82,
      }),
      terracotta: new THREE.MeshStandardMaterial({
        name: 'chimney_terracotta_pot',
        color: '#b55638',
        roughness: 0.68,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        name: 'window_architectural_glass',
        color: '#213647',
        roughness: 0.1,
        metalness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
      windowBacking: new THREE.MeshStandardMaterial({
        name: 'window_warm_interior_glow',
        color: '#f3d9a4',
        emissive: '#e6b15c',
        emissiveIntensity: 0.22,
        roughness: 0.9,
      }),
      shutters: new THREE.MeshStandardMaterial({
        name: 'window_navy_shutters',
        color: '#1e2f40',
        roughness: 0.5,
      }),
      mahoganyDoor: new THREE.MeshPhysicalMaterial({
        name: 'front_door_mahogany_wood',
        color: '#5c2818',
        roughness: 0.36,
        clearcoat: 0.45,
        clearcoatRoughness: 0.2,
      }),
      brass: new THREE.MeshStandardMaterial({
        name: 'door_hardware_polished_brass',
        color: '#d9b15f',
        roughness: 0.22,
        metalness: 0.9,
      }),
      lanternGlow: new THREE.MeshStandardMaterial({
        name: 'porch_sconce_warm_bulb',
        color: '#fff1cc',
        emissive: '#ffc966',
        emissiveIntensity: 0.7,
        roughness: 0.3,
      }),
      wroughtIron: new THREE.MeshStandardMaterial({
        name: 'sign_hardware_wrought_iron',
        color: '#202326',
        roughness: 0.45,
        metalness: 0.75,
      }),
      doormat: new THREE.MeshStandardMaterial({
        name: 'porch_coir_doormat',
        color: '#8c6642',
        roughness: 0.95,
      }),
      foliageDark: new THREE.MeshStandardMaterial({
        name: 'boxwood_hedge_foliage',
        color: '#345e2b',
        roughness: 0.85,
      }),
      foliageLight: new THREE.MeshStandardMaterial({
        name: 'ornamental_tree_canopy',
        color: '#487838',
        roughness: 0.84,
      }),
      treeTrunk: new THREE.MeshStandardMaterial({
        name: 'tree_bark_trunk',
        color: '#594433',
        roughness: 0.9,
      }),
      soldFace: new THREE.MeshStandardMaterial({
        name: 'real_estate_sold_sign_face',
        map: textures.soldPlaque,
        roughness: 0.38,
      }),
      riderFace: new THREE.MeshStandardMaterial({
        name: 'real_estate_cash_rider_face',
        map: textures.riderPlaque,
        roughness: 0.38,
      }),
    };
  }, [textures]);

  const geometries = useMemo(() => {
    return {
      mainFoundation: createWorldUVBox(3.34, 0.18, 1.84, 1.6),
      frontWingFoundation: createWorldUVBox(1.34, 0.18, 1.64, 1.6),
      porchFoundation: createWorldUVBox(1.88, 0.16, 0.72, 1.6),

      mainWalls: createWorldUVBox(3.3, WALL_H, 1.8, UV_SCALE),
      mainGable: createGablePrism(1.8, 0.85, 3.3, UV_SCALE, WALL_H * UV_SCALE),

      frontWainscot: createWorldUVBox(1.32, 0.38, 1.62, 1.5),
      frontUpperWalls: createWorldUVBox(1.3, WALL_H - 0.4, 1.6, UV_SCALE),
      frontGable: createGablePrism(1.3, 0.614, 1.6, UV_SCALE, WALL_H * UV_SCALE),

      dormerWalls: createWorldUVBox(0.58, 0.42, 0.52, UV_SCALE),
      dormerGable: createGablePrism(0.58, 0.23, 0.52, UV_SCALE),

      chimneyBase: createWorldUVBox(0.24, 1.32, 0.54, 1.6),
      chimneyShaft: createWorldUVBox(0.2, 1.25, 0.42, 1.6),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
      Object.values(materials).forEach((m) => m.dispose());
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [textures, materials, geometries]);

  const porchColumnX = [-0.08, 0.7, 1.48];
  const frontBalusters: number[] = [];
  for (let x = 0.79; x <= 1.39; x += 0.085) {
    frontBalusters.push(x);
  }
  const sideBalusters: number[] = [];
  for (let z = 0.53; z <= 0.97; z += 0.088) {
    sideBalusters.push(z);
  }

  return (
    <group name="nationwide_real_estate_property_diorama">
      {/* ================= ARCHITECTURAL PARCEL PLINTH ================= */}
      <group name="parcel_base">
        <mesh position={[0, 0.045, 0]} material={materials.plinthWalnut} receiveShadow>
          <boxGeometry args={[4.54, 0.09, 4.04]} />
        </mesh>
        <mesh position={[0, 0.096, 0]} material={materials.plinthRimGold}>
          <boxGeometry args={[4.44, 0.016, 3.94]} />
        </mesh>
        <mesh position={[0, 0.145, 0]} material={materials.plinthWalnut} receiveShadow>
          <boxGeometry args={[4.38, 0.09, 3.88]} />
        </mesh>
        <mesh position={[0, 0.235, 0]} material={materials.lawn} receiveShadow>
          <boxGeometry args={[4.24, 0.09, 3.74]} />
        </mesh>
      </group>

      {/* ================= STONE FOUNDATIONS & PORCH DECK ================= */}
      <group name="foundations">
        <mesh
          geometry={geometries.mainFoundation}
          material={materials.stone}
          position={[-0.05, 0.35, -0.45]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={geometries.frontWingFoundation}
          material={materials.stone}
          position={[-0.9, 0.35, 0.35]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={geometries.porchFoundation}
          material={materials.stone}
          position={[0.68, 0.35, 0.8]}
          castShadow
          receiveShadow
        />
        {/* Bluestone Porch Floor Slab */}
        <mesh
          position={[0.68, 0.445, 0.81]}
          material={materials.paverStone}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1.92, 0.032, 0.75]} />
        </mesh>

        {/* Front Porch Steps aligned with Front Door (x = 0.31) */}
        <mesh
          position={[0.31, 0.38, 1.25]}
          material={materials.paverStone}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.68, 0.1, 0.22]} />
        </mesh>
        <mesh
          position={[0.31, 0.32, 1.42]}
          material={materials.paverStone}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.74, 0.08, 0.24]} />
        </mesh>

        {/* Flagstone Front Walkway */}
        {[
          [0.31, 1.63, 0.62, 0.16],
          [0.29, 1.81, 0.6, 0.15],
          [0.27, 1.99, 0.62, 0.15],
        ].map(([px, pz, pw, pd], idx) => (
          <mesh
            key={`paver-${idx}`}
            position={[px, GROUND_Y + 0.012, pz]}
            material={materials.paverStone}
            receiveShadow
          >
            <boxGeometry args={[pw, 0.025, pd]} />
          </mesh>
        ))}

        {/* Back Patio Stone Slab */}
        <mesh
          position={[0.45, GROUND_Y + 0.05, -1.6]}
          material={materials.paverStone}
          receiveShadow
        >
          <boxGeometry args={[1.15, 0.1, 0.52]} />
        </mesh>
      </group>

      {/* ================= MAIN HOUSE VOLUME ================= */}
      <group name="main_house_wing">
        <mesh
          geometry={geometries.mainWalls}
          material={materials.siding}
          position={[-0.05, WALL_BASE_Y + WALL_H / 2, -0.45]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={geometries.mainGable}
          material={materials.siding}
          position={[-0.05, EAVE_Y, -0.45]}
          rotation={[0, Math.PI / 2, 0]}
          castShadow
          receiveShadow
        />

        {/* White Corner Trim Pilasters */}
        {[
          [-1.68, -1.33],
          [1.58, -1.33],
          [-1.68, 0.43],
          [1.58, 0.43],
        ].map(([cx, cz], idx) => (
          <mesh
            key={`main-corner-${idx}`}
            position={[cx, WALL_BASE_Y + WALL_H / 2, cz]}
            material={materials.trimWhite}
            castShadow
          >
            <boxGeometry args={[0.065, WALL_H, 0.065]} />
          </mesh>
        ))}

        {/* Main Roof Assembly */}
        <group position={[-0.05, 2.64, -0.45]}>
          <RoofSlope
            ridgeLength={3.54}
            run={1.04}
            rise={0.982}
            shingleMat={materials.shingles}
            trimMat={materials.trimWhite}
          />
          <RoofSlope
            ridgeLength={3.54}
            run={1.04}
            rise={0.982}
            shingleMat={materials.shingles}
            trimMat={materials.trimWhite}
            flip
          />
          {/* Ridge Cap */}
          <mesh position={[0, 0.095, 0]} material={materials.shingles} castShadow>
            <boxGeometry args={[3.56, 0.055, 0.14]} />
          </mesh>
        </group>
      </group>

      {/* ================= PROJECTING FRONT GABLE WING ================= */}
      <group name="front_gable_wing">
        {/* Lower Heritage Brick Wainscot + Limestone Sill */}
        <mesh
          geometry={geometries.frontWainscot}
          material={materials.brick}
          position={[-0.9, WALL_BASE_Y + 0.19, 0.35]}
          castShadow
          receiveShadow
        />
        <mesh
          position={[-0.9, WALL_BASE_Y + 0.395, 0.35]}
          material={materials.paverStone}
          castShadow
        >
          <boxGeometry args={[1.36, 0.032, 1.66]} />
        </mesh>

        {/* Upper Clapboard Wall & Gable */}
        <mesh
          geometry={geometries.frontUpperWalls}
          material={materials.siding}
          position={[-0.9, WALL_BASE_Y + 0.4 + (WALL_H - 0.4) / 2, 0.35]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={geometries.frontGable}
          material={materials.siding}
          position={[-0.9, EAVE_Y, 0.35]}
          castShadow
          receiveShadow
        />

        {/* Front Wing Corner Trim Pilasters */}
        {[
          [-1.53, 1.13],
          [-0.27, 1.13],
        ].map(([cx, cz], idx) => (
          <mesh
            key={`wing-corner-${idx}`}
            position={[cx, WALL_BASE_Y + 0.4 + (WALL_H - 0.4) / 2, cz]}
            material={materials.trimWhite}
            castShadow
          >
            <boxGeometry args={[0.062, WALL_H - 0.4, 0.062]} />
          </mesh>
        ))}

        {/* Decorative Louvered Gable Vent */}
        <group position={[-0.9, 2.04, 1.155]}>
          <mesh material={materials.trimWhite} castShadow>
            <boxGeometry args={[0.24, 0.28, 0.035]} />
          </mesh>
          <mesh position={[0, 0, 0.012]} material={materials.shutters}>
            <boxGeometry args={[0.17, 0.21, 0.02]} />
          </mesh>
        </group>

        {/* Front Gable Roof Slopes */}
        <group position={[-0.9, 2.404, 0.41]} rotation={[0, Math.PI / 2, 0]}>
          <RoofSlope
            ridgeLength={1.72}
            run={0.78}
            rise={0.737}
            shingleMat={materials.shingles}
            trimMat={materials.trimWhite}
          />
          <RoofSlope
            ridgeLength={1.72}
            run={0.78}
            rise={0.737}
            shingleMat={materials.shingles}
            trimMat={materials.trimWhite}
            flip
          />
          <mesh position={[0, 0.095, 0]} material={materials.shingles} castShadow>
            <boxGeometry args={[1.74, 0.052, 0.13]} />
          </mesh>
        </group>
      </group>

      {/* ================= UPPER ROOF DORMER ================= */}
      <group name="upper_roof_dormer">
        <mesh
          geometry={geometries.dormerWalls}
          material={materials.siding}
          position={[0.75, 2.18, -0.08]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={geometries.dormerGable}
          material={materials.siding}
          position={[0.75, 2.39, -0.08]}
          castShadow
          receiveShadow
        />
        <group position={[0.75, 2.62, -0.06]} rotation={[0, Math.PI / 2, 0]}>
          <RoofSlope
            ridgeLength={0.68}
            run={0.36}
            rise={0.28}
            shingleMat={materials.shingles}
            trimMat={materials.trimWhite}
          />
          <RoofSlope
            ridgeLength={0.68}
            run={0.36}
            rise={0.28}
            shingleMat={materials.shingles}
            trimMat={materials.trimWhite}
            flip
          />
          <mesh position={[0, 0.092, 0]} material={materials.shingles} castShadow>
            <boxGeometry args={[0.7, 0.045, 0.1]} />
          </mesh>
        </group>
        <WindowUnit
          position={[0.75, 2.2, 0.18]}
          width={0.3}
          height={0.27}
          panesX={2}
          panesY={2}
          withShutters={false}
          trimMat={materials.trimWhite}
          glassMat={materials.glass}
          shutterMat={materials.shutters}
          backingMat={materials.windowBacking}
        />
      </group>

      {/* ================= COVERED FRONT PORCH ================= */}
      <group name="covered_front_porch">
        {/* Porch Shed Roof */}
        <group position={[0.69, 1.64, 0.45]}>
          <RoofSlope
            ridgeLength={1.88}
            run={0.73}
            rise={0.22}
            shingleMat={materials.shingles}
            trimMat={materials.trimWhite}
          />
        </group>

        {/* Porch Header Beam */}
        <mesh position={[0.7, 1.41, 1.05]} material={materials.trimWhite} castShadow>
          <boxGeometry args={[1.76, 0.11, 0.12]} />
        </mesh>
        <mesh position={[1.48, 1.48, 0.75]} material={materials.trimWhite} castShadow>
          <boxGeometry args={[0.11, 0.11, 0.62]} />
        </mesh>

        {/* 3 Craftsman Tapered Columns on Brick Pedestals */}
        {porchColumnX.map((cx, idx) => (
          <group key={`col-${idx}`} position={[cx, 0, 1.05]}>
            <mesh position={[0, 0.58, 0]} material={materials.brick} castShadow receiveShadow>
              <boxGeometry args={[0.18, 0.24, 0.18]} />
            </mesh>
            <mesh position={[0, 0.715, 0]} material={materials.paverStone} castShadow>
              <boxGeometry args={[0.21, 0.032, 0.21]} />
            </mesh>
            <mesh
              position={[0, 1.03, 0]}
              rotation={[0, Math.PI / 4, 0]}
              material={materials.trimWhite}
              castShadow
            >
              <cylinderGeometry args={[0.058, 0.075, 0.6, 4]} />
            </mesh>
            <mesh position={[0, 1.34, 0]} material={materials.trimWhite} castShadow>
              <boxGeometry args={[0.145, 0.038, 0.145]} />
            </mesh>
          </group>
        ))}

        {/* Front & Right Porch Balustrade Railings */}
        <mesh position={[1.09, 0.86, 1.05]} material={materials.trimWhite} castShadow>
          <boxGeometry args={[0.74, 0.042, 0.055]} />
        </mesh>
        <mesh position={[1.09, 0.53, 1.05]} material={materials.trimWhite}>
          <boxGeometry args={[0.74, 0.036, 0.048]} />
        </mesh>
        {frontBalusters.map((bx, idx) => (
          <mesh key={`fb-${idx}`} position={[bx, 0.695, 1.05]} material={materials.trimWhite}>
            <boxGeometry args={[0.024, 0.31, 0.024]} />
          </mesh>
        ))}

        <mesh position={[1.48, 0.86, 0.75]} material={materials.trimWhite} castShadow>
          <boxGeometry args={[0.055, 0.042, 0.56]} />
        </mesh>
        <mesh position={[1.48, 0.53, 0.75]} material={materials.trimWhite}>
          <boxGeometry args={[0.048, 0.036, 0.56]} />
        </mesh>
        {sideBalusters.map((bz, idx) => (
          <mesh key={`sb-${idx}`} position={[1.48, 0.695, bz]} material={materials.trimWhite}>
            <boxGeometry args={[0.024, 0.31, 0.024]} />
          </mesh>
        ))}
      </group>

      {/* ================= HERITAGE BRICK CHIMNEY ================= */}
      <group name="brick_chimney">
        <mesh
          geometry={geometries.chimneyBase}
          material={materials.brick}
          position={[1.69, 0.94, -0.45]}
          castShadow
          receiveShadow
        />
        <mesh position={[1.68, 1.62, -0.45]} material={materials.paverStone} castShadow>
          <boxGeometry args={[0.24, 0.045, 0.5]} />
        </mesh>
        <mesh
          geometry={geometries.chimneyShaft}
          material={materials.brick}
          position={[1.67, 2.25, -0.45]}
          castShadow
          receiveShadow
        />
        <mesh position={[1.67, 2.89, -0.45]} material={materials.paverStone} castShadow>
          <boxGeometry args={[0.26, 0.05, 0.48]} />
        </mesh>
        {[-0.55, -0.35].map((pz, idx) => (
          <mesh
            key={`pot-${idx}`}
            position={[1.67, 2.97, pz]}
            material={materials.terracotta}
            castShadow
          >
            <cylinderGeometry args={[0.042, 0.05, 0.12, 16]} />
          </mesh>
        ))}
      </group>

      {/* ================= DOORS, WINDOWS & HARDWARE ================= */}
      <group name="fenestration_and_doors">
        {/* Mahogany Front Entry Door (x = 0.31, z = 0.45) */}
        <group position={[0.31, 0.93, 0.45]}>
          {/* White Casing Surround & Pediment */}
          <mesh position={[0, 0.01, 0.018]} material={materials.trimWhite} castShadow>
            <boxGeometry args={[0.56, 0.96, 0.045]} />
          </mesh>
          <mesh position={[0, 0.51, 0.03]} material={materials.trimWhite} castShadow>
            <boxGeometry args={[0.64, 0.06, 0.07]} />
          </mesh>
          {/* Mahogany Door Leaf */}
          <mesh position={[0, -0.01, 0.032]} material={materials.mahoganyDoor} castShadow>
            <boxGeometry args={[0.45, 0.91, 0.035]} />
          </mesh>
          {/* Upper Door Window Lite */}
          <mesh position={[0, 0.22, 0.046]} material={materials.glass}>
            <boxGeometry args={[0.28, 0.26, 0.014]} />
          </mesh>
          <mesh position={[0, 0.22, 0.054]} material={materials.mahoganyDoor}>
            <boxGeometry args={[0.016, 0.26, 0.01]} />
          </mesh>
          <mesh position={[0, 0.22, 0.054]} material={materials.mahoganyDoor}>
            <boxGeometry args={[0.28, 0.016, 0.01]} />
          </mesh>
          {/* Brass Lockset & Kickplate */}
          <mesh position={[0.16, -0.04, 0.058]} material={materials.brass}>
            <boxGeometry args={[0.028, 0.11, 0.015]} />
          </mesh>
          <mesh position={[0.16, -0.02, 0.075]} material={materials.brass}>
            <sphereGeometry args={[0.018, 14, 14]} />
          </mesh>
          <mesh position={[0, -0.41, 0.052]} material={materials.brass}>
            <boxGeometry args={[0.38, 0.07, 0.008]} />
          </mesh>
        </group>

        {/* Welcome Doormat */}
        <mesh position={[0.31, 0.466, 0.65]} material={materials.doormat} receiveShadow>
          <boxGeometry args={[0.48, 0.014, 0.28]} />
        </mesh>

        {/* Flanking Brass Porch Coach Lanterns */}
        {[0.01, 0.61].map((lx, idx) => (
          <group key={`sconce-${idx}`} position={[lx, 1.12, 0.475]}>
            <mesh material={materials.brass}>
              <boxGeometry args={[0.05, 0.09, 0.018]} />
            </mesh>
            <mesh position={[0, 0.02, 0.045]} material={materials.lanternGlow}>
              <boxGeometry args={[0.055, 0.09, 0.055]} />
            </mesh>
            <mesh position={[0, 0.08, 0.045]} rotation={[0, Math.PI / 4, 0]} material={materials.brass}>
              <coneGeometry args={[0.055, 0.045, 4]} />
            </mesh>
          </group>
        ))}

        {/* Front Porch Parlor Window */}
        <WindowUnit
          position={[1.09, 1.04, 0.45]}
          width={0.54}
          height={0.56}
          panesX={2}
          panesY={2}
          withShutters
          trimMat={materials.trimWhite}
          glassMat={materials.glass}
          shutterMat={materials.shutters}
          backingMat={materials.windowBacking}
        />

        {/* Projecting Front Gable Picture Window */}
        <WindowUnit
          position={[-0.9, 1.15, 1.15]}
          width={0.68}
          height={0.54}
          panesX={3}
          panesY={2}
          withShutters
          trimMat={materials.trimWhite}
          glassMat={materials.glass}
          shutterMat={materials.shutters}
          backingMat={materials.windowBacking}
        />

        {/* Front Wing Left Side Window */}
        <WindowUnit
          position={[-1.55, 1.15, 0.8]}
          rotation={[0, -Math.PI / 2, 0]}
          width={0.36}
          height={0.48}
          panesX={2}
          panesY={2}
          withShutters={false}
          trimMat={materials.trimWhite}
          glassMat={materials.glass}
          shutterMat={materials.shutters}
          backingMat={materials.windowBacking}
        />

        {/* Main Wing Left Gable Wall Windows */}
        <WindowUnit
          position={[-1.7, 1.1, -0.9]}
          rotation={[0, -Math.PI / 2, 0]}
          width={0.44}
          height={0.54}
          withShutters
          trimMat={materials.trimWhite}
          glassMat={materials.glass}
          shutterMat={materials.shutters}
          backingMat={materials.windowBacking}
        />
        <WindowUnit
          position={[-1.7, 1.1, -0.02]}
          rotation={[0, -Math.PI / 2, 0]}
          width={0.44}
          height={0.54}
          withShutters
          trimMat={materials.trimWhite}
          glassMat={materials.glass}
          shutterMat={materials.shutters}
          backingMat={materials.windowBacking}
        />
        <WindowUnit
          position={[-1.7, 2.08, -0.45]}
          rotation={[0, -Math.PI / 2, 0]}
          width={0.36}
          height={0.42}
          withShutters={false}
          trimMat={materials.trimWhite}
          glassMat={materials.glass}
          shutterMat={materials.shutters}
          backingMat={materials.windowBacking}
        />

        {/* Main Wing Right Gable Wall Windows (flanking chimney) */}
        <WindowUnit
          position={[1.6, 1.1, -1.02]}
          rotation={[0, Math.PI / 2, 0]}
          width={0.36}
          height={0.5}
          withShutters={false}
          trimMat={materials.trimWhite}
          glassMat={materials.glass}
          shutterMat={materials.shutters}
          backingMat={materials.windowBacking}
        />
        <WindowUnit
          position={[1.6, 1.1, 0.12]}
          rotation={[0, Math.PI / 2, 0]}
          width={0.36}
          height={0.5}
          withShutters={false}
          trimMat={materials.trimWhite}
          glassMat={materials.glass}
          shutterMat={materials.shutters}
          backingMat={materials.windowBacking}
        />

        {/* Back Wall Patio French Doors & Windows */}
        <WindowUnit
          position={[0.45, 0.92, -1.35]}
          rotation={[0, Math.PI, 0]}
          width={0.72}
          height={0.92}
          panesX={4}
          panesY={3}
          withShutters={false}
          trimMat={materials.trimWhite}
          glassMat={materials.glass}
          shutterMat={materials.shutters}
          backingMat={materials.windowBacking}
        />
        <WindowUnit
          position={[-0.85, 1.1, -1.35]}
          rotation={[0, Math.PI, 0]}
          width={0.62}
          height={0.54}
          panesX={3}
          panesY={2}
          withShutters
          trimMat={materials.trimWhite}
          glassMat={materials.glass}
          shutterMat={materials.shutters}
          backingMat={materials.windowBacking}
        />
        <WindowUnit
          position={[1.22, 1.14, -1.35]}
          rotation={[0, Math.PI, 0]}
          width={0.38}
          height={0.46}
          withShutters={false}
          trimMat={materials.trimWhite}
          glassMat={materials.glass}
          shutterMat={materials.shutters}
          backingMat={materials.windowBacking}
        />
      </group>

      {/* ================= COLONIAL REAL ESTATE "SOLD / FAST CASH" YARD SIGN ================= */}
      <group
        name="real_estate_sold_post_sign"
        position={[-1.42, GROUND_Y, 1.52]}
        rotation={[0, 0.28, 0]}
      >
        {/* Base Collar Molding */}
        <mesh position={[0, 0.08, 0]} material={materials.trimWhite} castShadow>
          <boxGeometry args={[0.14, 0.16, 0.14]} />
        </mesh>
        {/* Main Vertical Colonial Post */}
        <mesh position={[0, 0.62, 0]} material={materials.trimWhite} castShadow>
          <boxGeometry args={[0.095, 1.24, 0.095]} />
        </mesh>
        {/* Post Cap & Finial Ball */}
        <mesh position={[0, 1.255, 0]} material={materials.trimWhite} castShadow>
          <boxGeometry args={[0.135, 0.035, 0.135]} />
        </mesh>
        <mesh position={[0, 1.31, 0]} material={materials.trimWhite} castShadow>
          <sphereGeometry args={[0.045, 18, 18]} />
        </mesh>

        {/* Horizontal Cross-Arm */}
        <mesh position={[0.39, 1.06, 0]} material={materials.trimWhite} castShadow>
          <boxGeometry args={[0.84, 0.08, 0.08]} />
        </mesh>
        <mesh position={[0.82, 1.06, 0]} material={materials.trimWhite} castShadow>
          <boxGeometry args={[0.035, 0.11, 0.11]} />
        </mesh>
        {/* 45-degree Corner Brace */}
        <mesh
          position={[0.13, 0.94, 0]}
          rotation={[0, 0, Math.PI / 4]}
          material={materials.trimWhite}
          castShadow
        >
          <boxGeometry args={[0.24, 0.055, 0.055]} />
        </mesh>

        {/* Top Rider Plaque ("FAST CASH") */}
        <group position={[0.42, 1.175, 0]}>
          <mesh material={materials.trimWhite} castShadow>
            <boxGeometry args={[0.52, 0.145, 0.03]} />
          </mesh>
          <mesh position={[0, 0, 0.016]} material={materials.riderFace}>
            <planeGeometry args={[0.49, 0.125]} />
          </mesh>
          <mesh
            position={[0, 0, -0.016]}
            rotation={[0, Math.PI, 0]}
            material={materials.riderFace}
          >
            <planeGeometry args={[0.49, 0.125]} />
          </mesh>
        </group>

        {/* Wrought-Iron Hanging Rings */}
        {[0.21, 0.63].map((rx, idx) => (
          <mesh
            key={`ring-${idx}`}
            position={[rx, 0.995, 0]}
            rotation={[0, Math.PI / 2, 0]}
            material={materials.wroughtIron}
          >
            <torusGeometry args={[0.026, 0.007, 10, 20]} />
          </mesh>
        ))}

        {/* Hanging Main "SOLD" Sign Board */}
        <group position={[0.42, 0.76, 0]}>
          <mesh material={materials.trimWhite} castShadow>
            <boxGeometry args={[0.66, 0.43, 0.036]} />
          </mesh>
          <mesh position={[0, 0, 0.019]} material={materials.soldFace}>
            <planeGeometry args={[0.63, 0.4]} />
          </mesh>
          <mesh
            position={[0, 0, -0.019]}
            rotation={[0, Math.PI, 0]}
            material={materials.soldFace}
          >
            <planeGeometry args={[0.63, 0.4]} />
          </mesh>
        </group>
      </group>

      {/* ================= LANDSCAPING: MULCH BEDS, HEDGES & TREES ================= */}
      <group name="landscaping">
        {/* Mulch Beds */}
        <mesh position={[-0.9, GROUND_Y + 0.01, 1.32]} material={materials.mulch} receiveShadow>
          <boxGeometry args={[1.38, 0.02, 0.34]} />
        </mesh>
        <mesh position={[1.12, GROUND_Y + 0.01, 1.3]} material={materials.mulch} receiveShadow>
          <boxGeometry args={[0.88, 0.02, 0.32]} />
        </mesh>

        {/* Front Boxwood Shrubs */}
        {[
          [-1.36, 1.33, 0.17],
          [-1.06, 1.34, 0.19],
          [-0.74, 1.34, 0.19],
          [-0.44, 1.33, 0.17],
          [0.82, 1.31, 0.18],
          [1.12, 1.32, 0.2],
          [1.42, 1.31, 0.18],
        ].map(([sx, sz, sr], idx) => (
          <mesh
            key={`shrub-${idx}`}
            position={[sx, GROUND_Y + sr * 0.72, sz]}
            scale={[1.15, 0.85, 1]}
            material={materials.foliageDark}
            castShadow
            receiveShadow
          >
            <dodecahedronGeometry args={[sr, 1]} />
          </mesh>
        ))}

        {/* Front-Right Ornamental Yard Tree */}
        <group position={[1.82, GROUND_Y, 1.15]}>
          <mesh position={[0, 0.35, 0]} material={materials.treeTrunk} castShadow>
            <cylinderGeometry args={[0.045, 0.07, 0.7, 10]} />
          </mesh>
          <mesh position={[0, 0.82, 0]} material={materials.foliageLight} castShadow>
            <dodecahedronGeometry args={[0.38, 1]} />
          </mesh>
          <mesh position={[0.14, 0.98, -0.08]} material={materials.foliageDark} castShadow>
            <dodecahedronGeometry args={[0.26, 1]} />
          </mesh>
          <mesh position={[-0.12, 0.95, 0.1]} material={materials.foliageLight} castShadow>
            <dodecahedronGeometry args={[0.25, 1]} />
          </mesh>
        </group>

        {/* Back-Left Accent Tree */}
        <group position={[-1.8, GROUND_Y, -1.42]}>
          <mesh position={[0, 0.4, 0]} material={materials.treeTrunk} castShadow>
            <cylinderGeometry args={[0.04, 0.065, 0.8, 10]} />
          </mesh>
          <mesh
            position={[0, 0.95, 0]}
            scale={[0.85, 1.35, 0.85]}
            material={materials.foliageDark}
            castShadow
          >
            <dodecahedronGeometry args={[0.34, 1]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default Custom3d;
