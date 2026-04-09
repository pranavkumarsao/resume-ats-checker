'use client';

import { useState, useRef, useEffect } from 'react';
import { atsProfiles, atsCategories } from '@/lib/ats-profiles';

interface Props {
  selectedATS: string;
  onSelect: (id: string) => void;
}

export default function ATSSelector({ selectedATS, onSelect }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selected = atsProfiles.find((a) => a.id === selectedATS);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = atsProfiles.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.description.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = atsCategories.map((cat) => ({
    ...cat,
    systems: filtered.filter((a) => a.category === cat.id),
  })).filter((g) => g.systems.length > 0);

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        Select ATS System
      </label>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 border border-gray-200 rounded-xl text-left hover:border-gray-300 transition-colors bg-white"
      >
        <div>
          <span className="text-sm font-medium text-gray-900">
            {selected?.name || 'Select an ATS'}
          </span>
          {selected && (
            <span className="block text-xs text-gray-500 mt-0.5 line-clamp-1">
              {selected.description}
            </span>
          )}
        </div>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#9CA3AF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`transition-transform flex-shrink-0 ml-2 ${isOpen ? 'rotate-180' : ''}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1.5 bg-white border border-gray-200 rounded-xl shadow-lg max-h-80 overflow-hidden">
          <div className="p-2 border-b border-gray-100">
            <input
              type="text"
              placeholder="Search ATS systems..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-primary-400 focus:ring-1 focus:ring-primary-100"
              autoFocus
            />
          </div>
          <div className="overflow-y-auto max-h-60">
            {grouped.map((group) => (
              <div key={group.id}>
                <div className="px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50/80 sticky top-0">
                  {group.label}
                </div>
                {group.systems.map((ats) => (
                  <button
                    key={ats.id}
                    type="button"
                    onClick={() => {
                      onSelect(ats.id);
                      setIsOpen(false);
                      setSearch('');
                    }}
                    className={`w-full px-3 py-2.5 text-left hover:bg-gray-50 transition-colors flex items-center justify-between ${
                      selectedATS === ats.id ? 'bg-primary-50' : ''
                    }`}
                  >
                    <div>
                      <span className="text-sm font-medium text-gray-900">
                        {ats.name}
                      </span>
                      <span className="block text-xs text-gray-500 mt-0.5 line-clamp-1">
                        {ats.description}
                      </span>
                    </div>
                    {selectedATS === ats.id && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2FA084" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 ml-2">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            ))}
            {grouped.length === 0 && (
              <div className="px-3 py-6 text-center text-sm text-gray-400">
                No ATS systems found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
