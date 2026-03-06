import { TideDashboard } from "@/components/tide-dashboard";
import { getBayAreaTidesDashboard } from "@/lib/tides";

export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await getBayAreaTidesDashboard();

  return (
    <main className="min-h-screen bg-coast-scene">
      <TideDashboard data={data} />
    </main>
  );
}
