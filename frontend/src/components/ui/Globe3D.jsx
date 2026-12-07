import { useEffect, useMemo, useRef, useState } from 'react';

const DEG_TO_RAD = Math.PI / 180;
const TEX_W = 512;
const TEX_H = 256;
const BUF_SIZE = 240;

// Simplified continent polygons [lat, lng] for realistic procedural Earth map
const BIOME_POLYGONS = [
  // North & Central America
  {
    type: 'land',
    pts: [
      [70, -162], [71, -135], [70, -110], [68, -88], [62, -75], [53, -57],
      [46, -60], [43, -70], [35, -75], [29, -81], [25, -80], [29, -85],
      [29, -95], [21, -97], [21, -87], [15, -84], [9, -78], [8, -83],
      [14, -92], [19, -104], [24, -110], [32, -117], [40, -124], [48, -125],
      [58, -138], [60, -150], [65, -168],
    ],
  },
  // Greenland (polar ice)
  {
    type: 'ice',
    pts: [
      [83, -34], [81, -18], [74, -20], [67, -34], [60, -44], [66, -53],
      [74, -57], [79, -68], [82, -52],
    ],
  },
  // Iceland
  {
    type: 'ice',
    pts: [[66, -24], [66, -14], [63.5, -15], [64, -23]],
  },
  // South America
  {
    type: 'land',
    pts: [
      [11, -74], [10, -62], [6, -53], [0, -50], [-6, -35], [-15, -39],
      [-23, -42], [-34, -53], [-42, -64], [-52, -68], [-55, -70], [-46, -75],
      [-33, -72], [-18, -71], [-6, -81], [4, -77],
    ],
  },
  // UK & Ireland
  {
    type: 'land',
    pts: [[58.5, -5], [57, -2], [51, 1.5], [50, -5.5], [55, -6]],
  },
  // Continental Europe
  {
    type: 'land',
    pts: [
      [71, 26], [69, 32], [65, 29], [60, 29], [56, 21], [54, 14], [55, 8],
      [51, 2], [48, -5], [43, -9], [37, -9], [36, -5], [40, 0], [43, 5],
      [44, 12], [40, 18], [38, 24], [41, 29], [46, 32], [48, 39], [55, 38],
      [61, 30], [66, 22], [63, 12], [60, 5], [65, 11],
    ],
  },
  // Scandinavia north edge
  {
    type: 'land',
    pts: [[71, 20], [70, 30], [65, 25], [60, 18], [59, 6], [64, 10]],
  },
  // Africa
  {
    type: 'land',
    pts: [
      [36, -6], [37, 10], [33, 12], [31, 32], [22, 37], [12, 44], [12, 51],
      [2, 45], [-6, 40], [-16, 40], [-26, 33], [-34, 24], [-34, 18],
      [-22, 14], [-8, 13], [4, 9], [5, -8], [15, -17], [24, -16], [32, -9],
    ],
  },
  // Madagascar
  {
    type: 'land',
    pts: [[-12, 49], [-16, 50], [-25, 47], [-25, 44], [-16, 45]],
  },
  // Asia
  {
    type: 'land',
    pts: [
      [72, 60], [75, 102], [72, 135], [69, 170], [65, 178], [58, 162],
      [54, 142], [43, 134], [38, 128], [35, 126], [39, 121], [31, 122],
      [22, 114], [17, 108], [10, 106], [13, 100], [2, 103], [14, 98],
      [22, 91], [15, 80], [8, 77], [20, 72], [25, 66], [26, 56], [13, 45],
      [28, 35], [37, 36], [41, 29], [43, 41], [47, 48], [55, 58],
    ],
  },
  // Japan
  {
    type: 'land',
    pts: [[45, 142], [41, 141], [35, 139], [31, 131], [34, 131], [39, 140]],
  },
  // Australia
  {
    type: 'land',
    pts: [
      [-12, 130], [-12, 136], [-15, 141], [-11, 143], [-20, 149], [-28, 153],
      [-37, 150], [-38, 141], [-34, 135], [-32, 126], [-34, 115], [-22, 114], [-15, 124],
    ],
  },
  // New Zealand
  {
    type: 'land',
    pts: [[-35, 173], [-39, 178], [-46, 168], [-43, 170], [-38, 174]],
  },
  // Antarctica
  {
    type: 'ice',
    pts: [
      [-66, -180], [-69, -120], [-65, -60], [-71, 0], [-67, 70], [-66, 140],
      [-70, 180], [-90, 180], [-90, -180],
    ],
  },
];

// Deterministic value noise for organic landmass & ocean detail
function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function smoothNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function buildEarthTexture() {
  const texCanvas = document.createElement('canvas');
  texCanvas.width = TEX_W;
  texCanvas.height = TEX_H;
  const ctx = texCanvas.getContext('2d');

  // Deep ocean base
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, TEX_H);
  oceanGrad.addColorStop(0, '#071b3d');
  oceanGrad.addColorStop(0.5, '#041129');
  oceanGrad.addColorStop(1, '#071b3d');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Draw continents onto offscreen mask canvas
  const latToY = (lat) => ((90 - lat) / 180) * TEX_H;
  const lngToX = (lng) => ((lng + 180) / 360) * TEX_W;

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = TEX_W;
  maskCanvas.height = TEX_H;
  const mctx = maskCanvas.getContext('2d');

  for (const poly of BIOME_POLYGONS) {
    mctx.beginPath();
    poly.pts.forEach(([lat, lng], idx) => {
      const px = lngToX(lng);
      const py = latToY(lat);
      if (idx === 0) mctx.moveTo(px, py);
      else mctx.lineTo(px, py);
    });
    mctx.closePath();
    mctx.fillStyle = poly.type === 'ice' ? '#ffffff' : '#00ff88';
    mctx.fill();
  }

  const oceanImg = ctx.getImageData(0, 0, TEX_W, TEX_H);
  const maskData = mctx.getImageData(0, 0, TEX_W, TEX_H).data;
  const out = oceanImg.data;

  for (let py = 0; py < TEX_H; py++) {
    const lat = 90 - (py / TEX_H) * 180;
    const absLat = Math.abs(lat);
    for (let px = 0; px < TEX_W; px++) {
      const idx = (py * TEX_W + px) * 4;
      const lng = (px / TEX_W) * 360 - 180;
      const n1 = smoothNoise(px * 0.06, py * 0.06);
      const n2 = smoothNoise(px * 0.16, py * 0.16);
      const fbm = n1 * 0.65 + n2 * 0.35;

      const isIce = maskData[idx] > 200;
      const isLand = maskData[idx + 1] > 100 && !isIce;

      if (isIce || (isLand && absLat > 68 + fbm * 6)) {
        // Polar / Arctic snow cap
        const v = Math.round(212 + fbm * 38);
        out[idx] = v;
        out[idx + 1] = Math.min(255, v + 6);
        out[idx + 2] = Math.min(255, v + 14);
      } else if (isLand) {
        // Biome blend: warm desert belt vs deep forest/indigo-tinted terrain
        const inSaharaOrArabia = lat > 12 && lat < 35 && lng > -15 && lng < 60;
        const inAusOutback = lat < -18 && lat > -32 && lng > 116 && lng < 144;
        const isDesert = inSaharaOrArabia || inAusOutback || (absLat < 32 && fbm > 0.62);

        if (isDesert) {
          out[idx] = Math.round(145 + fbm * 48);
          out[idx + 1] = Math.round(118 + fbm * 38);
          out[idx + 2] = Math.round(82 + fbm * 24);
        } else {
          out[idx] = Math.round(28 + fbm * 36);
          out[idx + 1] = Math.round(74 + fbm * 48);
          out[idx + 2] = Math.round(68 + fbm * 38);
        }
      } else {
        // Deep ocean variation
        out[idx] = Math.round(5 + fbm * 10);
        out[idx + 1] = Math.round(18 + fbm * 22);
        out[idx + 2] = Math.round(48 + fbm * 34);
      }
      out[idx + 3] = 255;
    }
  }

  ctx.putImageData(oceanImg, 0, 0);
  return oceanImg.data;
}

function latLngToUnit(lat, lng) {
  const phi = lat * DEG_TO_RAD;
  const theta = lng * DEG_TO_RAD;
  return {
    x: Math.cos(phi) * Math.sin(theta),
    y: Math.sin(phi),
    z: Math.cos(phi) * Math.cos(theta),
  };
}

function rotatePoint(p, yaw, pitch) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const y2 = p.y * cosP - z1 * sinP;
  const z2 = p.y * sinP + z1 * cosP;

  return { x: x1, y: y2, z: z2 };
}

const AVATAR_TONES = [
  ['#4F46E5', '#818CF8'],
  ['#1E40AF', '#38BDF8'],
  ['#4338CA', '#818CF8'],
  ['#0284C7', '#4F46E5'],
];

function drawStylizedAvatar(ctx, cx, cy, r, label, idx) {
  const [c1, c2] = AVATAR_TONES[idx % AVATAR_TONES.length];

  // Drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.25)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;

  // Avatar background gradient
  const grad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  // Crisp white border ring
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  // Clean stylized portrait silhouette + initial
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
  ctx.clip();

  // Subtle shoulders arc
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.85, r * 0.65, 0, Math.PI * 2);
  ctx.fill();

  // City / Builder initial
  const initial = (label?.[0] || 'D').toUpperCase();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${Math.round(r * 0.9)}px Inter, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(initial, cx, cy + 0.5);
  ctx.restore();
}

/**
 * Textured 3D Earth Canvas Globe with glowing blue atmosphere rim
 * and floating circular markers connected by radial stems (COEP-safe).
 */
export function Globe3D({
  className = '',
  markers = [],
  config = {},
  onMarkerClick,
  onMarkerHover,
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  // Start angled cleanly over North Atlantic / Europe / Americas like Aceternity preview
  const yawRef = useRef(0.22);
  const pitchRef = useRef(0.48);
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, moved: false });
  const hoveredLabelRef = useRef(null);
  const projectedMarkersRef = useRef([]);
  const [hoveredMarker, setHoveredMarker] = useState(null);

  const autoRotateSpeed = config.autoRotateSpeed ?? 0.3;
  const atmosphereColor = config.atmosphereColor ?? '#4da6ff';

  const earthTexture = useMemo(() => buildEarthTexture(), []);

  const markerVectors = useMemo(
    () =>
      markers.map((marker, idx) => ({
        ...marker,
        idx,
        vec: latLngToUnit(marker.lat, marker.lng),
      })),
    [markers]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Offscreen 240x240 buffer for fast inverse-sphere Earth texture projection
    const sphereBuf = document.createElement('canvas');
    sphereBuf.width = BUF_SIZE;
    sphereBuf.height = BUF_SIZE;
    const sctx = sphereBuf.getContext('2d');
    const sImg = sctx.createImageData(BUF_SIZE, BUF_SIZE);
    const sData = sImg.data;
    const half = BUF_SIZE / 2;

    let animId = 0;
    let width = container.clientWidth || 560;
    let height = container.clientHeight || 560;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.clientWidth || 560;
      height = container.clientHeight || 560;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(container);

    // Directional sun from upper-left front
    const lx = -0.45;
    const ly = 0.45;
    const lz = 0.77;

    const draw = () => {
      if (!dragRef.current.active) {
        yawRef.current += autoRotateSpeed * 0.005;
      }

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.41;

      const yaw = yawRef.current;
      const pitch = pitchRef.current;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      // 1. Project textured 3D Earth into offscreen buffer
      for (let py = 0; py < BUF_SIZE; py++) {
        const y2 = (half - py) / half;
        const y2Sq = y2 * y2;
        for (let px = 0; px < BUF_SIZE; px++) {
          const x2 = (px - half) / half;
          const distSq = x2 * x2 + y2Sq;
          const outIdx = (py * BUF_SIZE + px) * 4;

          if (distSq > 1) {
            sData[outIdx + 3] = 0;
            continue;
          }

          const z2 = Math.sqrt(1 - distSq);

          // Inverse pitch & yaw rotation
          const y1 = y2 * cosP + z2 * sinP;
          const z1 = -y2 * sinP + z2 * cosP;
          const x0 = x2 * cosY - z1 * sinY;
          const z0 = x2 * sinY + z1 * cosY;

          const lat = Math.asin(Math.max(-1, Math.min(1, y1))) / DEG_TO_RAD;
          const lng = Math.atan2(x0, z0) / DEG_TO_RAD;

          const u = Math.min(TEX_W - 1, Math.max(0, Math.floor(((lng + 180) / 360) * TEX_W)));
          const v = Math.min(TEX_H - 1, Math.max(0, Math.floor(((90 - lat) / 180) * TEX_H)));
          const texIdx = (v * TEX_W + u) * 4;

          // Lambertian diffuse + bright limb sky-blue Fresnel atmosphere
          const dotSun = Math.max(0.18, x2 * lx + y2 * ly + z2 * lz);
          const fresnel = Math.pow(1 - z2, 2.8);

          const r = earthTexture[texIdx] * (0.45 + 0.72 * dotSun) + 77 * fresnel * 0.9;
          const g = earthTexture[texIdx + 1] * (0.45 + 0.72 * dotSun) + 166 * fresnel * 0.95;
          const b = earthTexture[texIdx + 2] * (0.45 + 0.75 * dotSun) + 255 * fresnel;

          sData[outIdx] = Math.min(255, r);
          sData[outIdx + 1] = Math.min(255, g);
          sData[outIdx + 2] = Math.min(255, b);
          sData[outIdx + 3] = 255;
        }
      }

      sctx.putImageData(sImg, 0, 0);

      ctx.clearRect(0, 0, width, height);

      // 2. Soft outer blue atmospheric glow halo
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.14);
      halo.addColorStop(0, `${atmosphereColor}45`);
      halo.addColorStop(0.55, '#E0F2FE70');
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.14, 0, Math.PI * 2);
      ctx.fill();

      // 3. Composite smoothly scaled Earth sphere onto main canvas
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(sphereBuf, cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.restore();

      // 4. Floating markers with stem lines extending outward off the sphere
      const projected = markerVectors.map((m) => {
        const r = rotatePoint(m.vec, yaw, pitch);
        const surfaceX = cx + r.x * radius;
        const surfaceY = cy - r.y * radius;
        const stemLen = 28;
        const badgeX = cx + r.x * (radius + stemLen);
        const badgeY = cy - r.y * (radius + stemLen) - 8;
        return {
          marker: m,
          surfaceX,
          surfaceY,
          badgeX,
          badgeY,
          z: r.z,
        };
      });
      projectedMarkersRef.current = projected;

      // Sort back-to-front for clean overlap
      const frontMarkers = projected
        .filter((item) => item.z > 0.12)
        .sort((a, b) => a.z - b.z);

      for (const item of frontMarkers) {
        const isHovered = hoveredLabelRef.current === item.marker.label;
        const avatarRadius = isHovered ? 16 : 13.5;

        // Stem line
        ctx.beginPath();
        ctx.moveTo(item.surfaceX, item.surfaceY);
        ctx.lineTo(item.badgeX, item.badgeY);
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = isHovered ? '#4F46E5' : 'rgba(203, 213, 225, 0.9)';
        ctx.stroke();

        // Pinpoint on Earth surface
        ctx.beginPath();
        ctx.arc(item.surfaceX, item.surfaceY, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#EF4444';
        ctx.fill();

        // Circular avatar marker at top of stem
        drawStylizedAvatar(
          ctx,
          item.badgeX,
          item.badgeY,
          avatarRadius,
          item.marker.label,
          item.marker.idx
        );
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
    };
  }, [atmosphereColor, autoRotateSpeed, earthTexture, markerVectors]);

  const findHitMarker = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    for (let i = projectedMarkersRef.current.length - 1; i >= 0; i--) {
      const item = projectedMarkersRef.current[i];
      if (item.z <= 0.12) continue;
      if (Math.hypot(item.badgeX - x, item.badgeY - y) <= 18) {
        return item;
      }
    }
    return null;
  };

  return (
    <div ref={containerRef} className={`relative select-none ${className}`}>
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY, moved: false };
        }}
        onPointerMove={(e) => {
          if (dragRef.current.active) {
            const dx = e.clientX - dragRef.current.lastX;
            const dy = e.clientY - dragRef.current.lastY;
            if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
              dragRef.current.moved = true;
            }
            dragRef.current.lastX = e.clientX;
            dragRef.current.lastY = e.clientY;
            yawRef.current += dx * 0.006;
            pitchRef.current = Math.max(-0.7, Math.min(0.75, pitchRef.current - dy * 0.005));
          }

          const hit = findHitMarker(e.clientX, e.clientY);
          const nextLabel = hit ? hit.marker.label : null;
          if (hoveredLabelRef.current !== nextLabel) {
            hoveredLabelRef.current = nextLabel;
            setHoveredMarker(hit ? { label: hit.marker.label, x: hit.badgeX, y: hit.badgeY } : null);
            onMarkerHover?.(hit ? hit.marker : null);
          }
        }}
        onPointerUp={(e) => {
          const wasDrag = dragRef.current.moved;
          dragRef.current.active = false;
          dragRef.current.moved = false;
          if (!wasDrag) {
            const hit = findHitMarker(e.clientX, e.clientY);
            if (hit) {
              onMarkerClick?.(hit.marker);
            }
          }
        }}
        onPointerLeave={() => {
          dragRef.current.active = false;
          if (hoveredLabelRef.current) {
            hoveredLabelRef.current = null;
            setHoveredMarker(null);
            onMarkerHover?.(null);
          }
        }}
        className="w-full h-full cursor-grab active:cursor-grabbing block"
      />

      {hoveredMarker && (
        <div
          style={{
            left: `${hoveredMarker.x}px`,
            top: `${Math.max(12, hoveredMarker.y - 34)}px`,
          }}
          className="pointer-events-none absolute -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#FFFFFF] border border-[#E2E8F0] shadow-sm text-xs font-semibold text-[#1E40AF] whitespace-nowrap"
        >
          {hoveredMarker.label}
        </div>
      )}
    </div>
  );
}
