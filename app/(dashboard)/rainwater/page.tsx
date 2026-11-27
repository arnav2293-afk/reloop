'use client';
import { useEffect, useState } from 'react';
import { CloudRain, Droplets, IndianRupee, TrendingUp, Building2, Ruler, Wind } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from 'recharts';
import TopBar from '../../components/TopBar';
import StatCard from '../../components/StatCard';
import AlertBanner from '../../components/AlertBanner';

const forecastData = [
  { month: 'Jul', forecast: 180 }, { month: 'Aug', forecast: 240 },
  { month: 'Sep', forecast: 210 }, { month: 'Oct', forecast: 95 },
  { month: 'Nov', forecast: 30  }, { month: 'Dec', forecast: 10  },
];

export default function RainwaterPage() {
  const [apiData, setApiData] = useState<any>(null);
  const [area,    setArea]    = useState(2400);
  const [rain,    setRain]    = useState(180);
  const [runoff,  setRunoff]  = useState(0.85);

  useEffect(() => {
    fetch('/api/rainwater').then(r => r.json()).then(setApiData).catch(() => {});
  }, []);

  const scrollToForecast = () =>
    document.getElementById('forecast-chart')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const rawHarvested = area * rain * runoff;
  const harvested  = rawHarvested.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  const tankRec = (Math.ceil((rawHarvested * 0.25) / 1000) * 1000).toLocaleString('en-IN');
  const flushes = Math.floor(rawHarvested / 6).toLocaleString('en-IN');
  const landscape = Math.floor(rawHarvested / 10).toLocaleString('en-IN');
  const cooling = Math.floor(rawHarvested / 15).toLocaleString('en-IN');
  const floorWash = Math.floor(rawHarvested / 2).toLocaleString('en-IN');
  const vehicles = Math.floor(rawHarvested / 100).toLocaleString('en-IN');

  const buildings  = apiData?.buildings  || [];
  const chartData  = apiData?.rainfall   || [];
  const stats      = apiData?.stats      || {};
  const waterSaved = Number(stats.water_saved_liters || 9200);

  return (
    <div>
      <TopBar title="Rainwater AI" date="June 2026" />
      <AlertBanner message="Monsoon season approaching — high harvest potential in Jul–Sep" action="View Forecast" onAction={scrollToForecast} />

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4 lg:gap-4 mb-6">
        <StatCard label="Water Saved This Month" value={(waterSaved/1000).toFixed(1)} unit="K L" change="+34%" changeType="up" icon={Droplets} color="blue" />
        <StatCard label="Harvest Potential (Jul)" value="4,200" unit="L" change="Forecast" changeType="info" icon={CloudRain} color="green" />
        <StatCard label="Municipal Water Saved"   value={`₹${(waterSaved * 2).toLocaleString('en-IN')}`} change="+28%" changeType="up" icon={IndianRupee} color="amber" />
        <StatCard label="Forecast Accuracy"       value="91" unit="%" change="Stable" changeType="stable" icon={TrendingUp} color="blue" />
      </div>

      <div className="flex flex-col gap-5 lg:flex-row mb-6">
        {/* Forecast Chart */}
        <div id="forecast-chart" className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-display font-semibold text-[16px] mb-4" style={{ color: '#17211C' }}>Rainfall forecast — Prophet model (H2 2026)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={forecastData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE4" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#5E6A65', fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#5E6A65', fontSize: 12 }} tickFormatter={v => `${v}mm`} />
              <Tooltip formatter={(v: any) => [`${v} mm`, 'Forecast']} contentStyle={{ borderRadius: 8, border: '1px solid #E2DFD7' }} />
              <Area type="monotone" dataKey="forecast" stroke="#1863DC" fill="#EAF1FD" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Live Calculator */}
        <div className="w-full lg:w-72 lg:flex-shrink-0 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-display font-semibold text-[16px] mb-4" style={{ color: '#17211C' }}>Harvest calculator</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: '#5E6A65' }}>Catchment Area (m²)</label>
              <input type="number" value={area} onChange={e => setArea(Number(e.target.value))}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-blue-400" />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: '#5E6A65' }}>Rainfall (mm)</label>
              <input type="number" value={rain} onChange={e => setRain(Number(e.target.value))}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-blue-400" />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: '#5E6A65' }}>Runoff Coefficient</label>
              <input type="number" value={runoff} onChange={e => setRunoff(Number(e.target.value))} step={0.01} min={0} max={1}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-blue-400" />
            </div>
            <div className="rounded-xl p-3" style={{ background: '#EAF1FD' }}>
              <div className="text-xs mb-1" style={{ color: '#5E6A65' }}>Total Water Collected</div>
              <div className="text-xl font-bold transition-all" style={{ color: '#1863DC', fontFamily: 'var(--font-display)' }}>{harvested} L</div>
              <div className="text-xs mt-1" style={{ color: '#5E6A65' }}>Estimated harvestable this month</div>
            </div>
          </div>
        </div>
      </div>

      {/* AI RECOMMENDATIONS - FULL WIDTH */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <h3 className="font-display font-semibold text-[16px] mb-5" style={{ color: '#17211C' }}>AI recommendations: efficient usage & storage</h3>
        
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
          <div className="p-4 rounded-xl col-span-5 md:col-span-1 border border-green-100" style={{ background: '#EAF5EF' }}>
            <div className="text-xs font-bold mb-1 uppercase" style={{ color: '#0E6B4E' }}>Optimal Tank Size</div>
            <div className="text-2xl font-bold mb-2" style={{ color: '#17211C' }}>{tankRec} <span className="text-sm font-medium">L</span></div>
            <div className="text-xs text-gray-600">Includes a 25% safety buffer for peak monsoon downpours.</div>
          </div>
          
          <div className="col-span-5 md:col-span-4 grid grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex flex-col justify-center">
              <div className="text-lg mb-1">🚽</div>
              <div className="text-xs font-medium text-gray-500 mb-0.5">Toilet Flushing</div>
              <div className="text-lg font-bold" style={{ color: '#1863DC' }}>{flushes} <span className="text-xs font-medium text-gray-500">uses</span></div>
            </div>
            <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex flex-col justify-center">
              <div className="text-lg mb-1">🌱</div>
              <div className="text-xs font-medium text-gray-500 mb-0.5">Landscaping</div>
              <div className="text-lg font-bold" style={{ color: '#1863DC' }}>{landscape} <span className="text-xs font-medium text-gray-500">m² coverage</span></div>
            </div>
            <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex flex-col justify-center">
              <div className="text-lg mb-1">❄️</div>
              <div className="text-xs font-medium text-gray-500 mb-0.5">Cooling Towers</div>
              <div className="text-lg font-bold" style={{ color: '#1863DC' }}>{cooling} <span className="text-xs font-medium text-gray-500">hrs runtime</span></div>
            </div>
            <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex flex-col justify-center">
              <div className="text-lg mb-1">🧹</div>
              <div className="text-xs font-medium text-gray-500 mb-0.5">Floor Washing</div>
              <div className="text-lg font-bold" style={{ color: '#1863DC' }}>{floorWash} <span className="text-xs font-medium text-gray-500">m² area</span></div>
            </div>
            <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex flex-col justify-center">
              <div className="text-lg mb-1">🚌</div>
              <div className="text-xs font-medium text-gray-500 mb-0.5">Vehicle Washing</div>
              <div className="text-lg font-bold" style={{ color: '#1863DC' }}>{vehicles} <span className="text-xs font-medium text-gray-500">campus buses</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Buildings Cards */}
      <div className="flex flex-col gap-5 lg:flex-row mb-6">
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-display font-semibold text-[16px] mb-4" style={{ color: '#17211C' }}>Campus buildings — harvest potential</h3>
          {buildings.length === 0 ? (
            <div className="text-sm text-gray-400 text-center py-6">Loading buildings…</div>
          ) : (() => {
            const maxPotential = Math.max(...buildings.map((b: any) => Number(b.monthly_potential)));
            return (
              <div className="grid grid-cols-2 gap-3">
                {buildings.map((b: any, i: number) => {
                  const pct = Math.round((Number(b.monthly_potential) / maxPotential) * 100);
                  const runoff = Number(b.runoff_coefficient);
                  const runoffColor = runoff >= 0.85 ? '#0E6B4E' : runoff >= 0.7 ? '#B45309' : '#C62828';
                  const runoffBg   = runoff >= 0.85 ? '#EAF5EF' : runoff >= 0.7 ? '#FCF3E6' : '#FEF2F2';
                  return (
                    <div key={i} className="rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow" style={{ background: '#FAF9F6' }}>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#EAF1FD' }}>
                            <Building2 size={15} style={{ color: '#1863DC' }} />
                          </div>
                          <div className="font-bold text-sm leading-tight" style={{ color: '#17211C' }}>{b.name}</div>
                        </div>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ color: runoffColor, background: runoffBg }}>
                          RC {runoff}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 mb-3 text-xs" style={{ color: '#5E6A65' }}>
                        <span className="flex items-center gap-1"><Ruler size={11} /> {Number(b.catchment_area_m2).toLocaleString('en-IN')} m²</span>
                        <span className="flex items-center gap-1"><Wind size={11} /> Runoff {runoff}</span>
                      </div>

                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-xs" style={{ color: '#5E6A65' }}>Monthly Potential</span>
                        <span className="text-sm font-bold" style={{ color: '#1863DC' }}>
                          {Number(b.monthly_potential).toLocaleString('en-IN')} L
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full" style={{ background: '#EAF1FD' }}>
                        <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, background: '#1863DC' }} />
                      </div>
                      <div className="text-xs mt-1 text-right" style={{ color: '#5E6A65' }}>{pct}% of campus peak</div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>

        <div className="w-full lg:w-72 lg:flex-shrink-0 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-display font-semibold text-[16px] mb-4" style={{ color: '#17211C' }}>Harvested — 2026</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={chartData.length ? chartData : [{ month: 'No data', harvested: 0 }]} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE4" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#5E6A65', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#5E6A65', fontSize: 11 }} tickFormatter={v => `${v}K`} />
              <Tooltip formatter={(v: any) => [`${v}K L`, 'Harvested']} contentStyle={{ borderRadius: 8 }} />
              <Bar dataKey="harvested" fill="#1863DC" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
