export type PlantCategory = "Veggie" | "Herb" | "Flower";

export type PlantDensity = 1 | 4 | 9 | 16;

export type PlantHeight = "Tall" | "Short";

export type SunDirection = "north" | "south" | "east" | "west";

export interface PlantDefinition {
  id: string;
  name: string;
  iconKey: string;
  category: PlantCategory;
  density: PlantDensity;
  height: PlantHeight;
  tip: string;
}

export interface GardenCell {
  row: number;
  col: number;
  plantId: string | null;
}

export interface CellRef {
  row: number;
  col: number;
}
