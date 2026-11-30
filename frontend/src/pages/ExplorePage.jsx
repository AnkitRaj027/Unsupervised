import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, RotateCcw, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { fetchResources, fetchFilters } from '../services/api';
import ResourceCard from '../components/ResourceCard';
import ResourceDetailModal from '../components/ResourceDetailModal';

export default function ExplorePage({ initialQuery = '', initialFilters = {} }) {
  // Filters State
  const [query, setQuery] = useState(initialQuery);
  const [selectedTopic, setSelectedTopic] = useState(initialFilters.topic || '');
  const [selectedAudience, setSelectedAudience] = useState(initialFilters.audience || '');
  const [selectedReadingLevel, setSelectedReadingLevel] = useState(initialFilters.reading_level || '');
  const [selectedContentType, setSelectedContentType] = useState(initialFilters.content_type || '');
  const [selectedComplexity, setSelectedComplexity] = useState(initialFilters.complexity || '');
  const [sortBy, setSortBy] = useState('default');
  const [page, setPage] = useState(1);

  // Data & Options State
  const [filterOptions, setFilterOptions] = useState({
    topics: [],
    content_types: [],
    reading_levels: [],
    target_audiences: []
  });
  const [resourcesData, setResourcesData] = useState({ items: [], total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [selectedResourceId, setSelectedResourceId] = useState(null);

  // Load filter options on mount
  useEffect(() => {
    fetchFilters()
      .then(setFilterOptions)
      .catch((err) => console.error('Failed to load filter options', err));
  }, []);

  // Fetch resources when query, filters, sort, or page change
  useEffect(() => {
    setLoading(true);
    const params = {
      query,
      topic: selectedTopic,
      target_audience: selectedAudience,
      reading_level: selectedReadingLevel,
      content_type: selectedContentType,
      complexity: selectedComplexity ? parseInt(selectedComplexity, 10) : undefined,
      sort_by: sortBy,
      page,
      page_size: 12
    };

    fetchResources(params)
      .then((data) => {
        setResourcesData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching resources:', err);
        setLoading(false);
      });
  }, [query, selectedTopic, selectedAudience, selectedReadingLevel, selectedContentType, selectedComplexity, sortBy, page]);

  // Reset all filters
  const handleResetFilters = () => {
    setQuery('');
    setSelectedTopic('');
    setSelectedAudience('');
    setSelectedReadingLevel('');
    setSelectedContentType('');
    setSelectedComplexity('');
    setSortBy('default');
    setPage(1);
  };

  const hasActiveFilters = query || selectedTopic || selectedAudience || selectedReadingLevel || selectedContentType || selectedComplexity;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in text-primary">
      {/* Search & Filter Control Panel */}
      <div className="bg-dark-card rounded-md p-4 border border-dark-border shadow-card space-y-3.5">
        {/* Main Search Row */}
        <div className="flex flex-col md:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search concepts, topics, or keywords (e.g. 'albedo', 'tundra food web', 'salinity')..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-8 py-2 rounded bg-dark-bg border border-dark-border text-xs sm:text-sm text-primary placeholder-muted focus:outline-none focus:border-teal-500 font-sans"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-primary"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-muted shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-2.5 py-2 rounded bg-dark-bg border border-dark-border text-xs text-secondary focus:outline-none focus:border-teal-500 font-mono"
            >
              <option value="default">Default Catalog Order</option>
              {query && <option value="relevance">Similarity Relevance</option>}
              <option value="complexity_asc">Complexity: Low to High</option>
              <option value="complexity_desc">Complexity: High to Low</option>
              <option value="title_asc">Title: A to Z</option>
              <option value="word_count_desc">Word Count: High to Low</option>
            </select>

            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="flex items-center gap-1 px-2.5 py-2 rounded bg-dark-bg border border-dark-border hover:bg-dark-border text-secondary hover:text-primary text-xs font-mono transition-colors"
                title="Reset all filters"
              >
                <RotateCcw className="w-3 h-3 text-muted" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Dropdowns Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 pt-2.5 border-t border-dark-border text-xs">
          {/* Topic */}
          <div>
            <label className="block text-[10px] uppercase font-mono text-muted mb-1">Discipline</label>
            <select
              value={selectedTopic}
              onChange={(e) => { setSelectedTopic(e.target.value); setPage(1); }}
              className="w-full p-1.5 rounded bg-dark-bg border border-dark-border text-secondary truncate focus:border-teal-500"
            >
              <option value="">All Topics (10)</option>
              {filterOptions.topics.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Audience */}
          <div>
            <label className="block text-[10px] uppercase font-mono text-muted mb-1">Audience</label>
            <select
              value={selectedAudience}
              onChange={(e) => { setSelectedAudience(e.target.value); setPage(1); }}
              className="w-full p-1.5 rounded bg-dark-bg border border-dark-border text-secondary capitalize focus:border-teal-500"
            >
              <option value="">All Audiences (5)</option>
              {filterOptions.target_audiences.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          {/* Reading Level */}
          <div>
            <label className="block text-[10px] uppercase font-mono text-muted mb-1">Reading Tier</label>
            <select
              value={selectedReadingLevel}
              onChange={(e) => { setSelectedReadingLevel(e.target.value); setPage(1); }}
              className="w-full p-1.5 rounded bg-dark-bg border border-dark-border text-secondary capitalize focus:border-teal-500"
            >
              <option value="">All Tiers (3)</option>
              {filterOptions.reading_levels.map((lvl) => (
                <option key={lvl} value={lvl}>{lvl}</option>
              ))}
            </select>
          </div>

          {/* Content Type */}
          <div>
            <label className="block text-[10px] uppercase font-mono text-muted mb-1">Format</label>
            <select
              value={selectedContentType}
              onChange={(e) => { setSelectedContentType(e.target.value); setPage(1); }}
              className="w-full p-1.5 rounded bg-dark-bg border border-dark-border text-secondary focus:border-teal-500"
            >
              <option value="">All Formats (5)</option>
              {filterOptions.content_types.map((ct) => (
                <option key={ct} value={ct}>{ct}</option>
              ))}
            </select>
          </div>

          {/* Complexity */}
          <div>
            <label className="block text-[10px] uppercase font-mono text-muted mb-1">Complexity</label>
            <select
              value={selectedComplexity}
              onChange={(e) => { setSelectedComplexity(e.target.value); setPage(1); }}
              className="w-full p-1.5 rounded bg-dark-bg border border-dark-border text-secondary focus:border-teal-500"
            >
              <option value="">All Levels (1-5)</option>
              {[1, 2, 3, 4, 5].map((lvl) => (
                <option key={lvl} value={lvl}>Level {lvl}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-dark-border text-xs">
            <span className="text-[11px] text-muted font-mono mr-1">Active:</span>
            {selectedTopic && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-dark-bg text-teal-400 text-[11px] font-mono border border-teal-500/30">
                Topic: {selectedTopic}
                <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => setSelectedTopic('')} />
              </span>
            )}
            {selectedAudience && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-dark-bg text-teal-400 text-[11px] font-mono border border-teal-500/30 capitalize">
                Audience: {selectedAudience}
                <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => setSelectedAudience('')} />
              </span>
            )}
            {selectedReadingLevel && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-dark-bg text-teal-400 text-[11px] font-mono border border-teal-500/30 capitalize">
                Tier: {selectedReadingLevel}
                <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => setSelectedReadingLevel('')} />
              </span>
            )}
            {selectedContentType && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-dark-bg text-teal-400 text-[11px] font-mono border border-teal-500/30">
                Format: {selectedContentType}
                <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => setSelectedContentType('')} />
              </span>
            )}
            {selectedComplexity && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-dark-bg text-teal-400 text-[11px] font-mono border border-teal-500/30">
                Complexity: Level {selectedComplexity}
                <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => setSelectedComplexity('')} />
              </span>
            )}
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-muted font-mono px-0.5">
        <div>
          Showing <strong className="text-primary">{resourcesData.total}</strong> matching resources
          {query && <span> for "<span className="text-teal-400">{query}</span>"</span>}
        </div>
        <div>
          Page {page} of {resourcesData.total_pages || 1}
        </div>
      </div>

      {/* Grid or Skeletons */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-dark-card rounded-md border border-dark-border p-4 space-y-3 animate-pulse">
              <div className="h-3 w-20 bg-dark-bg rounded" />
              <div className="h-4 w-3/4 bg-dark-bg rounded" />
              <div className="h-3 w-24 bg-dark-bg rounded" />
              <div className="h-10 w-full bg-dark-bg/60 rounded" />
            </div>
          ))}
        </div>
      ) : resourcesData.items.length === 0 ? (
        <div className="bg-dark-card rounded-md p-10 text-center border border-dark-border space-y-3">
          <div className="w-9 h-9 rounded bg-dark-bg text-muted flex items-center justify-center mx-auto">
            <Search className="w-4 h-4 stroke-[1.75]" />
          </div>
          <h3 className="font-semibold text-primary text-sm">No matching resources found</h3>
          <p className="text-secondary text-xs max-w-sm mx-auto">
            Try adjusting your search terms or clearing some filters to explore more of the polar science collection.
          </p>
          <button
            onClick={handleResetFilters}
            className="px-3 py-1.5 rounded bg-teal-500 text-dark-bg font-semibold text-xs transition-colors"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {resourcesData.items.map((resource) => (
            <ResourceCard
              key={resource.resource_id}
              resource={resource}
              onSelect={(id) => setSelectedResourceId(id)}
            />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {resourcesData.total_pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="flex items-center gap-1 px-3 py-1.5 rounded border border-dark-border bg-dark-card text-xs font-mono text-secondary hover:text-primary hover:bg-dark-border disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          <span className="text-xs font-mono text-muted px-3">
            {page} / {resourcesData.total_pages}
          </span>

          <button
            disabled={page >= resourcesData.total_pages}
            onClick={() => setPage((p) => Math.min(resourcesData.total_pages, p + 1))}
            className="flex items-center gap-1 px-3 py-1.5 rounded border border-dark-border bg-dark-card text-xs font-mono text-secondary hover:text-primary hover:bg-dark-border disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Modal */}
      {selectedResourceId && (
        <ResourceDetailModal
          resourceId={selectedResourceId}
          onClose={() => setSelectedResourceId(null)}
          onSelectResource={(id) => setSelectedResourceId(id)}
        />
      )}
    </div>
  );
}