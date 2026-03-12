function createPath(values, width, height, padding) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;

  return values
    .map((value, index) => {
      const x = padding + (innerWidth / (values.length - 1)) * index;
      const normalized = (value - min) / Math.max(max - min, 1);
      const y = padding + innerHeight - normalized * innerHeight;
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");
}

function createAreaPath(values, width, height, padding) {
  const line = createPath(values, width, height, padding);
  const innerWidth = width - padding * 2;
  const startX = padding;
  const endX = padding + innerWidth;
  const baseline = height - padding;
  return `${line} L ${endX} ${baseline} L ${startX} ${baseline} Z`;
}

export function StockTrendChart({ stockTrend }) {
  const width = 720;
  const height = 132;
  const padding = 18;
  const inboundLine = createPath(stockTrend.inbound, width, height, padding);
  const inboundArea = createAreaPath(stockTrend.inbound, width, height, padding);
  const outboundLine = createPath(stockTrend.outbound, width, height, padding);
  const peakIndex = stockTrend.inbound.indexOf(Math.max(...stockTrend.inbound));
  const peakX = padding + ((width - padding * 2) / (stockTrend.days.length - 1)) * peakIndex;

  return (
    <div className="trend-panel">
      <div className="trend-top">
        <div>
          <h2>Pergerakan Stok 7 Hari</h2>
          <p>Masuk vs keluar per hari dengan tren mingguan.</p>
        </div>
        <div className="trend-metrics">
          <div className="metric-chip is-inbound">
            <span>Total Masuk</span>
            <strong>{stockTrend.inboundTotal}</strong>
          </div>
          <div className="metric-chip is-outbound">
            <span>Total Keluar</span>
            <strong>{stockTrend.outboundTotal}</strong>
          </div>
          <div className="metric-chip">
            <span>Netto</span>
            <strong>+{stockTrend.netTotal}</strong>
          </div>
        </div>
      </div>

      <div className="chart-card">
        <div className="chart-legend">
          <div className="legend-group">
            <span className="legend-item">
              <i className="legend-dot inbound" />
              Masuk
            </span>
            <span className="legend-item">
              <i className="legend-dot outbound" />
              Keluar
            </span>
          </div>
          <span>{stockTrend.peakDay}</span>
        </div>

        <svg className="trend-svg" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="inboundArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#21d3c7" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#21d3c7" stopOpacity="0" />
            </linearGradient>
            <filter id="inboundGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {[30, 64, 98].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2={width}
              y2={y}
              stroke="rgba(125,145,165,0.14)"
              strokeWidth="1"
            />
          ))}

          <path className="trend-area" d={inboundArea} fill="url(#inboundArea)" />
          <path
            className="trend-line trend-line-inbound"
            d={inboundLine}
            fill="none"
            stroke="#21d3c7"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#inboundGlow)"
          />
          <path
            className="trend-line trend-line-outbound"
            d={outboundLine}
            fill="none"
            stroke="#7aa7ff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <circle className="trend-peak trend-peak-core" cx={peakX} cy="28" r="6" fill="#21d3c7" />
          <circle className="trend-peak trend-peak-halo" cx={peakX} cy="28" r="14" fill="#21d3c7" opacity="0.18" />
          <rect
            className="trend-callout"
            x={Math.max(16, peakX - 44)}
            y="20"
            width="88"
            height="24"
            rx="12"
            fill="rgba(13,20,28,0.95)"
            stroke="rgba(33,211,199,0.18)"
          />
          <text
            className="trend-callout-text"
            x={peakX}
            y="36"
            fill="#e9fdf8"
            fontSize="10"
            textAnchor="middle"
            fontFamily="Manrope"
            fontWeight="700"
          >
            {stockTrend.peakLabel}
          </text>
        </svg>

        <div className="chart-days">
          {stockTrend.days.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
