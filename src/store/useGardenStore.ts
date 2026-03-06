"use client";

import { create } from "zustand";

import { clamp } from "@/lib/utils";
import type { CellRef, GardenCell, SunDirection } from "@/lib/types";

const MIN_WIDTH = 1;
const MAX_WIDTH = 4;
const MIN_LENGTH = 1;
const MAX_LENGTH = 12;

function createGrid(length: number, width: number, previous?: GardenCell[][]): GardenCell[][] {
  return Array.from({ length }, (_, row) =>
    Array.from({ length: width }, (_, col) => ({
      row,
      col,
      plantId: previous?.[row]?.[col]?.plantId ?? null
    }))
  );
}

interface GardenStore {
  width: number;
  length: number;
  grid: GardenCell[][];
  sunDirection: SunDirection;
  selectedCell: CellRef | null;
  setDimensions: (width: number, length: number) => void;
  setSunDirection: (sunDirection: SunDirection) => void;
  selectCell: (row: number, col: number) => void;
  clearSelection: () => void;
  placePlant: (row: number, col: number, plantId: string) => void;
  clearCell: (row: number, col: number) => void;
}

export const useGardenStore = create<GardenStore>((set) => ({
  width: 4,
  length: 6,
  grid: createGrid(6, 4),
  sunDirection: "south",
  selectedCell: null,
  setDimensions: (width, length) =>
    set((state) => {
      const nextWidth = clamp(width, MIN_WIDTH, MAX_WIDTH);
      const nextLength = clamp(length, MIN_LENGTH, MAX_LENGTH);

      let selectedCell = state.selectedCell;
      if (selectedCell && (selectedCell.row >= nextLength || selectedCell.col >= nextWidth)) {
        selectedCell = null;
      }

      return {
        width: nextWidth,
        length: nextLength,
        grid: createGrid(nextLength, nextWidth, state.grid),
        selectedCell
      };
    }),
  setSunDirection: (sunDirection) => set({ sunDirection }),
  selectCell: (row, col) => set({ selectedCell: { row, col } }),
  clearSelection: () => set({ selectedCell: null }),
  placePlant: (row, col, plantId) =>
    set((state) => ({
      grid: state.grid.map((gridRow, rowIndex) =>
        gridRow.map((cell, colIndex) =>
          rowIndex === row && colIndex === col ? { ...cell, plantId } : cell
        )
      ),
      selectedCell: { row, col }
    })),
  clearCell: (row, col) =>
    set((state) => ({
      grid: state.grid.map((gridRow, rowIndex) =>
        gridRow.map((cell, colIndex) =>
          rowIndex === row && colIndex === col ? { ...cell, plantId: null } : cell
        )
      )
    }))
}));
