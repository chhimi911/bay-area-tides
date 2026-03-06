"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  type DragEndEvent,
  type DragStartEvent,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import { Compass, Droplets, Info } from "lucide-react";

import { PLANTS_BY_ID } from "@/lib/plants";
import type { GardenCell, PlantDefinition, SunDirection } from "@/lib/types";
import { cellKey } from "@/lib/utils";
import { useGardenStore } from "@/store/useGardenStore";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GardenGrid } from "@/components/garden-grid";
import { InspectorPanel } from "@/components/inspector-panel";
import { PlantLibrary } from "@/components/plant-library";
import { PlannerControls } from "@/components/planner-controls";
import { PlantIcon } from "@/components/plant-icon";

const sunOffsets: Record<SunDirection, [number, number]> = {
  north: [-1, 0],
  south: [1, 0],
  east: [0, 1],
  west: [0, -1]
};

const plantById = PLANTS_BY_ID;

function parseCellDropTarget(targetId: string): { row: number; col: number } | null {
  const match = /^cell:(\d+):(\d+)$/.exec(targetId);
  if (!match) {
    return null;
  }

  return {
    row: Number(match[1]),
    col: Number(match[2])
  };
}

function calculateShadedCells(grid: GardenCell[][], sunDirection: SunDirection): Set<string> {
  const shaded = new Set<string>();
  const [rowOffset, colOffset] = sunOffsets[sunDirection];

  for (let row = 0; row < grid.length; row += 1) {
    for (let col = 0; col < grid[row].length; col += 1) {
      const cell = grid[row][col];
      if (!cell.plantId) {
        continue;
      }

      const plant = plantById[cell.plantId];
      if (!plant || plant.height !== "Short") {
        continue;
      }

      const blocker = grid[row + rowOffset]?.[col + colOffset];
      if (!blocker?.plantId) {
        continue;
      }

      const blockerPlant = plantById[blocker.plantId];
      if (blockerPlant?.height === "Tall") {
        shaded.add(cellKey(row, col));
      }
    }
  }

  return shaded;
}

export function GardenPlanner() {
  const [activeDragPlantId, setActiveDragPlantId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5
      }
    })
  );

  const {
    width,
    length,
    grid,
    sunDirection,
    selectedCell,
    setDimensions,
    setSunDirection,
    selectCell,
    clearCell,
    placePlant
  } = useGardenStore();

  const shadedCells = useMemo(() => calculateShadedCells(grid, sunDirection), [grid, sunDirection]);

  const totals = useMemo(() => {
    const rows = new Map<string, { plant: PlantDefinition; squares: number; plants: number }>();
    let totalPlants = 0;
    let plantedSquares = 0;

    for (const row of grid) {
      for (const cell of row) {
        if (!cell.plantId) {
          continue;
        }

        const plant = plantById[cell.plantId];
        if (!plant) {
          continue;
        }

        plantedSquares += 1;
        totalPlants += plant.density;

        const existing = rows.get(plant.id);
        if (existing) {
          existing.squares += 1;
          existing.plants += plant.density;
        } else {
          rows.set(plant.id, {
            plant,
            squares: 1,
            plants: plant.density
          });
        }
      }
    }

    return {
      totalPlants,
      plantedSquares,
      rows: Array.from(rows.values()).sort((a, b) => b.plants - a.plants)
    };
  }, [grid]);

  const activeDragPlant = activeDragPlantId ? plantById[activeDragPlantId] : null;

  function handleDragStart(event: DragStartEvent) {
    const draggedPlantId = event.active.data.current?.plantId;
    if (typeof draggedPlantId === "string") {
      setActiveDragPlantId(draggedPlantId);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const draggedPlantId = event.active.data.current?.plantId;
    if (typeof draggedPlantId !== "string") {
      setActiveDragPlantId(null);
      return;
    }

    const overId = typeof event.over?.id === "string" ? event.over.id : null;
    if (!overId) {
      setActiveDragPlantId(null);
      return;
    }

    const parsed = parseCellDropTarget(overId);
    if (!parsed) {
      setActiveDragPlantId(null);
      return;
    }

    placePlant(parsed.row, parsed.col, draggedPlantId);
    setActiveDragPlantId(null);
  }

  function handleDragCancel() {
    setActiveDragPlantId(null);
  }

  function handleClearSelected() {
    if (!selectedCell) {
      return;
    }

    clearCell(selectedCell.row, selectedCell.col);
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-4">
      <Card className="border-sage/35">
        <CardContent className="flex flex-col gap-3 p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight">Square Foot Garden Architect</h1>
            <Badge variant="secondary">Mel-Style SFG Logic</Badge>
          </div>
          <p className="max-w-4xl text-sm text-earth/80">
            Drag crops into 1x1 foot squares. Tall crops can shade short crops based on sun direction, and each square
            automatically displays the correct SFG density pattern.
          </p>
          <div className="flex flex-wrap gap-2 text-xs text-earth/80">
            <span className="inline-flex items-center gap-1 rounded-full bg-moss/30 px-2.5 py-1">
              <Compass className="h-3.5 w-3.5" /> Sun: {sunDirection}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-moss/30 px-2.5 py-1">
              <Droplets className="h-3.5 w-3.5" /> Organic grid planner
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-moss/30 px-2.5 py-1">
              <Info className="h-3.5 w-3.5" /> Double-click square to remove crop
            </span>
          </div>
        </CardContent>
      </Card>

      <PlannerControls
        width={width}
        length={length}
        sunDirection={sunDirection}
        onWidthChange={(nextWidth) => setDimensions(nextWidth, length)}
        onLengthChange={(nextLength) => setDimensions(width, nextLength)}
        onSunDirectionChange={setSunDirection}
      />

      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDragCancel={handleDragCancel}>
        <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)_360px]">
          <div className="min-h-[640px]">
            <PlantLibrary activeDragPlantId={activeDragPlantId} />
          </div>

          <Card className="min-h-[640px]">
            <CardContent className="flex h-full flex-col gap-4 p-4">
              <div className="flex items-center justify-between text-sm">
                <p className="font-medium">Garden Bed Canvas</p>
                <p className="text-earth/70">North is at the top of the grid</p>
              </div>
              <div className="scroll-organic overflow-auto pb-2">
                <GardenGrid
                  grid={grid}
                  width={width}
                  length={length}
                  selectedCell={selectedCell}
                  shadedCells={shadedCells}
                  plantById={plantById}
                  onSelectCell={selectCell}
                  onClearCell={clearCell}
                />
              </div>
            </CardContent>
          </Card>

          <div className="min-h-[640px]">
            <InspectorPanel
              grid={grid}
              plantById={plantById}
              selectedCell={selectedCell}
              shadedCells={shadedCells}
              totals={totals}
              onClearSelected={handleClearSelected}
            />
          </div>
        </div>

        <DragOverlay>
          {activeDragPlant ? (
            <div className="rounded-lg border border-sage/40 bg-cream/95 px-3 py-2 shadow-organic">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <PlantIcon iconKey={activeDragPlant.iconKey} size={15} />
                {activeDragPlant.name}
              </div>
              <p className="mt-0.5 text-xs text-earth/75">{activeDragPlant.density} plants / sq ft</p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
