import { Suspense } from "react";
import ResultsView from "@/components/ResultsView";

// `useSearchParams` exige uma fronteira de Suspense em build estático.
export default function BuscaPage() {
  return (
    <Suspense fallback={<main className="shell" />}>
      <ResultsView />
    </Suspense>
  );
}
