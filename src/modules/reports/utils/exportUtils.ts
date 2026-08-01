import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'

export interface ExportColumn {
  header: string
  key: string
}

type ExportRow = Record<string, string | number>

export function exportToPdf(title: string, businessName: string, columns: ExportColumn[], rows: ExportRow[], fileName: string) {
  const doc = new jsPDF()
  doc.setFontSize(14)
  doc.text(businessName || 'Ethron POS', 14, 15)
  doc.setFontSize(11)
  doc.text(title, 14, 22)
  doc.setFontSize(9)
  doc.text(`Imetolewa: ${new Date().toLocaleString('en-GB')}`, 14, 27)

  autoTable(doc, {
    startY: 32,
    head: [columns.map((c) => c.header)],
    body: rows.map((row) => columns.map((c) => String(row[c.key] ?? ''))),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [37, 99, 235] },
  })

  doc.save(`${fileName}.pdf`)
}

export function exportToExcel(sheetName: string, columns: ExportColumn[], rows: ExportRow[], fileName: string) {
  const data = rows.map((row) => {
    const obj: ExportRow = {}
    for (const c of columns) obj[c.header] = row[c.key] ?? ''
    return obj
  })
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)
  XLSX.writeFile(workbook, `${fileName}.xlsx`)
}

export function exportToCsv(columns: ExportColumn[], rows: ExportRow[], fileName: string) {
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`
  const header = columns.map((c) => escape(c.header)).join(',')
  const body = rows.map((row) => columns.map((c) => escape(String(row[c.key] ?? ''))).join(',')).join('\n')
  const csv = `${header}\n${body}`

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${fileName}.csv`
  link.click()
  URL.revokeObjectURL(url)
}