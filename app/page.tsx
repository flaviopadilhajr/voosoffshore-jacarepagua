import Dashboard from "@/components/Dashboard";
import { getFlightsPayload } from "@/lib/flightService";

export const dynamic = "force-dynamic";

export default async function Page() {
  const initial = await getFlightsPayload();
  return <Dashboard initial={initial} />;
}
