"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Pill, AlertCircle, Plus, X, Search, Database } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { checkDrugRisks } from "@/lib/api"
import Link from "next/link"

export default function DrugCheckerPage() {
  const [medicineInput, setMedicineInput] = useState("")
  const [medicines, setMedicines] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isBackendDisconnected, setIsBackendDisconnected] = useState(false)

  const handleAddMedicine = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!medicineInput.trim()) return
    if (!medicines.includes(medicineInput.trim())) {
      setMedicines([...medicines, medicineInput.trim()])
    }
    setMedicineInput("")
    setError(null)
    setIsBackendDisconnected(false)
  }

  const handleRemoveMedicine = (med: string) => {
    setMedicines(medicines.filter((m) => m !== med))
    setError(null)
    setIsBackendDisconnected(false)
  }

  const handleCheckRisks = async () => {
    if (medicines.length === 0) {
      setError("Please add at least one medicine.")
      return
    }

    setIsLoading(true)
    setError(null)
    setIsBackendDisconnected(false)

    try {
      const data = await checkDrugRisks(medicines)
      // Logic for handling real data goes here
      // For now, if we get here without an error, it implies the backend returned something, but we just display nothing fake.
    } catch (err: any) {
      if (err.message === "Drug checker backend is not available" || err.message.includes("Unexpected token")) {
        // "Unexpected token" handles the HTML returned by a 404 from Next.js if the route doesn't exist.
        setIsBackendDisconnected(true)
      } else {
        setError("An unexpected error occurred while checking risks.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center py-16 relative overflow-hidden">
      {/* Background Gradient */}
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-background to-background" />
      
      <div className="w-full max-w-3xl px-4 z-10">
        <Link href="/">
          <Button variant="ghost" className="mb-6 text-muted-foreground hover:text-foreground">
            &larr; Back to Dashboard
          </Button>
        </Link>
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-blue-500/10 backdrop-blur-sm border border-indigo-500/20 mb-6">
            <Pill className="w-8 h-8 text-indigo-500" />
          </div>
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-500 bg-clip-text text-transparent">
            Drug Safety Checker
          </h1>
          <p className="text-muted-foreground text-lg">
            Verify drug interactions and contraindications
          </p>
        </div>

        <Card className="border-border/50 shadow-2xl bg-background/80 backdrop-blur-md mb-8">
          <CardHeader>
            <CardTitle className="text-xl">Add Medications</CardTitle>
            <CardDescription>Enter the list of medications you want to check for risks and interactions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleAddMedicine} className="flex gap-2">
              <Input
                placeholder="e.g., Aspirin"
                value={medicineInput}
                onChange={(e) => setMedicineInput(e.target.value)}
                className="flex-1"
              />
              <Button type="submit" variant="secondary">
                <Plus className="w-4 h-4 mr-2" />
                Add
              </Button>
            </form>

            <div className="flex flex-wrap gap-2 min-h-[40px] p-4 bg-muted/30 rounded-lg border border-border/50">
              <AnimatePresence>
                {medicines.length === 0 && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-muted-foreground text-sm flex items-center justify-center w-full"
                  >
                    No medications added yet.
                  </motion.span>
                )}
                {medicines.map((med) => (
                  <motion.div
                    key={med}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    layout
                  >
                    <Badge variant="outline" className="px-3 py-1.5 text-sm bg-background flex items-center gap-2">
                      {med}
                      <button
                        onClick={() => handleRemoveMedicine(med)}
                        className="text-muted-foreground hover:text-destructive transition-colors focus:outline-none"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <Button
              className="w-full bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white"
              onClick={handleCheckRisks}
              disabled={isLoading || medicines.length === 0}
            >
              {isLoading ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="mr-2"
                  >
                    <Search className="w-4 h-4" />
                  </motion.div>
                  Checking Risks...
                </>
              ) : (
                "Check Risks"
              )}
            </Button>
            
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-destructive/10 text-destructive text-sm rounded-lg flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4" />
                {error}
              </motion.div>
            )}
          </CardContent>
        </Card>

        <AnimatePresence>
          {isBackendDisconnected && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              <Card className="border-blue-500/30 bg-blue-500/5 shadow-[0_0_30px_rgba(59,130,246,0.1)] relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Database className="w-32 h-32 text-blue-500" />
                </div>
                <CardHeader>
                  <CardTitle className="text-blue-500 flex items-center gap-2">
                    <Database className="w-5 h-5" />
                    Integration Required
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-muted-foreground relative z-10">
                  <p className="text-foreground font-medium">
                    Drug safety checker is not connected yet. Phase 2 backend integration is required for RxNorm, openFDA, and DailyMed.
                  </p>
                  <p>
                    Once connected, this page will retrieve real drug-label evidence from RxNorm, openFDA Product Labeling, and DailyMed.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
