import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateCsv(data: any[], columns: any[]): string | null {
  try {
    // Extract headers from columns
    const headers = columns.filter((col) => col.accessorKey).map((col) => col.header || col.accessorKey)

    // Create CSV header row
    const csvHeaders = headers.join(",")

    // Create CSV data rows
    const csvRows = data.map((row) => {
      return columns
        .filter((col) => col.accessorKey)
        .map((col) => {
          const value = row[col.accessorKey]
          // Escape commas and quotes in CSV
          if (typeof value === "string" && (value.includes(",") || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`
          }
          return value || ""
        })
        .join(",")
    })

    // Combine headers and rows
    return [csvHeaders, ...csvRows].join("\n")
  } catch (error) {
    console.error("Error generating CSV:", error)
    return null
  }
}
