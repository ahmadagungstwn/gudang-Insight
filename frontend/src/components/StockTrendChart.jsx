import { useId } from "react";

function createPoints(values, width, height, padding) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;

  return values.map((value, index) => {
    const x = padding + (innerWidth / Math.max(values.length - 1, 1)) * index;
    const normalized = (value - min) / Math.max(max - min, 1);
    const y = padding + innerHeight - normalized * innerHeight;
    return { x, y, value };
  });
}

function pointsToPath(points) {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
}

export function StockTrendChart({ stockTrend }) {
  const titleId = useId();
  const descriptionId = useId();
  const width = 720;
  const height = 164;
  const padding = 22;
  const inboundPoints = createPoints(stockTrend.inbound, width, height, padding);
  const outboundPoints = createPoints(stockTrend.outbound, width, height, padding);
  const inboundLine = pointsToPath(inboundPoints);
  const outboundLine = pointsToPath(outboundPoints);
  const peakValue = Math.max(...stockTrend.inbound);
  const peakIndex = stockTrend.inbound.indexOf(peakValue);
  const peak = inboundPoints[peakIndex];

  return (
    <figure className="trend-panel" aria-labelledby={titleId} aria-describedby={descriptionId}>
      <figcaption className="trend-top">
        <div>
          <h2 id={titleId}>Pergerakan Stok 7 Hari</h2>
          <p id={descriptionId}>Perbandingan barang masuk dan keluar per hari.</p>
        </div>
        <dl className="trend-metrics">
          <div>
            <dt>Total masuk</dt>
            <dd className="text-inbound">{stockTrend.inboundTotal}</dd>
          </div>
          <div>
            <dt>Total keluar</dt>
            <dd className="text-outbound">{stockTrend.outboundTotal}</dd>
          </div>
          <div>
            <dt>Netto</dt>
            <dd>{stockTrend.netTotal >= 0 ? "+" : ""}{stockTrend.netTotal}</dd>
          </div>
        </dl>
      </figcaption>

      <div className="chart-card">
        <div className="chart-legend" aria-hidden="true">
          <span><i className="legend-line inbound" />Masuk</span>
          <span><i className="legend-line outbound" />Keluar</span>
          <span className="chart-peak-label">{stockTrend.peakDay}</span>
        </div>

        <svg
          className="trend-svg"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Tren stok tujuh hari. Total masuk ${stockTrend.inboundTotal}, total keluar ${stockTrend.outboundTotal}, netto ${stockTrend.netTotal}.`}
        >
          {[44, 82, 120].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2={width}
              y2={y}
              className="chart-grid-line"
            />
          ))}
          <path className="trend-line trend-line-inbound" d={inboundLine} />
          <path className="trend-line trend-line-outbound" d={outboundLine} />
          <circle className="trend-peak" cx={peak.x} cy={peak.y} r="5" />
        </svg>

        <div className="chart-days" aria-hidden="true">
          {stockTrend.days.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
      </div>
    </figure>
  );
}
