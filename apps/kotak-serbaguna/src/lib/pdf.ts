import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import { PDFDocument } from 'pdf-lib'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export type PdfJsDoc = Awaited<ReturnType<typeof pdfjs.getDocument>['promise']>

export async function openPdfJs(data: ArrayBuffer): Promise<PdfJsDoc> {
  // pdf.js transfers the buffer to the worker, so give it a copy
  return pdfjs.getDocument({ data: new Uint8Array(data.slice(0)) }).promise
}

export async function renderPage(doc: PdfJsDoc, pageNumber: number, scale: number, rotation = 0): Promise<HTMLCanvasElement> {
  const page = await doc.getPage(pageNumber)
  const viewport = page.getViewport({ scale, rotation: (page.rotate + rotation) % 360 })
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(viewport.width)
  canvas.height = Math.ceil(viewport.height)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  await page.render({ canvas, canvasContext: ctx, viewport }).promise
  return canvas
}

export async function renderThumb(doc: PdfJsDoc, pageNumber: number, width = 180): Promise<string> {
  const page = await doc.getPage(pageNumber)
  const base = page.getViewport({ scale: 1 })
  const canvas = await renderPage(doc, pageNumber, width / base.width)
  return canvas.toDataURL('image/jpeg', 0.75)
}

export async function loadPdfLib(data: ArrayBuffer) {
  return PDFDocument.load(data, { ignoreEncryption: true })
}

export function pdfBlob(bytes: Uint8Array): Blob {
  return new Blob([bytes as BlobPart], { type: 'application/pdf' })
}
