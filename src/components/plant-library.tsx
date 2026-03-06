"use client";

import { useMemo, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Search } from "lucide-react";

import { PLANTS } from "@/lib/plants";
import type { PlantCategory, PlantDefinition } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlantIcon } from "@/components/plant-icon";
import { cn } from "@/lib/utils";

const categoryFilters: Array<PlantCategory | "All"> = ["All", "Veggie", "Herb", "Flower"];

interface PlantLibraryProps {
  activeDragPlantId: string | null;
}

function DraggablePlantRow({ plant, isActive }: { plant: PlantDefinition; isActive: boolean }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `plant:${plant.id}`,
    data: {
      type: "plant",
      plantId: plant.id
    }
  });

  const style = {
    transform: CSS.Translate.toString(transform)
  };

  return (
    <button
      ref={setNodeRef}
      style={style}
      type="button"
      className={cn(
        "w-full rounded-lg border border-sage/25 bg-cream/80 p-3 text-left transition hover:border-sage/70 hover:bg-cream",
        isDragging && "opacity-40",
        isActive && "border-sage bg-moss/30"
      )}
      {...listeners}
      {...attributes}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 rounded-md bg-sage/20 p-1.5 text-earth">
            <PlantIcon iconKey={plant.iconKey} size={14} />
          </span>
          <div>
            <p className="text-sm font-semibold leading-tight">{plant.name}</p>
            <p className="text-xs text-earth/70">{plant.category}</p>
          </div>
        </div>
        <Badge variant={plant.height === "Tall" ? "secondary" : "default"}>{plant.height}</Badge>
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-earth/80">
        <span>{plant.density} / sq ft</span>
        <span className="rounded-full bg-earth/10 px-2 py-0.5">SFG</span>
      </div>
    </button>
  );
}

export function PlantLibrary({ activeDragPlantId }: PlantLibraryProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PlantCategory | "All">("All");

  const filteredPlants = useMemo(() => {
    return PLANTS.filter((plant) => {
      const matchesCategory = category === "All" || plant.category === category;
      const normalizedQuery = query.trim().toLowerCase();
      const matchesQuery =
        normalizedQuery.length === 0 ||
        plant.name.toLowerCase().includes(normalizedQuery) ||
        plant.tip.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  return (
    <Card className="h-full">
      <CardHeader className="space-y-3 pb-3">
        <CardTitle className="text-xl">Plant Library</CardTitle>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-earth/60" />
          <Input
            placeholder="Search crops or tips"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categoryFilters.map((filter) => (
            <Button
              key={filter}
              type="button"
              variant={category === filter ? "default" : "outline"}
              size="sm"
              onClick={() => setCategory(filter)}
            >
              {filter}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="scroll-organic max-h-[70vh] space-y-2 overflow-y-auto pr-2">
        {filteredPlants.map((plant) => (
          <DraggablePlantRow key={plant.id} plant={plant} isActive={activeDragPlantId === plant.id} />
        ))}
        {filteredPlants.length === 0 ? (
          <p className="rounded-lg border border-dashed border-sage/40 p-4 text-sm text-earth/70">
            No crops match that search.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
