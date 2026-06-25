"use client"

import React, { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { FileText, Upload, File, X, Loader2, Database, Network } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import Link from "next/link"

export default function DocumentIntelligencePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isBackendDisconnected, setIsBackendDisconnected] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0])
      setIsBackendDisconnected(false)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0]
      if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
        setSelectedFile(file)
        setIsBackendDisconnected(false)
      } else {
        alert("Please upload a valid PDF document.")
      }
    }
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
    setIsBackendDisconnected(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleSummarize = async () => {
    if (!selectedFile) return

    setIsUploading(true)
    setIsBackendDisconnected(false)

    try {
      // Stub for real API call
      const response = await fetch("/api/upload", {
        method: "POST",
        // In a real implementation we'd use FormData:
        // body: new FormData().append("file", selectedFile)
        body: JSON.stringify({ filename: selectedFile.name }) 
      })

      if (!response.ok) {
        throw new Error("Backend not connected")
      }
      
      // Real processing would happen here
    } catch (err) {
      // We assume backend is not connected yet (Phase 2)
      setIsBackendDisconnected(true)
    } finally {
      setIsUploading(false)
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
            <FileText className="w-8 h-8 text-indigo-500" />
          </div>
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-500 bg-clip-text text-transparent">
            Document Intelligence
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Upload research papers and clinical PDFs to extract evidence-backed summaries, key findings, and embedded citations.
          </p>
        </div>

        <Card className="border-border/50 shadow-2xl bg-background/80 backdrop-blur-md mb-8">
          <CardHeader>
            <CardTitle className="text-xl">Upload Medical Document</CardTitle>
            <CardDescription>Drag and drop a PDF file or click to browse.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!selectedFile ? (
              <div 
                className="border-2 border-dashed border-border/50 rounded-xl p-12 text-center hover:bg-muted/50 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                <input 
                  type="file" 
                  accept=".pdf,application/pdf" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                />
                <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium mb-1">Click or drag PDF to upload</p>
                <p className="text-sm text-muted-foreground">Supported format: PDF up to 20MB</p>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center justify-between p-4 bg-muted/30 border border-border/50 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-500/10 rounded-lg">
                    <File className="w-6 h-6 text-indigo-500" />
                  </div>
                  <div>
                    <p className="font-medium truncate max-w-[200px] sm:max-w-xs">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={handleRemoveFile} className="text-muted-foreground hover:text-destructive">
                  <X className="w-5 h-5" />
                </Button>
              </motion.div>
            )}

            <Button 
              className="w-full h-12 text-lg bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 shadow-lg shadow-blue-500/20"
              disabled={!selectedFile || isUploading}
              onClick={handleSummarize}
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Processing Document...
                </>
              ) : (
                "Summarize & Extract Insights"
              )}
            </Button>
          </CardContent>
        </Card>

        <AnimatePresence>
          {isBackendDisconnected && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="border-indigo-500/30 bg-indigo-500/5 backdrop-blur-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -ml-32 -mb-32" />
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-indigo-400">
                    <Database className="w-5 h-5" />
                    Phase 2 Integration
                  </CardTitle>
                  <CardDescription>
                    Document vectorization and summarization requires the Python backend.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-4 relative z-10">
                  <p>
                    You have successfully reached the frontend document intelligence handler! Currently, the backend microservice that parses PDFs and stores them in ChromaDB is not yet connected.
                  </p>
                  <div className="bg-background/50 p-4 rounded-lg border border-border/50">
                    <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                      <Network className="w-4 h-4 text-blue-500" />
                      Planned Flow:
                    </h4>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Upload PDF securely to the server</li>
                      <li>Extract raw text using PyMuPDF / Langchain</li>
                      <li>Chunk text into semantic pieces for vector search</li>
                      <li>Generate a comprehensive summary via LLM</li>
                      <li>Return interactive insights back to this UI</li>
                    </ol>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
