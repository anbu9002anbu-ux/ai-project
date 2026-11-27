import type { VitalRecord } from '../types.ts';

interface HealthChartsProps {
  vitals: VitalRecord[];
  showEnglish: boolean;
}

function formatShortDay(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('ta-IN', { day: 'numeric', month: 'short' });
}

export function HealthCharts({ vitals, showEnglish }: HealthChartsProps) {
  const recent = vitals.slice(-7);
  const bpRecords = recent.filter((v) => v.systolic && v.diastolic);
  const sugarRecords = recent.filter((v) => v.sugarLevel);

  const width = 560;
  const height = 240;
  const padX = 48;
  const padTop = 34;
  const padBottom = 46;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Blood Pressure Chart */}
      <div className="bg-white border-2 border-slate-200 rounded-2xl p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              ரத்த அழுத்தம் (BP) வரைபடம்
            </h3>
            {showEnglish && (
              <p className="text-sm text-slate-600 font-medium">
                Blood Pressure Trend · Last {bpRecords.length} Readings
              </p>
            )}
          </div>
          <div className="flex items-center gap-4 text-sm font-semibold text-slate-700">
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-3.5 h-3.5 rounded-sm bg-teal-700" />
              மேல் (Sys)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-3.5 h-3.5 rounded-sm bg-sky-600" />
              கீழ் (Dia)
            </span>
          </div>
        </div>

        {bpRecords.length === 0 ? (
          <div className="h-[220px] flex items-center justify-center text-lg text-slate-600">
            BP பதிவுகள் இன்னும் இல்லை
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto min-w-[340px]"
              role="img"
              aria-label="Blood Pressure Weekly Chart"
            >
              {/* Safe reference band (100 - 135 systolic) */}
              {(() => {
                const minVal = 60;
                const maxVal = 170;
                const yFor = (val: number) =>
                  padTop + plotH - ((val - minVal) / (maxVal - minVal)) * plotH;

                const sysPoints = bpRecords.map((r, idx) => {
                  const x =
                    bpRecords.length === 1
                      ? padX + plotW / 2
                      : padX + (idx / (bpRecords.length - 1)) * plotW;
                  return { x, y: yFor(r.systolic || 120), val: r.systolic || 120, date: r.recordedAt };
                });

                const diaPoints = bpRecords.map((r, idx) => {
                  const x =
                    bpRecords.length === 1
                      ? padX + plotW / 2
                      : padX + (idx / (bpRecords.length - 1)) * plotW;
                  return { x, y: yFor(r.diastolic || 80), val: r.diastolic || 80 };
                });

                const sysPath = sysPoints
                  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
                  .join(' ');
                const diaPath = diaPoints
                  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
                  .join(' ');

                const safeTop = yFor(135);
                const safeBottom = yFor(100);

                return (
                  <>
                    <rect
                      x={padX}
                      y={safeTop}
                      width={plotW}
                      height={Math.max(4, safeBottom - safeTop)}
                      fill="#ECFDF5"
                      rx="6"
                    />
                    {[80, 120, 160].map((tick) => (
                      <g key={tick}>
                        <line
                          x1={padX}
                          y1={yFor(tick)}
                          x2={width - padX}
                          y2={yFor(tick)}
                          stroke="#E2E8F0"
                          strokeDasharray="4 4"
                        />
                        <text
                          x={padX - 10}
                          y={yFor(tick) + 5}
                          textAnchor="end"
                          className="fill-slate-600 text-[13px] font-mono font-bold"
                        >
                          {tick}
                        </text>
                      </g>
                    ))}

                    {bpRecords.length > 1 && (
                      <>
                        <path
                          d={sysPath}
                          fill="none"
                          stroke="#0F766E"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d={diaPath}
                          fill="none"
                          stroke="#0284C7"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </>
                    )}

                    {sysPoints.map((p, i) => (
                      <g key={`sys-${i}`}>
                        <circle cx={p.x} cy={p.y} r="7" fill="#0F766E" stroke="#FFFFFF" strokeWidth="2.5" />
                        <text
                          x={p.x}
                          y={p.y - 14}
                          textAnchor="middle"
                          className="fill-slate-900 text-[14px] font-mono font-bold"
                        >
                          {p.val}
                        </text>
                        <text
                          x={p.x}
                          y={height - 12}
                          textAnchor="middle"
                          className="fill-slate-700 text-[12px] font-semibold"
                        >
                          {formatShortDay(p.date)}
                        </text>
                      </g>
                    ))}

                    {diaPoints.map((p, i) => (
                      <g key={`dia-${i}`}>
                        <circle cx={p.x} cy={p.y} r="6.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2.5" />
                        <text
                          x={p.x}
                          y={p.y + 22}
                          textAnchor="middle"
                          className="fill-sky-900 text-[14px] font-mono font-bold"
                        >
                          {p.val}
                        </text>
                      </g>
                    ))}
                  </>
                );
              })()}
            </svg>
          </div>
        )}
      </div>

      {/* Blood Sugar Chart */}
      <div className="bg-white border-2 border-slate-200 rounded-2xl p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              சர்க்கரை அளவு (Sugar) வரைபடம்
            </h3>
            {showEnglish && (
              <p className="text-sm text-slate-600 font-medium">
                Blood Sugar (mg/dL) · Last {sugarRecords.length} Readings
              </p>
            )}
          </div>
          <div className="text-sm font-semibold text-slate-700">
            <span>இயல்பு: 80–160 mg/dL</span>
          </div>
        </div>

        {sugarRecords.length === 0 ? (
          <div className="h-[220px] flex items-center justify-center text-lg text-slate-600">
            சர்க்கரை பதிவுகள் இன்னும் இல்லை
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto min-w-[340px]"
              role="img"
              aria-label="Blood Sugar Weekly Chart"
            >
              {(() => {
                const minVal = 60;
                const maxVal = Math.max(240, ...sugarRecords.map((r) => (r.sugarLevel || 120) + 20));
                const yFor = (val: number) =>
                  padTop + plotH - ((val - minVal) / (maxVal - minVal)) * plotH;
                const barWidth = Math.min(46, Math.max(24, plotW / (sugarRecords.length * 1.8)));

                return (
                  <>
                    {[100, 140, 180].map((tick) => (
                      <g key={tick}>
                        <line
                          x1={padX}
                          y1={yFor(tick)}
                          x2={width - padX}
                          y2={yFor(tick)}
                          stroke="#E2E8F0"
                          strokeDasharray="4 4"
                        />
                        <text
                          x={padX - 10}
                          y={yFor(tick) + 5}
                          textAnchor="end"
                          className="fill-slate-600 text-[13px] font-mono font-bold"
                        >
                          {tick}
                        </text>
                      </g>
                    ))}

                    {sugarRecords.map((r, idx) => {
                      const val = r.sugarLevel || 120;
                      const xCenter =
                        sugarRecords.length === 1
                          ? padX + plotW / 2
                          : padX + (idx + 0.5) * (plotW / sugarRecords.length);
                      const yTop = yFor(val);
                      const yBase = padTop + plotH;
                      const barColor = val > 180 ? '#B45309' : '#0F766E';

                      return (
                        <g key={r.id}>
                          <rect
                            x={xCenter - barWidth / 2}
                            y={yTop}
                            width={barWidth}
                            height={Math.max(8, yBase - yTop)}
                            rx="8"
                            fill={barColor}
                          />
                          <text
                            x={xCenter}
                            y={yTop - 10}
                            textAnchor="middle"
                            className="fill-slate-900 text-[15px] font-mono font-bold"
                          >
                            {val}
                          </text>
                          <text
                            x={xCenter}
                            y={height - 12}
                            textAnchor="middle"
                            className="fill-slate-700 text-[12px] font-semibold"
                          >
                            {formatShortDay(r.recordedAt)}
                          </text>
                        </g>
                      );
                    })}
                  </>
                );
              })()}
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
