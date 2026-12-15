'use client';
import { useMemo, useState } from 'react';
import { estimate, eur, finishes, lots, programmes, type FinishKey, type ProgrammeKey } from '@/lib/estimate';
import { prefillContact } from '@/lib/prefill';

export default function Estimator() {
  const [prog, setProg] = useState<ProgrammeKey>('collectif');
  const [surface, setSurface] = useState(1200);
  const [levels, setLevels] = useState(4);
  const [finish, setFinish] = useState<FinishKey>('std');
  const r = useMemo(() => estimate(prog, surface, levels, finish), [prog, surface, levels, finish]);
  const lvl = levels ? `R+${levels}` : 'Plain-pied';

  return (
    <section id="estimer" className="estimer w">
      <div className="ph"><h2>Estimer un projet</h2><span className="sm m">Ordre de grandeur, hors taxes</span></div>
      <div className="g12">
        <form className="ef" onSubmit={(e) => e.preventDefault()}>
          <div className="f">
            <label htmlFor="ty">Programme</label>
            <select id="ty" value={prog} onChange={(e) => setProg(e.target.value as ProgrammeKey)}>
              {Object.entries(programmes).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div className="f">
            <label htmlFor="su"><span>Surface de plancher</span><output>{surface.toLocaleString('fr-FR')} m²</output></label>
            <input type="range" id="su" min={50} max={10000} step={10} value={surface} onChange={(e) => setSurface(+e.target.value)} />
          </div>
          <div className="f">
            <label htmlFor="ni"><span>Niveaux</span><output>{lvl}</output></label>
            <input type="range" id="ni" min={0} max={15} value={levels} onChange={(e) => setLevels(+e.target.value)} />
          </div>
          <fieldset className="seg">
            <legend>Finitions</legend>
            {Object.entries(finishes).map(([k, v]) => (
              <span key={k}>
                <input type="radio" name="fi" id={`f${k}`} value={k} checked={finish === k} onChange={() => setFinish(k as FinishKey)} />
                <label htmlFor={`f${k}`}>{v.label}</label>
              </span>
            ))}
          </fieldset>
        </form>
        <div className="er" aria-live="polite">
          <span className="sm m">Coût de travaux estimé</span>
          <div className="rb">{eur(r.low)} – {eur(r.high)}</div>
          <span className="sm m">Médiane {eur(r.median)}</span>
          <div className="kv">
            <div><span className="sm m">Durée de chantier</span><b>{r.months} mois</b></div>
            <div><span className="sm m">Ratio</span><b>{eur(r.perM2)} / m²</b></div>
          </div>
          <div className="brk">{lots.map((l, i) => <i key={l.label} style={{ flexBasis: `${r.shares[i] * 100}%`, background: l.color }} />)}</div>
          <div className="lg">{lots.map((l, i) => <span key={l.label}>{l.label} {Math.round(r.shares[i] * 100)} %</span>)}</div>
          <p style={{ margin: '32px 0 0' }}>
            <button
              type="button" className="lk u" style={{ fontSize: 17 }}
              onClick={() => prefillContact({
                subject: programmes[prog].label,
                message: `${programmes[prog].label}, ${surface.toLocaleString('fr-FR')} m², ${levels ? lvl : 'plain-pied'}, finitions ${finishes[finish].label.toLowerCase()}.\nEstimation en ligne : ${eur(r.low)} à ${eur(r.high)} HT, environ ${r.months} mois.\n`,
              })}
            >Demander une étude sur plans →</button>
          </p>
          <p className="sm m" style={{ margin: '14px 0 0', maxWidth: '46ch' }}>
            Ratios constatés sur nos chantiers, hors foncier, honoraires, études et VRD. Ce n&apos;est pas un devis.
          </p>
        </div>
      </div>
    </section>
  );
}
