import { requireSession } from "@/lib/session";
import { PageClient } from "./page-client";

export const metadata = {
  title: "Dashboard - Stack Template",
};

export default async function Dashboard() {
  await requireSession();
  return <PageClient />;
}
