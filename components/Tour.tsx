'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { panoUrl, rooms, type RoomId } from '@/lib/tour';

const R = 500;
// Direction 3D d'un point (u, v) du panorama, cohérente avec la sphère retournée ci-dessous.
const dir = (u: number, v: number) => {
  const phi = u * Math.PI * 2, theta = v * Math.PI;
  return new THREE.Vector3(Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta));
};

export default function Tour() {
  const mount = useRef<HTMLDivElement>(null);
  const spots = useRef<HTMLDivElement>(null);
  const api = useRef<{ go: (id: RoomId, from?: { u: number; v: number }) => void } | null>(null);
  const snap = useRef<HTMLImageElement>(null);
  const [room, setRoom] = useState<RoomId>('entree');
  const [loading, setLoading] = useState(true);
  const [fade, setFade] = useState(true);
  const [plan, setPlan] = useState(true);
  const [err, setErr] = useState(false);
  const [noGL, setNoGL] = useState(false);

  useEffect(() => {
    const el = mount.current!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    } catch {
      // Pas de WebGL (vieux navigateur, accélération désactivée) : affichage à plat.
      setNoGL(true); setLoading(false); setFade(false);
      api.current = { go: (id: RoomId) => setRoom(id) };
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 1, 1100);
    const geo = new THREE.SphereGeometry(R, 96, 48);
    geo.scale(-1, 1, 1);
    const mat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    scene.add(new THREE.Mesh(geo, mat));

    const loader = new THREE.TextureLoader();
    const cache = new Map<RoomId, THREE.Texture>();
    let lon = 0, lat = 0, cur: RoomId = 'entree', token = 0, first = true;
    // animation caméra : direction et zoom interpolés (marche vers une porte, arrivée dans la pièce)
    type Anim = { t0: number; d: number; lon0: number; lon1: number; lat0: number; lat1: number; f0: number; f1: number; done: () => void };
    let anim: Anim | null = null;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    const animate = (lon1: number, lat1: number, f1: number, d: number) =>
      new Promise<void>((done) => {
        if (reduce) { lon = lon1; lat = lat1; camera.fov = f1; camera.updateProjectionMatrix(); return done(); }
        // chemin le plus court autour du cercle
        let dl = ((lon1 - lon) % 360 + 540) % 360 - 180;
        anim = { t0: performance.now(), d, lon0: lon, lon1: lon + dl, lat0: lat, lat1, f0: camera.fov, f1, done };
        dl = 0;
      });

    const load = (id: RoomId) =>
      new Promise<THREE.Texture>((res, rej) => {
        const hit = cache.get(id);
        if (hit) return res(hit);
        const r = rooms.find((x) => x.id === id)!;
        loader.load(panoUrl(r.asset), (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = renderer.capabilities.getMaxAnisotropy();
          cache.set(id, t);
          res(t);
        }, undefined, rej);
      });

    const go = async (id: RoomId, from?: { u: number; v: number }) => {
      const my = ++token;
      setErr(false);
      const loadP = load(id);
      if (first) setFade(true);
      setLoading(!cache.has(id));
      // 1. on se tourne vers la porte et on avance (zoom)
      if (from && !first) await animate(from.u * 360, (0.5 - from.v) * 180, 52, 650);
      try {
        const tex = await loadP;
        if (my !== token) return;
        const r = rooms.find((x) => x.id === id)!;
        // 2. fondu enchaîné : instantané de la vue actuelle par-dessus, puis nouvelle pièce dessous
        if (!first && !reduce && snap.current) {
          renderer.render(scene, camera);
          const img = snap.current;
          img.src = renderer.domElement.toDataURL('image/jpeg', 0.85);
          img.style.transition = 'none'; img.style.opacity = '1'; img.style.transform = 'scale(1)';
          requestAnimationFrame(() => requestAnimationFrame(() => {
            img.style.transition = 'opacity 900ms cubic-bezier(.4,0,.2,1), transform 900ms cubic-bezier(.4,0,.2,1)';
            img.style.opacity = '0'; img.style.transform = 'scale(1.12)';
          }));
        }
        mat.map = tex; mat.color.set(0xffffff); mat.needsUpdate = true;
        cur = id; lon = r.start * 360; lat = 0;
        // 3. arrivée : léger recul du zoom
        camera.fov = reduce || first ? 75 : 62; camera.updateProjectionMatrix();
        if (!reduce && !first) animate(lon, 0, 75, 1100);
        first = false;
        setRoom(id); setLoading(false); setFade(false);
        // précharge les pièces voisines
        r.hotspots.forEach((h) => { load(h.to).catch(() => {}); });
      } catch {
        if (my === token) { setLoading(false); setErr(true); }
      }
    };
    api.current = { go };

    // contrôles : glisser pour regarder, molette / pincement pour zoomer
    let down = false, px = 0, py = 0, plon = 0, plat = 0;
    const pts = new Map<number, { x: number; y: number }>();
    let pinch0 = 0, fov0 = 75;
    const cv = renderer.domElement;
    cv.style.touchAction = 'none';
    cv.style.cursor = 'grab';
    const onDown = (e: PointerEvent) => {
      anim = null;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); fov0 = camera.fov; }
      down = true; px = e.clientX; py = e.clientY; plon = lon; plat = lat;
      cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing';
    };
    const onMove = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        camera.fov = THREE.MathUtils.clamp(fov0 * (pinch0 / d), 35, 90); camera.updateProjectionMatrix();
        return;
      }
      if (!down) return;
      const k = camera.fov / el.clientHeight;
      lon = plon - (e.clientX - px) * k;
      lat = THREE.MathUtils.clamp(plat + (e.clientY - py) * k, -85, 85);
    };
    const onUp = (e: PointerEvent) => { pts.delete(e.pointerId); if (!pts.size) { down = false; cv.style.cursor = 'grab'; } };
    const onWheel = (e: WheelEvent) => { e.preventDefault(); camera.fov = THREE.MathUtils.clamp(camera.fov + e.deltaY * 0.04, 35, 90); camera.updateProjectionMatrix(); };
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea,select')) return;
      if (e.key === 'ArrowLeft') lon -= 6; if (e.key === 'ArrowRight') lon += 6;
      if (e.key === 'ArrowUp') lat = Math.min(85, lat + 6); if (e.key === 'ArrowDown') lat = Math.max(-85, lat - 6);
    };
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
    cv.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);

    const size = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    const ro = new ResizeObserver(size); ro.observe(el); size();

    let raf = 0;
    const v = new THREE.Vector3();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (anim) {
        const k = Math.min(1, (performance.now() - anim.t0) / anim.d), e = ease(k);
        lon = anim.lon0 + (anim.lon1 - anim.lon0) * e;
        lat = anim.lat0 + (anim.lat1 - anim.lat0) * e;
        camera.fov = anim.f0 + (anim.f1 - anim.f0) * e; camera.updateProjectionMatrix();
        if (k >= 1) { const d = anim.done; anim = null; d(); }
      }
      const phi = (lon / 360) * Math.PI * 2, theta = THREE.MathUtils.degToRad(90 - lat);
      camera.lookAt(Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta));
      renderer.render(scene, camera);
      // place les points de passage de la pièce affichée
      const r = rooms.find((x) => x.id === cur)!;
      const box = spots.current;
      if (!box) return;
      const kids = box.children;
      r.hotspots.forEach((h, i) => {
        const node = kids[i] as HTMLElement | undefined;
        if (!node) return;
        v.copy(dir(h.u, h.v)).multiplyScalar(R * 0.9);
        const inFront = v.clone().applyMatrix4(camera.matrixWorldInverse).z < 0;
        v.project(camera);
        node.style.display = inFront && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 ? '' : 'none';
        node.style.transform = `translate(${((v.x + 1) / 2) * el.clientWidth}px, ${((1 - v.y) / 2) * el.clientHeight}px) translate(-50%,-50%)`;
      });
    };
    tick();
    go('entree');

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', onKey);
      cache.forEach((t) => t.dispose()); geo.dispose(); mat.dispose(); renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  const go = useCallback((id: RoomId, from?: { u: number; v: number }) => api.current?.go(id, from), []);
  const r = rooms.find((x) => x.id === room)!;

  const full = () => {
    const d = document.documentElement;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else d.requestFullscreen?.().catch(() => {});
  };

  return (
    <div className="tour">
      <div ref={mount} className="tv" aria-label={`Panorama 360° : ${r.name}. Faites glisser pour regarder autour de vous.`} role="img" />
      {noGL && (
        <div className="flat">
          <div className="fw">
            {/* eslint-disable-next-line @next/next/no-img-element -- panorama affiché à plat, sans WebGL */}
            <img src={panoUrl(r.asset, 3840)} alt={`Panorama de la pièce : ${r.name}`} />
            {r.hotspots.map((h) => (
              <button key={h.to + h.u} type="button" className="hs" style={{ left: `${h.u * 100}%`, top: `${h.v * 100}%`, transform: 'translate(-50%,-50%)' }} onClick={() => go(h.to)}>
                <span className="hn">{rooms.find((x) => x.id === h.to)!.n}</span><span className="hl">{h.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div ref={spots} className="ts" hidden={noGL}>
        {r.hotspots.map((h) => (
          <button key={h.to + h.u} type="button" className="hs" onClick={() => go(h.to, { u: h.u, v: h.v })}>
            <span className="hn">{rooms.find((x) => x.id === h.to)!.n}</span>
            <span className="hl">{h.label}</span>
          </button>
        ))}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- instantané de la vue pour le fondu enchaîné */}
      <img ref={snap} className="tsnap" alt="" aria-hidden="true" />
      <div className={`tf${fade ? ' on' : ''}`} aria-hidden="true" />
      {loading && <p className="tl" role="status">Chargement du panorama…</p>}
      {err && <p className="tl" role="alert">Le panorama n&apos;a pas pu être chargé. <button type="button" className="lk u" onClick={() => go(room)}>Réessayer</button></p>}

      <header className="tb">
        <Link href="/" className="u"><b>← Retour au site</b></Link>
        <span className="tt">Appartement de maître · visite 360°</span>
        <span className="ta">
          <button type="button" className="lk u" aria-pressed={plan} onClick={() => setPlan((p) => !p)}>Plan</button>
          <button type="button" className="lk u" onClick={full}>Plein écran</button>
        </span>
      </header>

      <div className="tr">
        <p className="tn"><span>{r.n}</span>{r.name}</p>
        <p className="th">{noGL ? 'Affichage simplifié (3D indisponible sur ce navigateur) · faites défiler l’image' : 'Glissez pour regarder autour de vous · cliquez sur un numéro pour changer de pièce'}</p>
      </div>

      {plan && (
        <nav className="tp" aria-label="Plan de l'appartement">
          <svg viewBox="0 0 600 380">
            <rect x="12" y="12" width="576" height="346" className="pw" />
            {rooms.map((x) => (
              <g key={x.id} className={`pr${x.id === room ? ' on' : ''}`} onClick={() => go(x.id)}>
                <rect x={x.plan.x} y={x.plan.y} width={x.plan.w} height={x.plan.h} />
                <text x={x.plan.x + x.plan.w / 2} y={x.plan.y + x.plan.h / 2 + 34} textAnchor="middle" className="pl">{x.name}</text>
              </g>
            ))}
            {/* portes */}
            <path d="M230 250 v40 M380 100 v40 M380 230 h0 M440 230 h50" className="pd" />
            {rooms.map((x) => (
              <g key={x.id + 'n'}>
                <circle cx={x.plan.x + x.plan.w / 2} cy={x.plan.y + x.plan.h / 2} r="20" className={`pc${x.id === room ? ' on' : ''}`} />
                <text x={x.plan.x + x.plan.w / 2} y={x.plan.y + x.plan.h / 2 + 7} textAnchor="middle" className="pn">{x.n}</text>
              </g>
            ))}
          </svg>
          <ol>
            {rooms.map((x) => (
              <li key={x.id}><button type="button" aria-current={x.id === room} onClick={() => go(x.id)}><span>{x.n}</span>{x.name}</button></li>
            ))}
          </ol>
        </nav>
      )}
      <p className="tc">Démonstration : pièces photographiées dans des lieux différents. Panoramas Poly Haven, licence CC0.</p>
    </div>
  );
}
