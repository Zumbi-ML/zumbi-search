const MONTHS_PT = [
  "JAN", "FEV", "MAR", "ABR", "MAI", "JUN",
  "JUL", "AGO", "SET", "OUT", "NOV", "DEZ",
];

// "2021-08-19" -> "19 AGO 2021"; null -> "SEM DATA" (~46% do acervo real).
export function formatDate(iso: string | null): string {
  if (!iso) return "SEM DATA";
  const [y, m, d] = iso.split("-");
  return `${d} ${MONTHS_PT[Number(m) - 1]} ${y}`;
}
