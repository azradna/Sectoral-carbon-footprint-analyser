import React, { useEffect, useState } from "react";
import "./index.css";

const PALETTE = ["#b91c1c","#c2410c","#b45309","#a16207","#4d7c0f","#15803d","#0e7490","#1d4ed8","#6d28d9","#be185d","#374151"];
const CAT_COLOR  = { Low:"#16a34a", Medium:"#d97706", High:"#dc2626" };
const CAT_BG     = { Low:"#f0fdf4", Medium:"#fffbeb", High:"#fef2f2" };
const CAT_BORDER = { Low:"rgba(22,163,74,.25)", Medium:"rgba(217,119,6,.25)", High:"rgba(220,38,38,.25)" };

const NOTES = {
  "Agriculture":"Agricultural emissions stem from methane produced during livestock digestion and nitrous oxide released from synthetic fertilisers. These biological processes cannot be eliminated through electrification alone, making this among the hardest sectors to fully decarbonise.",
  "Land-use change and forestry":"Deforestation releases carbon stored in trees and soil. In 2023 this sector is a net emitter, significantly reduced from 1990s levels. Active reforestation programmes can convert it from a carbon source into a carbon sink.",
  "Waste":"Organic material decomposing in landfills produces methane. Landfill gas capture systems that convert this methane into electricity represent a proven, cost-effective mitigation strategy.",
  "Buildings":"Most building emissions come from burning natural gas for heating and cooking. Replacing gas appliances with electric heat pumps powered by clean electricity is the primary decarbonisation pathway.",
  "Industry":"Industrial fuel combustion for process heat drives emissions. Low-temperature processes are increasingly electrifiable, but applications above 400°C remain technically and economically challenging to transition.",
  "Manufacturing and construction":"Steel and cement dominate. Both produce CO₂ as a byproduct of chemical manufacturing processes — not just energy use — making deep decarbonisation dependent on carbon capture or entirely new production methods.",
  "Transport":"Road vehicles account for approximately 75% of transport emissions. Electric vehicle adoption is accelerating but the complete fleet transition is a multi-decade process.",
  "Electricity and heat":"The single largest sector globally, responsible for nearly one third of all emissions. Despite the highest absolute output, intensity is relatively low because the production scale is enormous. Renewable energy transition is the highest-leverage climate action available.",
  "Fugitive emissions":"Methane leaks throughout the oil and gas supply chain during extraction, processing, and transport. Methane is approximately 80 times more potent than CO₂ over 20 years, making even small leaks disproportionately impactful.",
  "Other fuel combustion":"Miscellaneous residential and commercial fuel combustion. Gradually declining as heating and cooking electrification progresses in both developed and developing economies.",
  "Aviation and shipping":"Among the hardest sectors to decarbonise due to high energy density requirements. Sustainable aviation fuels and green ammonia for ships are under active development but remain expensive and scarce.",
};

function Badge({ cat }) {
  return (
    <span className="badge" style={{ color:CAT_COLOR[cat], background:CAT_BG[cat], border:`1px solid ${CAT_BORDER[cat]}` }}>
      {cat}
    </span>
  );
}

function KPI({ label, value, unit, accent, small }) {
  return (
    <div className="kpi" style={{ "--ka": accent }}>
      <div className="kpi__label">{label}</div>
      {small ? <div className="kpi__val-sm">{value}</div> : <div className="kpi__val">{value}</div>}
      <div className="kpi__unit">{unit}</div>
    </div>
  );
}

// ── OVERVIEW ─────────────────────────────────────────────────────
function Overview({ data }) {
  const sorted  = [...data].sort((a, b) => b.emission - a.emission);
  const total   = data.reduce((s, d) => s + d.emission, 0);
  const avgInt  = data.reduce((s, d) => s + d.intensity, 0) / data.length;
  const highest = sorted[0];
  const lowest  = sorted[sorted.length - 1];
  const highCnt = data.filter(d => d.category === "High").length;
  const medCnt  = data.filter(d => d.category === "Medium").length;
  const lowCnt  = data.filter(d => d.category === "Low").length;

  const insights = [
    { color:"#dc2626", label:"Dominant Sector",      text:<><strong>{highest?.sector}</strong> is the largest emitter at <strong>{highest?.emission.toFixed(1)} Mt CO₂e</strong>, accounting for {highest?.share_pct.toFixed(1)}% of all sector emissions — nearly double the next contributor.</> },
    { color:"#ea580c", label:"Top 2 Concentration",  text:<><strong>{sorted[0]?.sector}</strong> and <strong>{sorted[1]?.sector}</strong> together account for <strong>{((sorted[0]?.share_pct||0)+(sorted[1]?.share_pct||0)).toFixed(1)}%</strong> of the global sectoral footprint.</> },
    { color:"#d97706", label:"Intensity vs Volume",   text:<><strong>{highest?.sector}</strong> has the highest total emissions but its intensity is <strong>{highest?.intensity.toFixed(4)}</strong> — relatively low because its output scale is enormous. Volume ≠ inefficiency.</> },
    { color:"#16a34a", label:"Most Efficient Sector", text:<><strong>{lowest?.sector}</strong> records the smallest footprint at <strong>{lowest?.emission.toFixed(1)} Mt</strong> and is among the lowest intensity sectors in the dataset.</> },
    { color:"#2563eb", label:"Category Distribution",  text:<>Of {data.length} sectors: <strong>{highCnt} High intensity</strong>, {medCnt} Medium, {lowCnt} Low. The dataset is skewed towards lower intensity by count, but not by emission volume.</> },
    { color:"#6d28d9", label:"Average Intensity",     text:<>Mean emission intensity across all sectors is <strong>{avgInt.toFixed(4)}</strong> Mt CO₂e per output unit, with significant variation between sector types and scales.</> },
  ];

  return (
    <div className="page fade-in">
      <div className="page-top">
        <div>
          <h1 className="page-title">Carbon Footprint Overview</h1>
          <p className="page-formula">Emission = Activity Quantity × Emission Factor &nbsp;·&nbsp; Intensity = Emission / Output</p>
        </div>
        <span className="year-pill">2023</span>
      </div>

      <div className="kpi-grid">
        <KPI label="Total Emissions"   value={total.toFixed(1)}        unit="Million tonnes CO₂e"       accent="#ea580c" />
        <KPI label="Sectors Analysed"  value={data.length}             unit="economic sectors"           accent="#2563eb" />
        <KPI label="Avg Intensity"     value={avgInt.toFixed(4)}       unit="Mt CO₂e per output unit"   accent="#d97706" />
        <KPI label="Highest Emitter"   value={highest?.sector}         unit={`${highest?.emission.toFixed(1)} Mt CO₂e`} accent="#dc2626" small />
        <KPI label="Lowest Emitter"    value={lowest?.sector}          unit={`${lowest?.emission.toFixed(1)} Mt CO₂e`}  accent="#16a34a" small />
      </div>

      <div className="cat-strip">
        <div className="cat-strip__item cat-strip__item--high">
          <span className="cat-strip__num">{highCnt}</span>
          <div><div className="cat-strip__name">High Intensity</div><div className="cat-strip__sub">sectors above threshold</div></div>
        </div>
        <div className="cat-strip__sep" />
        <div className="cat-strip__item cat-strip__item--med">
          <span className="cat-strip__num">{medCnt}</span>
          <div><div className="cat-strip__name">Medium Intensity</div><div className="cat-strip__sub">sectors in middle range</div></div>
        </div>
        <div className="cat-strip__sep" />
        <div className="cat-strip__item cat-strip__item--low">
          <span className="cat-strip__num">{lowCnt}</span>
          <div><div className="cat-strip__name">Low Intensity</div><div className="cat-strip__sub">sectors below threshold</div></div>
        </div>
      </div>

      <div className="section-row"><h2 className="section-title">All Sectors</h2><span className="section-sub">Ranked by total emissions</span></div>
      <div className="table-wrap">
        <table className="dtbl">
          <thead><tr><th>Rank</th><th>Sector</th><th>Activity</th><th>Emissions (Mt)</th><th>Intensity</th><th>Share %</th><th>Category</th></tr></thead>
          <tbody>
            {sorted.map((d, i) => (
              <tr key={d.sector} className="dtbl__row">
                <td className="td-rank">#{d.rank}</td>
                <td className="td-name">{d.sector}</td>
                <td className="td-mute">{d.activity}</td>
                <td>
                  <div className="em-cell">
                    <div className="em-bar"><div className="em-bar__fill" style={{ width:`${(d.emission/sorted[0].emission)*100}%`, background:PALETTE[i%PALETTE.length] }} /></div>
                    <span className="em-num">{d.emission.toFixed(1)}</span>
                  </div>
                </td>
                <td className="td-mono">{d.intensity.toFixed(4)}</td>
                <td className="td-share">{d.share_pct.toFixed(1)}%</td>
                <td><Badge cat={d.category} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="section-row"><h2 className="section-title">Key Insights</h2><span className="section-sub">Auto-generated from live data</span></div>
      <div className="insights-grid">
        {insights.map((ins, i) => (
          <div key={i} className="insight-card" style={{ "--ic": ins.color }}>
            <div className="insight-card__label">{ins.label}</div>
            <div className="insight-card__text">{ins.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── EMISSIONS ────────────────────────────────────────────────────
function Emissions({ data }) {
  const sorted = [...data].sort((a, b) => b.emission - a.emission);
  const top3   = sorted.slice(0, 3);
  const total  = data.reduce((s, d) => s + d.emission, 0);

  return (
    <div className="page fade-in">
      <div className="page-top">
        <div>
          <h1 className="page-title">Total Emissions by Sector</h1>
          <p className="page-formula">Emission = Activity Quantity × Emission Factor · Sorted highest to lowest</p>
        </div>
        <span className="year-pill">2023</span>
      </div>

      <div className="top3-row">
        {top3.map((d, i) => (
          <div key={d.sector} className={`top3 top3--${i+1}`}>
            <div className="top3__rank">Rank #{i+1}</div>
            <div className="top3__name">{d.sector}</div>
            <div className="top3__act">{d.activity}</div>
            <div className="top3__val">{d.emission.toFixed(1)}</div>
            <div className="top3__unit">Mt CO₂e</div>
            <div className="top3__bar-track"><div className="top3__bar-fill" style={{ width:`${d.share_pct}%` }} /></div>
            <div className="top3__share">{d.share_pct.toFixed(1)}% of global total</div>
          </div>
        ))}
      </div>

      <div className="chart-card">
        <div className="chart-card__title">Emissions Ranking — All Sectors</div>
        <div className="chart-card__sub">Bar length proportional to total emissions · longest = highest emitter</div>
        <div className="bar-chart">
          {sorted.map((d, i) => (
            <div key={d.sector} className="bar-row">
              <div className="bar-row__label">{d.sector}</div>
              <div className="bar-row__track">
                <div className="bar-row__fill" style={{ width:`${(d.emission/sorted[0].emission)*100}%`, background:PALETTE[i%PALETTE.length] }} />
              </div>
              <span className="bar-row__val">{d.emission.toFixed(1)}</span>
              <Badge cat={d.category} />
            </div>
          ))}
        </div>
      </div>

      <div className="narrative-card">
        <h3 className="narrative-card__title">Summary Analysis</h3>
        <p><strong>{sorted[0].sector}</strong> dominates with {sorted[0].emission.toFixed(1)} Mt CO₂e — {sorted[0].share_pct.toFixed(1)}% of the total. This sector alone is nearly double the second-largest contributor, reflecting the central role of power generation in global emissions.</p>
        <p><strong>{sorted[1].sector}</strong> ranks second at {sorted[1].emission.toFixed(1)} Mt CO₂e ({sorted[1].share_pct.toFixed(1)}%). Together, the top two sectors account for {(sorted[0].share_pct+sorted[1].share_pct).toFixed(1)}% — nearly half the global sectoral footprint.</p>
        <p>The remaining {data.length-2} sectors contribute between {sorted[sorted.length-1].share_pct.toFixed(1)}% and {sorted[2].share_pct.toFixed(1)}%, forming a long tail of smaller but significant contributors. Addressing the top two sectors would have the highest impact on overall reduction.</p>
      </div>
    </div>
  );
}

// ── INTENSITY ────────────────────────────────────────────────────
function Intensity({ data }) {
  const byInt  = [...data].sort((a, b) => b.intensity - a.intensity);
  const maxInt = byInt[0].intensity;
  const highS  = data.filter(d => d.category === "High").sort((a,b) => b.intensity-a.intensity);
  const lowS   = data.filter(d => d.category === "Low").sort((a,b) => a.intensity-b.intensity);

  return (
    <div className="page fade-in">
      <div className="page-top">
        <div>
          <h1 className="page-title">Emission Intensity Analysis</h1>
          <p className="page-formula">Intensity = Total Emission / Output · High intensity = more CO₂ per unit of output</p>
        </div>
        <span className="year-pill">2023</span>
      </div>

      <div className="chart-card">
        <div className="chart-card__title">Intensity Comparison — All Sectors</div>
        <div className="chart-card__sub">Mt CO₂e per unit of output · colour indicates intensity category</div>
        <div className="bar-chart">
          {byInt.map((d) => (
            <div key={d.sector} className="bar-row">
              <div className="bar-row__label">{d.sector}</div>
              <div className="bar-row__track">
                <div className="bar-row__fill" style={{ width:`${(d.intensity/maxInt)*100}%`, background:CAT_COLOR[d.category] }} />
              </div>
              <span className="bar-row__val">{d.intensity.toFixed(4)}</span>
              <Badge cat={d.category} />
            </div>
          ))}
        </div>
      </div>

      <div className="section-row"><h2 className="section-title">Efficiency vs Impact</h2><span className="section-sub">High intensity = less efficient per unit of output</span></div>
      <div className="eff-grid">
        <div className="eff-panel">
          <div className="eff-panel__title" style={{ color:"#dc2626" }}>High Intensity — Least Efficient</div>
          {highS.map((d, i) => (
            <div key={d.sector} className="int-item">
              <div className="int-item__row">
                <span className="int-item__n">{i+1}</span>
                <span className="int-item__name">{d.sector}</span>
                <span className="int-item__val" style={{ color:"#dc2626" }}>{d.intensity.toFixed(4)}</span>
              </div>
              <div className="int-item__track"><div className="int-item__fill" style={{ width:`${(d.intensity/maxInt)*100}%`, background:"#dc2626" }} /></div>
            </div>
          ))}
        </div>
        <div className="eff-panel">
          <div className="eff-panel__title" style={{ color:"#16a34a" }}>Low Intensity — Most Efficient</div>
          {lowS.map((d, i) => (
            <div key={d.sector} className="int-item">
              <div className="int-item__row">
                <span className="int-item__n">{i+1}</span>
                <span className="int-item__name">{d.sector}</span>
                <span className="int-item__val" style={{ color:"#16a34a" }}>{d.intensity.toFixed(4)}</span>
              </div>
              <div className="int-item__track"><div className="int-item__fill" style={{ width:`${(d.intensity/maxInt)*100}%`, background:"#16a34a" }} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── SECTORS ──────────────────────────────────────────────────────
function Sectors({ data }) {
  const [q, setQ]   = useState("");
  const [cat, setCat] = useState("all");
  const maxEm = Math.max(...data.map(d => d.emission));
  const filtered = data.filter(d => {
    const mq = d.sector.toLowerCase().includes(q.toLowerCase()) || d.activity.toLowerCase().includes(q.toLowerCase());
    const mc = cat === "all" || d.category === cat;
    return mq && mc;
  });

  return (
    <div className="page fade-in">
      <div className="page-top">
        <div>
          <h1 className="page-title">Sector Profiles</h1>
          <p className="page-formula">Search and filter all sectors by name or intensity category</p>
        </div>
        <span className="year-pill">2023</span>
      </div>

      <div className="controls">
        <div className="search-box">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search sectors or activities…" />
        </div>
        <div className="filter-group">
          {["all","High","Medium","Low"].map(f => (
            <button key={f} onClick={()=>setCat(f)} className={`flt-btn flt-btn--${f.toLowerCase()}${cat===f?" active":""}`}>
              {f==="all"?"All":f}
            </button>
          ))}
        </div>
        <span className="results-ct">{filtered.length} sector{filtered.length!==1?"s":""}</span>
      </div>

      {filtered.length === 0
        ? <div className="empty">No sectors match your search or filter.</div>
        : <div className="sector-grid">
            {filtered.map(d => (
              <div key={d.sector} className="s-card">
                <div className="s-card__top">
                  <span className="s-card__name">{d.sector}</span>
                  <Badge cat={d.category} />
                </div>
                <div className="s-card__act">{d.activity}</div>
                <div className="s-card__mets">
                  <div className="s-met"><div className="s-met__val">{d.emission.toFixed(1)}</div><div className="s-met__lbl">Mt CO₂e</div></div>
                  <div className="s-met"><div className="s-met__val">{d.intensity.toFixed(4)}</div><div className="s-met__lbl">intensity</div></div>
                  <div className="s-met"><div className="s-met__val">{d.share_pct.toFixed(1)}%</div><div className="s-met__lbl">global share</div></div>
                </div>
                <div className="s-card__bar"><div className="s-card__bar-fill" style={{ width:`${(d.emission/maxEm)*100}%`, background:CAT_COLOR[d.category] }} /></div>
              </div>
            ))}
          </div>
      }
    </div>
  );
}

// ── REPORTS ──────────────────────────────────────────────────────
function Reports({ data }) {
  const [open, setOpen]   = useState(null);
  const [cat,  setCat]    = useState("All");
  const filtered = cat === "All" ? data : data.filter(d => d.category === cat);

  const exportCSV = () => {
    const rows = [
      ["Rank","Sector","Activity","Emission_Mt","Intensity","Share_Pct","Category"],
      ...data.map(d => [d.rank,`"${d.sector}"`,`"${d.activity}"`,d.emission.toFixed(3),d.intensity.toFixed(4),d.share_pct.toFixed(1),d.category]),
    ];
    const a = Object.assign(document.createElement("a"), {
      href: "data:text/csv," + encodeURIComponent(rows.map(r=>r.join(",")).join("\n")),
      download: "scfa_report_2023.csv",
    });
    a.click();
  };

  return (
    <div className="page fade-in">
      <div className="page-top">
        <div>
          <h1 className="page-title">Sector Intelligence Reports</h1>
          <p className="page-formula">Per-sector breakdown with calculations, metrics, and analysis notes</p>
        </div>
        <div className="export-row">
          <button className="exp-btn" onClick={exportCSV}>Export CSV</button>
          <button className="exp-btn" onClick={()=>window.print()}>Print</button>
        </div>
      </div>

      <div className="rep-filter-bar">
        <span className="rep-filter-bar__lbl">Filter:</span>
        {["All","High","Medium","Low"].map(f => (
          <button key={f} onClick={()=>setCat(f)}
            className={`rep-flt${cat===f?" rep-flt--active":""}`}
            style={cat===f&&f!=="All"?{color:CAT_COLOR[f],borderColor:CAT_COLOR[f]}:undefined}>
            {f==="All"?"All Sectors":`${f} Intensity`}
          </button>
        ))}
        <span className="rep-filter-bar__ct">{filtered.length} report{filtered.length!==1?"s":""}</span>
      </div>

      <div className="rep-list">
        {filtered.map(d => {
          const isOpen = open === d.sector;
          return (
            <div key={d.sector} className={`rep-item${isOpen?" rep-item--open":""}`}>
              <button className="rep-item__hdr" onClick={()=>setOpen(p=>p===d.sector?null:d.sector)}>
                <div className="rep-item__left">
                  <div className="rep-item__name">{d.sector}</div>
                  <div className="rep-item__meta">Activity: {d.activity} · {d.share_pct.toFixed(1)}% of global total</div>
                </div>
                <div className="rep-item__right">
                  <span className="rep-item__rank">Rank #{d.rank}</span>
                  <span className="rep-item__em">{d.emission.toFixed(1)} Mt</span>
                  <Badge cat={d.category} />
                  <span className="rep-item__chev">{isOpen?"▲":"▼"}</span>
                </div>
              </button>
              {isOpen && (
                <div className="rep-body">
                  <div className="rep-mets">
                    {[
                      {lbl:"Total Emissions", val:d.emission.toFixed(3), unit:"Mt CO₂e"},
                      {lbl:"Intensity",       val:d.intensity.toFixed(4), unit:"Mt per output unit"},
                      {lbl:"Global Share",    val:`${d.share_pct.toFixed(1)}%`, unit:"of all sectors"},
                      {lbl:"Category",        val:<Badge cat={d.category}/>, unit:"intensity classification"},
                    ].map((m,i) => (
                      <div key={i} className="rep-met">
                        <div className="rep-met__lbl">{m.lbl}</div>
                        <div className="rep-met__val">{m.val}</div>
                        <div className="rep-met__unit">{m.unit}</div>
                      </div>
                    ))}
                  </div>
                  <div className="rep-formula">
                    <div className="rep-formula__title">Calculation</div>
                    <div className="rep-formula__line">Emission &nbsp;= Activity Quantity × Emission Factor = {d.emission.toFixed(3)} Mt CO₂e</div>
                    <div className="rep-formula__line">Intensity = Total Emission / Output = {d.intensity.toFixed(4)}</div>
                  </div>
                  <div className="rep-notes">
                    <div className="rep-notes__title">Sector Analysis</div>
                    <p>{NOTES[d.sector]||"No analysis available for this sector."}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── ROOT ─────────────────────────────────────────────────────────
const TABS = ["Overview","Emissions","Intensity","Sectors","Reports"];

export default function App() {
  const [data,      setData]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);
  const [tab,       setTab]       = useState(0);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    fetch("http://localhost:3000/analyze")
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(analyze =>
        fetch("http://localhost:3000/ranking")
          .then(r => r.json())
          .then(ranking => {
            const merged = analyze.map(a => ({ ...a, rank: ranking.find(r => r.sector===a.sector)?.rank||99 }))
                                  .sort((a,b) => a.rank-b.rank);
            setData(merged);
          })
      )
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const total   = data.reduce((s,d)=>s+d.emission,0).toFixed(1);
  const highCnt = data.filter(d=>d.category==="High").length;

  const views = [
    <Overview  data={data} />,
    <Emissions data={data} />,
    <Intensity data={data} />,
    <Sectors   data={data} />,
    <Reports   data={data} />,
  ];

  return (
    <div className={`shell${collapsed?" shell--sm":""}`}>
      <aside className="sidebar">
        <div className="sidebar__brand">
          {!collapsed && <><div className="sidebar__logo">SCFA</div><div className="sidebar__sub">Carbon Footprint Analyser</div></>}
          {collapsed && <div className="sidebar__logo sidebar__logo--sm">S</div>}
          <button className="sidebar__tog" onClick={()=>setCollapsed(c=>!c)}>{collapsed?"→":"←"}</button>
        </div>
        <nav className="sidebar__nav">
          {TABS.map((t,i) => (
            <button key={t} className={`nav-btn${tab===i?" nav-btn--on":""}`} onClick={()=>setTab(i)} title={t}>
              <span className="nav-btn__n">{i+1}</span>
              {!collapsed && <span>{t}</span>}
              {tab===i && <span className="nav-btn__pip"/>}
            </button>
          ))}
        </nav>
        <div className="sidebar__status">
          <span className="live-dot"/>
          {!collapsed && <span className="live-lbl">Live · dynamic data</span>}
        </div>
        {!collapsed && (
          <div className="sidebar__meta">
            <div>Source: Climate Watch 2026</div>
            <div>Backend: Haskell GHC 9.6.7</div>
            <div>Formula: E = Q × EF</div>
          </div>
        )}
      </aside>

      <div className={`main-wrap`}>
        <header className="topbar">
          <div className="topbar__title">{TABS[tab]}</div>
          <div className="topbar__chips">
            <span className="chip chip--yr">2023</span>
            {!loading && !error && (
              <>
                <span className="chip">{total} Mt CO₂e</span>
                <span className="chip chip--warn">{highCnt} High Intensity</span>
              </>
            )}
          </div>
        </header>
        <main className="content">
          {loading && (
            <div className="state-mid">
              <div className="spinner"/>
              <p className="state-txt">Fetching sector data from backend…</p>
            </div>
          )}
          {!loading && error && (
            <div className="state-mid">
              <div className="err-card">
                <div className="err-card__title">Cannot connect to backend</div>
                <p>Ensure the Haskell backend is running on port 3000. Run <code>cabal run</code> then refresh.</p>
                <p style={{marginTop:8,opacity:.7}}>{error}</p>
              </div>
            </div>
          )}
          {!loading && !error && data.length === 0 && (
            <div className="state-mid"><p className="state-txt">No data returned from the backend.</p></div>
          )}
          {!loading && !error && data.length > 0 && views[tab]}
        </main>
      </div>
    </div>
  );
}