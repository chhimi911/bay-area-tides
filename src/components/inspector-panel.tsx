"use client";

import { Info, Sprout } from "lucide-react";

import type { CellRef, GardenCell, PlantDefinition } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlantIcon } from "@/components/plant-icon";

interface TotalsRow {
  plant: PlantDefinition;
  squares: number;
  plants: number;
}

interface InspectorPanelProps {
  grid: GardenCell[][];
  plantById: Record<string, PlantDefinition>;
  selectedCell: CellRef | null;
  shadedCells: Set<string>;
  totals: {
    totalPlants: number;
    plantedSquares: number;
    rows: TotalsRow[];
  };
  onClearSelected: () => void;
}

export function InspectorPanel({
  grid,
  plantById,
  selectedCell,
  shadedCells,
  totals,
  onClearSelected
}: InspectorPanelProps) {
  const selected = selectedCell ? grid[selectedCell.row]?.[selectedCell.col] : null;
  const selectedPlant = selected?.plantId ? plantById[selected.plantId] : null;
  const selectedKey = selectedCell ? `${selectedCell.row}:${selectedCell.col}` : null;
  const selectedIsShaded = selectedKey ? shadedCells.has(selectedKey) : false;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-xl">Square Inspector</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <section className="rounded-lg border border-sage/30 bg-cream/85 p-3">
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-earth/75">Garden totals</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-md bg-moss/25 p-2">
              <p className="text-xs text-earth/70">Planted squares</p>
              <p className="text-lg font-semibold">{totals.plantedSquares}</p>
            </div>
            <div className="rounded-md bg-moss/25 p-2">
              <p className="text-xs text-earth/70">Total plants</p>
              <p className="text-lg font-semibold">{totals.totalPlants}</p>
            </div>
          </div>
          <div className="mt-3 max-h-44 space-y-2 overflow-y-auto pr-1 text-xs">
            {totals.rows.map((entry) => (
              <div key={entry.plant.id} className="flex items-center justify-between rounded border border-sage/20 px-2 py-1.5">
                <span className="flex items-center gap-1.5">
                  <PlantIcon iconKey={entry.plant.iconKey} size={12} />
                  {entry.plant.name}
                </span>
                <span className="font-semibold">
                  {entry.squares} sq / {entry.plants} plants
                </span>
              </div>
            ))}
            {totals.rows.length === 0 ? <p className="text-earth/65">No crops placed yet.</p> : null}
          </div>
        </section>

        <section className="rounded-lg border border-sage/30 bg-cream/85 p-3">
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-earth/75">Selected square</h3>
          {selectedCell ? (
            <div className="space-y-3">
              <p className="text-xs text-earth/70">
                Coordinates: col {selectedCell.col + 1}, row {selectedCell.row + 1}
              </p>
              {selectedPlant ? (
                <>
                  <div className="flex items-center gap-2 rounded-md bg-moss/20 p-2">
                    <PlantIcon iconKey={selectedPlant.iconKey} size={18} />
                    <div>
                      <p className="font-semibold">{selectedPlant.name}</p>
                      <p className="text-xs text-earth/70">
                        {selectedPlant.density} per square | {selectedPlant.height}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-earth/85">{selectedPlant.tip}</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge>{selectedPlant.category}</Badge>
                    {selectedIsShaded ? <Badge variant="warning">Potential shade conflict</Badge> : null}
                  </div>
                  <Button type="button" variant="outline" onClick={onClearSelected}>
                    Clear this square
                  </Button>
                </>
              ) : (
                <p className="text-sm text-earth/75">This square is empty. Drag a crop card here.</p>
              )}
            </div>
          ) : (
            <div className="space-y-2 text-sm text-earth/75">
              <p className="flex items-center gap-2">
                <Sprout className="h-4 w-4" /> Click any square to inspect details.
              </p>
              <p className="flex items-center gap-2">
                <Info className="h-4 w-4" /> Tips adapt to the selected crop.
              </p>
            </div>
          )}
        </section>
      </CardContent>
    </Card>
  );
}
