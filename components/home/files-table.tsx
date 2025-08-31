"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Download, FileText, Loader2 } from "lucide-react"
import { useFiles } from "@/hooks/use-files"

interface StarkFile {
  id: string
  name: string
  size: string
  type: string
  uploadDate: string
  downloadUrl: string
}

export function FilesTable() {
  const { files, loading, handleDownload, downloading } = useFiles()

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [filterType, setFilterType] = useState<string>("all")
  const [filterDate, setFilterDate] = useState<string>("") // <-- specific date
  const [pageInput, setPageInput] = useState("")

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading files...</span>
        </CardContent>
      </Card>
    )
  }

  // Sort files by upload date (latest first)
  let sortedFiles = [...files].sort(
    (a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
  )

  // Apply type filter
  if (filterType !== "all") {
    sortedFiles = sortedFiles.filter((f) => f.type === filterType)
  }

  // Apply specific day filter
  if (filterDate) {
    sortedFiles = sortedFiles.filter((f) => {
      const fileDate = new Date(f.uploadDate).toISOString().split("T")[0]
      return fileDate === filterDate
    })
  }

  // Pagination logic
  const totalPages = Math.ceil(sortedFiles.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const paginatedFiles = sortedFiles.slice(startIndex, startIndex + pageSize)

  const handlePageInput = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const pageNum = Number(pageInput)
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum)
    }
    setPageInput("")
  }

  // Collect unique file types for filtering
  const fileTypes = Array.from(new Set(files.map((f) => f.type)))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <FileText className="h-5 w-5" />
          <span>Available Stark Files</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {files.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">No files available</div>
        ) : (
          <>
            {/* Filters & Controls */}
            <div className="flex flex-wrap gap-4 mb-4 items-center">
              {/* Filter by type */}
              <Select onValueChange={(val) => setFilterType(val)} value={filterType}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {fileTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Filter by specific date */}
              <Input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-[180px]"
              />

              {/* Page size selector */}
              <Select
                onValueChange={(val) => {
                  setPageSize(Number(val))
                  setCurrentPage(1)
                }}
                value={String(pageSize)}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Page size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Table */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Upload Date</TableHead>
                  <TableHead className="text-right"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedFiles.map((file) => (
                  <TableRow key={file.id}>
                    <TableCell className="font-medium">{file.name}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
                        {file.type}
                      </span>
                    </TableCell>
                    <TableCell>{file.uploadDate}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        onClick={() => handleDownload(file)}
                        disabled={downloading}
                        className="flex items-center space-x-2 cursor-pointer"
                      >
                        {
                          downloading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Download className="h-4 w-4" />
                          )
                        }
                        {
                            downloading ? "Downloading..." : "Download"
                        }
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-center mt-4 gap-2">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>

              {/* Jump to page */}
              <form onSubmit={handlePageInput} className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>
                <Input
                  type="number"
                  placeholder="Go to page"
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  className="w-20"
                />
                <Button size="sm" type="submit" variant="outline">
                  Go
                </Button>
              </form>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
