import { motion } from 'framer-motion';
import {
  Boxes,
  GitFork,
  Hash,
  Layers,
  ListOrdered,
  Network,
  SquareStack,
  Triangle,
  Waypoints,
} from 'lucide-react';
import { DATA_STRUCTURE_LIBRARY } from '../../utils/dataStructureLibrary';
import { ClayBadge, ClayCard } from '../ui';

const DS_ICONS = {
  array: Boxes,
  'linked-list': ListOrdered,
  stack: SquareStack,
  queue: Layers,
  'hash-map': Hash,
  'binary-tree': GitFork,
  heap: Triangle,
  graph: Network,
  trie: Waypoints,
};

export function DataStructureSelector({ selectedId, onSelect }) {
  return (
    <ClayCard elevated className="flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-clay-text">
            Data Structure Library
          </h3>
          <p className="text-xs text-clay-subtle">
            9 reusable structures ready for execution engine integration
          </p>
        </div>
        <ClayBadge tone="accent">{selectedId}</ClayBadge>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-9">
        {DATA_STRUCTURE_LIBRARY.map((ds) => {
          const Icon = DS_ICONS[ds.id] || Boxes;
          const isSelected = selectedId === ds.id;
          return (
            <motion.button
              key={ds.id}
              type="button"
              onClick={() => onSelect(ds.id)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className={`flex flex-col items-start gap-2 rounded-clay-md p-3 text-left transition-all border ${
                isSelected
                  ? 'clay-button-accent border-white/20 shadow-clay-accent'
                  : 'clay-inset border-white/5 hover:border-clay-border-strong'
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  isSelected ? 'text-white' : 'text-clay-cyan'
                }`}
              />
              <div>
                <p
                  className={`text-xs font-bold leading-tight ${
                    isSelected ? 'text-white' : 'text-clay-text'
                  }`}
                >
                  {ds.name}
                </p>
                <p
                  className={`mt-0.5 text-[10px] leading-tight ${
                    isSelected ? 'text-white/80' : 'text-clay-subtle'
                  }`}
                >
                  {ds.badge}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </ClayCard>
  );
}
