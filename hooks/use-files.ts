"use client"

import { useQuery } from "@tanstack/react-query"
import Papa from "papaparse"
import { useState } from "react"
import * as XLSX from "xlsx"

interface StarkFile {
  id: string
  name: string
  size: string
  type: string
  uploadDate: string
  downloadUrl: string
}

async function fetchFiles(): Promise<StarkFile[]> {
  const response = await fetch("/api/files", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("access_token") || ""}`,
    },
  })

  if (!response.ok) {
    throw new Error("Failed to fetch files")
  }

  const { data } = await response.json()

  return data
    .filter((name: any) => name.endsWith(".csv"))
    .map((name: any, index: any) => {
      const match = name.match(/Elec(\d{8})\.csv$/)
      let uploadDate = "Unknown"
      if (match) {
        const dateStr = match[1]
        uploadDate = `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`
      }

      return {
        id: String(index),
        name,
        size: "-",
        type: "XLSX",
        uploadDate,
        downloadUrl: `/api/files/${encodeURIComponent(name)}`,
      }
    })
}

export function useFiles() {
  const {
    data: files = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<StarkFile[]>({
    queryKey: ["files"],
    queryFn: fetchFiles,
  })

  const [downloading, setDownloading] = useState(false)

  const handleDownload = async (file: StarkFile) => {
    try {
        setDownloading(true)
      const response = await fetch(file.downloadUrl, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token") || ""}`,
        },
      })
  
      if (!response.ok) {
        throw new Error("Failed to download file")
      }
  
      const csvText = await response.text()
      
      // Parse CSV
      const parsed = Papa.parse<string[]>(csvText, { header: false })
      const rows = parsed.data
  
      if (!rows || rows.length === 0) {
        throw new Error("CSV is empty")
      }
  
      // Group rows by first column (site)
      const grouped: Record<string, string[][]> = {}
      rows.forEach((row) => {
        const site = row[0] || "Unknown"
        if (!grouped[site]) grouped[site] = []
        grouped[site].push(row)
      })
  
      // Create workbook
      const workbook = XLSX.utils.book_new()
      Object.entries(grouped).forEach(([site, siteRows]) => {
        const sheet = XLSX.utils.aoa_to_sheet(siteRows)
        const sheetName = site.replace(/[^A-Za-z0-9]/g, "_").slice(0, 31) // sanitize
        XLSX.utils.book_append_sheet(workbook, sheet, sheetName)
      })
  
      // Export XLSX
      const wbout = XLSX.write(workbook, { bookType: "xlsx", type: "array" })
      const blob = new Blob([wbout], { type: "application/octet-stream" })
      const url = window.URL.createObjectURL(blob)
  
      const link = document.createElement("a")
      link.href = url
      link.download = file.name.replace(/\.csv$/, ".xlsx")
      document.body.appendChild(link)
      link.click()
      link.remove()

       setDownloading(false)
  
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error converting file:", error)
    }
  }

  return {
    files,
    loading: isLoading,
    error: isError,
    fetchFiles: refetch,
    handleDownload,
    downloading
  }
}
