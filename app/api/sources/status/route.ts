import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    pubmed: false,
    clinicaltrials: false,
    openfda: false,
  });
}
