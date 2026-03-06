import type { PlantDefinition } from "@/lib/types";

export const PLANTS: PlantDefinition[] = [
  { id: "tomato", name: "Tomato", iconKey: "fruit", category: "Veggie", density: 1, height: "Tall", tip: "Stake early and prune suckers for airflow." },
  { id: "pepper", name: "Bell Pepper", iconKey: "fruit", category: "Veggie", density: 1, height: "Short", tip: "Warm soil first; mulch to hold moisture." },
  { id: "eggplant", name: "Eggplant", iconKey: "fruit", category: "Veggie", density: 1, height: "Short", tip: "Needs consistent heat and regular feeding." },
  { id: "cucumber", name: "Cucumber", iconKey: "vine", category: "Veggie", density: 1, height: "Tall", tip: "Train vertically to save square space." },
  { id: "pole-bean", name: "Pole Bean", iconKey: "vine", category: "Veggie", density: 4, height: "Tall", tip: "Use trellis and harvest often to keep vines producing." },
  { id: "bush-bean", name: "Bush Bean", iconKey: "leaf", category: "Veggie", density: 9, height: "Short", tip: "Sow every two weeks for steady harvests." },
  { id: "carrot", name: "Carrot", iconKey: "root", category: "Veggie", density: 16, height: "Short", tip: "Thin seedlings quickly for straight roots." },
  { id: "beet", name: "Beet", iconKey: "root", category: "Veggie", density: 9, height: "Short", tip: "Each seed can produce multiple sprouts; thin early." },
  { id: "radish", name: "Radish", iconKey: "root", category: "Veggie", density: 16, height: "Short", tip: "Fast crop; succession sow every 10 days." },
  { id: "lettuce", name: "Leaf Lettuce", iconKey: "leaf", category: "Veggie", density: 4, height: "Short", tip: "Cut outer leaves to extend harvest window." },
  { id: "spinach", name: "Spinach", iconKey: "leaf", category: "Veggie", density: 9, height: "Short", tip: "Grows best in cool weather and partial shade." },
  { id: "kale", name: "Kale", iconKey: "leaf", category: "Veggie", density: 1, height: "Short", tip: "Harvest bottom leaves first and keep center intact." },
  { id: "chard", name: "Swiss Chard", iconKey: "leaf", category: "Veggie", density: 4, height: "Short", tip: "Tolerates summer heat better than spinach." },
  { id: "onion", name: "Onion", iconKey: "root", category: "Veggie", density: 9, height: "Short", tip: "Plant densely for scallions or wider for bulbs." },
  { id: "garlic", name: "Garlic", iconKey: "root", category: "Veggie", density: 9, height: "Short", tip: "Plant cloves in fall for largest heads." },
  { id: "broccoli", name: "Broccoli", iconKey: "stalk", category: "Veggie", density: 1, height: "Short", tip: "Protect heads from heat with timely harvest." },
  { id: "cabbage", name: "Cabbage", iconKey: "leaf", category: "Veggie", density: 1, height: "Short", tip: "Space generously to prevent split heads." },
  { id: "cauliflower", name: "Cauliflower", iconKey: "stalk", category: "Veggie", density: 1, height: "Short", tip: "Tie leaves over curd to keep heads white." },
  { id: "potato", name: "Potato", iconKey: "root", category: "Veggie", density: 1, height: "Short", tip: "Hill stems with compost as plants grow." },
  { id: "corn", name: "Corn", iconKey: "stalk", category: "Veggie", density: 4, height: "Tall", tip: "Plant in blocks for reliable pollination." },
  { id: "peas", name: "Snap Pea", iconKey: "vine", category: "Veggie", density: 4, height: "Tall", tip: "Cool weather vine; provide netting support." },
  { id: "basil", name: "Basil", iconKey: "herb", category: "Herb", density: 1, height: "Short", tip: "Pinch tops weekly to prevent flowering." },
  { id: "parsley", name: "Parsley", iconKey: "herb", category: "Herb", density: 4, height: "Short", tip: "Slow germination; keep seedbed consistently moist." },
  { id: "cilantro", name: "Cilantro", iconKey: "herb", category: "Herb", density: 9, height: "Short", tip: "Bolts fast in heat; resow every 2 weeks." },
  { id: "dill", name: "Dill", iconKey: "herb", category: "Herb", density: 1, height: "Tall", tip: "Allow one plant to flower for pollinators." },
  { id: "thyme", name: "Thyme", iconKey: "herb", category: "Herb", density: 4, height: "Short", tip: "Prefers drier soil than leafy herbs." },
  { id: "oregano", name: "Oregano", iconKey: "herb", category: "Herb", density: 1, height: "Short", tip: "Trim often to keep compact and flavorful." },
  { id: "chives", name: "Chives", iconKey: "herb", category: "Herb", density: 16, height: "Short", tip: "Clumps expand yearly; divide every spring." },
  { id: "rosemary", name: "Rosemary", iconKey: "herb", category: "Herb", density: 1, height: "Tall", tip: "Needs sharp drainage and full sun." },
  { id: "marigold", name: "Marigold", iconKey: "flower", category: "Flower", density: 4, height: "Short", tip: "Companion flower for pest deterrence." },
  { id: "nasturtium", name: "Nasturtium", iconKey: "flower", category: "Flower", density: 1, height: "Short", tip: "Edible flowers; trails nicely over bed edges." },
  { id: "calendula", name: "Calendula", iconKey: "flower", category: "Flower", density: 4, height: "Short", tip: "Deadhead frequently to keep blooms coming." },
  { id: "zinnia", name: "Zinnia", iconKey: "flower", category: "Flower", density: 4, height: "Short", tip: "Excellent cut flower; harvest to promote new stems." },
  { id: "cosmos", name: "Cosmos", iconKey: "flower", category: "Flower", density: 4, height: "Tall", tip: "Tall pollinator flower; avoid over-fertilizing." },
  { id: "borage", name: "Borage", iconKey: "flower", category: "Flower", density: 1, height: "Tall", tip: "Attracts pollinators and reseeds reliably." },
  { id: "alyssum", name: "Sweet Alyssum", iconKey: "flower", category: "Flower", density: 16, height: "Short", tip: "Low-growing bloom that draws beneficial insects." }
];

export const PLANTS_BY_ID: Record<string, PlantDefinition> = Object.fromEntries(
  PLANTS.map((plant) => [plant.id, plant])
);
