import Link from "next/link";
import { Button, Card } from "@groundhog/ui";

export default function NotFound() {
  return (
    <Card className="mx-auto mt-24 max-w-lg text-center">
      <h1 className="text-3xl font-semibold text-stone-50">Trace not found</h1>
      <p className="mt-3 text-stone-300">That run is not in the seeded demo store.</p>
      <Button asChild className="mt-6">
        <Link href="/dashboard">Back to dashboard</Link>
      </Button>
    </Card>
  );
}
