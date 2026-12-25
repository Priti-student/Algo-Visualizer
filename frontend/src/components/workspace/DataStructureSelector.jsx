import { motion } from 'framer-motion';
import {
  Boxes,
  GitFork,
  Layers,
  ListOrdered,
  Network,
  SquareStack,
} from 'lucide-react';
import { DATA_STRUCTURES } from '../../data/sampleData';
import { ClayBadge, ClayCard } from '../ui';

const DS_ICONS = {
  array: Boxes,
  'linked-list': ListOrdered,
  stack: SquareStack,
  queue: Layers,
  tree: GitFork,
  graph: Network,
};

export function DataStructureSelector({ selectedId, onSelect }) {
  return (
    <ClayCard elevated className="flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-clay-text">
            Data Structure Selection
          </h3>
          <p className="text-xs text-clay-subtle">
            Choose the underlying structure for visualization
          </p>
        </div>
        <ClayBadge tone="accent">{selectedId}</ClayBadge>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {DATA_STRUCTURES.map((ds) => {
          const Icon = DS_ICONS[ds.id] || Boxes;
          const isSelected = selectedId === ds.id;
          return (
            <motion.button
              key={ds.id}
              type="button"
              onClick={() => onSelect(ds.id)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className={`flex flex-col items-start gap-2 rounded-clay-md p-3.5 text-left transition-all border ${
                isSelected
                  ? 'clay-button-accent border-white/20 shadow-clay-accent'
                  : 'clay-inset border-white/5 hover:border-clay-border-strong'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <Icon
                  className={`h-4 w-4 ${
                    isSelected ? 'text-white' : 'text-clay-cyan'
                  }`}
                />
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[9px] font-mono font-semibold ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-clay-surface text-clay-subtle'
                  }`}
                >
                  {ds.badge}
                </span>
              </div>
              <div>
                <p
                  className={`text-xs font-bold ${
                    isSelected ? 'text-white' : 'text-clay-text'
                  }`}
                >
                  {ds.name}
                </p>
                <p
                  className={`mt-0.5 text-[10px] leading-snug ${
                    isSelected ? 'text-white/80' : 'text-clay-subtle'
                  }`}
                >
                  {ds.shortDesc}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </ClayCard>
  );
}
