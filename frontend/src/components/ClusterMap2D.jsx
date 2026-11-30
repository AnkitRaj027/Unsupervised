import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { Compass, Search, X } from 'lucide-react';

const CLUSTER_COLORS = [
  '#14B8A6', // Teal
  '#38BDF8', // Sky
  '#A78BFA', // Violet
  '#F59E0B', // Amber
  '#F472B6', // Pink
  '#34D399', // Emerald
  '#60A5FA', // Blue
  '#FB7185', // Rose
  '#FBBF24', // Yellow
  '#818CF8', // Indigo
];

function CustomTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  const isCentroid = item.isCentroid;

  return (
    <div className="bg-[#111827] border border-dark-border rounded px-3 py-2.5 shadow-lg max-w-xs text-xs space-y-1">
      {isCentroid ? (
        <>
          <div className="font-mono text-[10px] uppercase text-teal-400">
            Cluster #{item.cluster_id} Centroid
          </div>
          <div className="font-semibold text-primary leading-snug">{item.name}</div>
          <div className="text-[11px] text-secondary font-mono">
            {item.dominant_topic} • {item.size} resources
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-teal-400">
            <span>{item.resource_id}</span>
            <span>Cluster #{item.cluster_id}</span>
          </div>
          <div className="font-semibold text-primary leading-snug">{item.title}</div>
          <div className="text-[11px] text-secondary">
            {item.topic} • <span className="capitalize">{item.reading_level}</span> •{' '}
            <span className="capitalize">{item.target_audience}</span>
          </div>
          <div className="text-[10px] text-muted font-mono pt-0.5">
            Click point to open resource details
          </div>
        </>
      )}
    </div>
  );
}

export default function ClusterMap2D({ mapData, onSelectResource }) {
  const [selectedClusterId, setSelectedClusterId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const normalizedQuery = searchTerm.trim().toLowerCase();

  const centroidsWithFlag = useMemo(() => {
    if (!mapData?.centroids) return [];
    return mapData.centroids.map((c) => ({ ...c, isCentroid: true }));
  }, [mapData]);

  const points = mapData?.points || [];

  const handlePointClick = (entry) => {
    const resourceId = entry?.resource_id || entry?.payload?.resource_id;
    if (resourceId && onSelectResource) {
      onSelectResource(resourceId);
    }
  };

  if (!mapData || points.length === 0) {
    return null;
  }

  return (
    <div className="bg-dark-card rounded-md border border-dark-border p-5 shadow-card space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-dark-border pb-3">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-teal-400 tracking-wider">
            <Compass className="w-3.5 h-3.5" />
            <span>2D Semantic Projection</span>
          </div>
          <h2 className="text-base font-semibold text-primary mt-0.5">
            Interactive Resource &amp; Cluster Map
          </h2>
          <p className="text-[11px] text-secondary">
            {mapData.total_points} resources projected via{' '}
            <span className="font-mono text-primary">{mapData.method}</span>. Click any point to
            inspect the resource or filter by cluster below.
          </p>
        </div>

        {/* Highlight search */}
        <div className="relative w-full lg:w-72">
          <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Highlight title or discipline..."
            className="w-full pl-8 pr-7 py-1.5 rounded bg-dark-bg border border-dark-border text-xs text-primary placeholder-muted focus:outline-none focus:border-teal-500"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-primary"
              aria-label="Clear highlight filter"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Cluster Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          onClick={() => setSelectedClusterId(null)}
          className={`px-2.5 py-1 rounded text-[11px] font-mono border transition-colors ${
            selectedClusterId === null
              ? 'bg-teal-500/15 text-teal-400 border-teal-500/40'
              : 'bg-dark-bg text-secondary border-dark-border hover:text-primary'
          }`}
        >
          All Clusters ({mapData.centroids.length})
        </button>

        {mapData.centroids.map((c) => {
          const color = CLUSTER_COLORS[c.cluster_id % CLUSTER_COLORS.length];
          const isActive = selectedClusterId === c.cluster_id;
          return (
            <button
              key={c.cluster_id}
              onClick={() =>
                setSelectedClusterId(isActive ? null : c.cluster_id)
              }
              className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-mono border transition-colors ${
                isActive
                  ? 'bg-dark-bg text-primary border-teal-500/60'
                  : 'bg-dark-bg/60 text-secondary border-dark-border hover:text-primary'
              }`}
              title={c.name}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: color }}
              />
              <span>
                #{c.cluster_id} {c.dominant_topic}
              </span>
              <span className="text-muted">({c.size})</span>
            </button>
          );
        })}
      </div>

      {/* 2D Scatter Plot */}
      <div className="h-[400px] w-full bg-dark-bg/50 rounded border border-dark-border p-2">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 16, right: 20, bottom: 16, left: 10 }}>
            <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey="x"
              name="Dim 1"
              tick={{ fontSize: 10, fill: '#64748B' }}
              stroke="#263244"
              tickLine={false}
            />
            <YAxis
              type="number"
              dataKey="y"
              name="Dim 2"
              tick={{ fontSize: 10, fill: '#64748B' }}
              stroke="#263244"
              tickLine={false}
              width={36}
            />
            <ZAxis range={[48, 48]} />
            <Tooltip
              cursor={{ strokeDasharray: '3 3', stroke: '#475569' }}
              content={<CustomTooltip />}
            />

            {/* Individual Resource Points */}
            <Scatter
              name="Resources"
              data={points}
              onClick={handlePointClick}
              className="cursor-pointer"
            >
              {points.map((pt) => {
                const color = CLUSTER_COLORS[pt.cluster_id % CLUSTER_COLORS.length];
                const matchesCluster =
                  selectedClusterId === null || pt.cluster_id === selectedClusterId;
                const matchesSearch =
                  !normalizedQuery ||
                  pt.title.toLowerCase().includes(normalizedQuery) ||
                  pt.topic.toLowerCase().includes(normalizedQuery) ||
                  pt.resource_id.toLowerCase().includes(normalizedQuery);
                const isHighlighted = matchesCluster && matchesSearch;

                return (
                  <Cell
                    key={pt.resource_id}
                    fill={color}
                    fillOpacity={isHighlighted ? 0.85 : 0.12}
                    stroke={isHighlighted && normalizedQuery ? '#F4F7FA' : 'none'}
                    strokeWidth={isHighlighted && normalizedQuery ? 1.5 : 0}
                  />
                );
              })}
            </Scatter>

            {/* Cluster Centroids */}
            <Scatter
              name="Centroids"
              data={centroidsWithFlag}
              shape="diamond"
              onClick={(entry) => {
                const cid = entry?.cluster_id ?? entry?.payload?.cluster_id;
                if (cid !== undefined) {
                  setSelectedClusterId(selectedClusterId === cid ? null : cid);
                }
              }}
              className="cursor-pointer"
            >
              {centroidsWithFlag.map((c) => {
                const color = CLUSTER_COLORS[c.cluster_id % CLUSTER_COLORS.length];
                const isActive =
                  selectedClusterId === null || selectedClusterId === c.cluster_id;
                return (
                  <Cell
                    key={`centroid-${c.cluster_id}`}
                    fill={color}
                    fillOpacity={isActive ? 1 : 0.25}
                    stroke="#F4F7FA"
                    strokeWidth={1.5}
                  />
                );
              })}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted font-mono">
        <span>Circles: individual resources • White-bordered diamonds: cluster centroids</span>
        <span>Axes represent 2D t-SNE projection of 1500-D TF-IDF vectors</span>
      </div>
    </div>
  );
}
