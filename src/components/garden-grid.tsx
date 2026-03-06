"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useDroppable } from "@dnd-kit/core";

import type { CellRef, GardenCell, PlantDefinition } from "@/lib/types";
import { cellKey, cn } from "@/lib/utils";
import { PlantIcon } from "@/components/plant-icon";

interface GardenGridProps {
  grid: GardenCell[][];
  width: number;
  length: number;
  selectedCell: CellRef | null;
  shadedCells: Set<string>;
  plantById: Record<string, PlantDefinition>;
  onSelectCell: (row: number, col: number) => void;
  onClearCell: (row: number, col: number) => void;
}

interface GardenSquareProps {
  cell: GardenCell;
  isSelected: boolean;
  isShaded: boolean;
  plant?: PlantDefinition;
  onSelectCell: (row: number, col: number) => void;
  onClearCell: (row: number, col: number) => void;
}

function DensityPreview({ plant }: { plant: PlantDefinition }) {
  const size = plant.density <= 4 ? 11 : plant.density === 9 ? 8 : 6;
  const dimension = Math.sqrt(plant.density);

  return (
    <div className="grid h-full w-full gap-0.5 p-1" style={{ gridTemplateColumns: `repeat(${dimension}, minmax(0, 1fr))` }}>
      {Array.from({ length: plant.density }).map((_, index) => (
        <div
          key={`${plant.id}:${index}`}
          className="flex items-center justify-center rounded-sm bg-sage/15 text-earth/90"
        >
          <PlantIcon iconKey={plant.iconKey} size={size} />
        </div>
      ))}
    </div>
  );
}

function GardenSquare({
  cell,
  isSelected,
  isShaded,
  plant,
  onSelectCell,
  onClearCell
}: GardenSquareProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: `cell:${cell.row}:${cell.col}`,
    data: {
      type: "cell",
      row: cell.row,
      col: cell.col
    }
  });

  return (
    <motion.button
      ref={setNodeRef}
      type="button"
      layout
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
      onClick={() => onSelectCell(cell.row, cell.col)}
      onDoubleClick={() => onClearCell(cell.row, cell.col)}
      className={cn(
        "relative aspect-square rounded-lg border bg-cream/80 text-left transition",
        "border-sage/40 hover:border-sage hover:bg-cream",
        isOver && "border-earth bg-moss/40",
        isSelected && "ring-2 ring-earth ring-offset-2 ring-offset-cream"
      )}
    >
      <span className="pointer-events-none absolute left-1.5 top-1.5 z-10 rounded bg-earth/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-earth/80">
        {cell.col + 1},{cell.row + 1}
      </span>

      <AnimatePresence initial={false}>
        {plant ? (
          <motion.div
            key={plant.id}
            layout
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className="h-full w-full"
          >
            <DensityPreview plant={plant} />
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0.35 }}
            animate={{ opacity: 0.35 }}
            exit={{ opacity: 0 }}
            className="grid h-full w-full place-items-center text-xs font-medium text-earth/40"
          >
            Drop plant
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isShaded && plant ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 rounded-lg bg-shade/45"
          >
            <div className="absolute bottom-1 left-1 right-1 rounded bg-amber-100/90 px-1.5 py-1 text-[10px] font-semibold text-amber-900">
              Shaded by tall crop
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.button>
  );
}

export function GardenGrid({
  grid,
  width,
  length,
  selectedCell,
  shadedCells,
  plantById,
  onSelectCell,
  onClearCell
}: GardenGridProps) {
  return (
    <div className="grid-pattern rounded-2xl border border-sage/25 bg-cream/50 p-3">
      <div
        className="grid gap-2"
        style={{
          gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))`,
          minWidth: `${width * 92}px`
        }}
      >
        {grid.map((row) =>
          row.map((cell) => {
            const plant = cell.plantId ? plantById[cell.plantId] : undefined;
            const key = cellKey(cell.row, cell.col);

            return (
              <GardenSquare
                key={key}
                cell={cell}
                plant={plant}
                isSelected={selectedCell?.row === cell.row && selectedCell?.col === cell.col}
                isShaded={shadedCells.has(key)}
                onSelectCell={onSelectCell}
                onClearCell={onClearCell}
              />
            );
          })
        )}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-earth/70">
        <span>
          Bed: {width} ft x {length} ft
        </span>
        <span>Double-click a square to clear</span>
      </div>
    </div>
  );
}
