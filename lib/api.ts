export async function checkDrugRisks(medicines: string[]) {
  const response = await fetch("/api/drug-check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ medicines })
  })

  if (!response.ok) {
    throw new Error("Drug checker backend is not available")
  }

  return response.json()
}
