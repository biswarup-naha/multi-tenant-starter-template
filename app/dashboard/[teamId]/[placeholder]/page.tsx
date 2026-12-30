import { requireSession } from "@/lib/session";

export default async function Page() {
  await requireSession();
  return (
    <div>
      <h1>Session Page</h1>
    </div>
  )
}