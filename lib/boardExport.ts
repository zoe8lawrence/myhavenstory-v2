import {
  type BoardCard,
  type IdeaBoard,
  getCardColorConfig,
  getCardWidth,
  getLinkedBookOption,
  getStickyColorConfig,
  getStrokeWidth,
  getTextBoxColorConfig,
  getTextBoxSizeConfig,
} from '@/lib/boards'

function sanitizeFilename(name: string): string {
  return (
    name
      .replace(/[\\/:*?"<>|]+/g, '')
      .replace(/\s+/g, ' ')
      .trim() || 'haven-board'
  )
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const result: string[] = []
  const paragraphs = text.split('\n')

  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      result.push('')
      continue
    }
    const words = paragraph.split(/\s+/)
    let line = ''
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word
      if (ctx.measureText(candidate).width <= maxWidth) {
        line = candidate
      } else {
        if (line) result.push(line)
        // Break very long single words if needed
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = ''
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
              result.push(chunk)
              chunk = ch
            } else {
              chunk += ch
            }
          }
          line = chunk
        } else {
          line = word
        }
      }
    }
    if (line) result.push(line)
  }
  return result
}

async function renderBoardToCanvas(
  board: IdeaBoard,
  measuredCardHeights: Record<string, number>
): Promise<HTMLCanvasElement> {
  const loadedImages = new Map<string, HTMLImageElement>()
  await Promise.all(
    board.cards.map(async (card) => {
      if (card.imageData) {
        const img = await loadImage(card.imageData)
        if (img) loadedImages.set(card.id, img)
      }
    })
  )

  // Estimate card height for layout + link endpoints
  const cardHeightMap = new Map<string, number>()
  const tempCanvas = document.createElement('canvas')
  const measureCtx = tempCanvas.getContext('2d')

  for (const card of board.cards) {
    const w = getCardWidth(card.size)
    if (measuredCardHeights[card.id]) {
      cardHeightMap.set(card.id, measuredCardHeights[card.id])
      continue
    }
    let h = 76
    if (!card.collapsed) {
      if (card.imageData) {
        const img = loadedImages.get(card.id)
        if (img && img.naturalWidth > 0) {
          const innerW = w - 32
          const scaledH = Math.min(220, Math.round((img.naturalHeight / img.naturalWidth) * innerW))
          h += scaledH + 14
        } else {
          h += 150
        }
      }
      if (card.notes && measureCtx) {
        measureCtx.font = '600 13px Nunito, system-ui, sans-serif'
        const lines = wrapTextLines(measureCtx, card.notes, w - 32)
        h += lines.length * 19 + 16
      }
      if (card.linkedBookId) {
        h += 34
      }
      h += 28
    }
    cardHeightMap.set(card.id, Math.max(76, h))
  }

  // Compute bounding box covering all cards, stickies, texts, drawings
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  const includeBox = (x: number, y: number, w: number, h: number) => {
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x + w)
    maxY = Math.max(maxY, y + h)
  }

  for (const card of board.cards) {
    includeBox(card.x, card.y, getCardWidth(card.size), cardHeightMap.get(card.id) ?? 180)
  }
  for (const sticky of board.stickies) {
    includeBox(sticky.x, sticky.y, 200, 200)
  }
  for (const textBox of board.texts) {
    includeBox(textBox.x, textBox.y, 260, 72)
  }
  for (const stroke of board.drawings) {
    for (const pt of stroke.points) {
      includeBox(pt.x - 10, pt.y - 10, 20, 20)
    }
  }

  if (!Number.isFinite(minX)) {
    minX = 0
    minY = 0
    maxX = 1100
    maxY = 720
  }

  const padding = 64
  const headerHeight = 76
  const offsetX = Math.min(0, minX) < 0 ? -minX + padding : Math.max(padding - minX, 0)
  const offsetY = headerHeight + padding - Math.min(minY, 0)

  const contentW = Math.max(1120, Math.ceil(maxX - Math.min(minX, 0) + padding * 2))
  const contentH = Math.max(760, Math.ceil(maxY - Math.min(minY, 0) + headerHeight + padding * 2))

  // Cap DPR scale so extremely huge canvases stay within browser canvas limits
  const scale = contentW * contentH > 3_500_000 ? 1.5 : 2

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(contentW * scale)
  canvas.height = Math.round(contentH * scale)

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context unavailable')

  ctx.scale(scale, scale)

  // Background fill + dot grid
  ctx.fillStyle = '#f8f7fc'
  ctx.fillRect(0, 0, contentW, contentH)

  ctx.fillStyle = '#d3c6e6'
  for (let gx = 20; gx < contentW; gx += 20) {
    for (let gy = 20; gy < contentH; gy += 20) {
      ctx.beginPath()
      ctx.arc(gx, gy, 1.15, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Board Header Banner
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, contentW, headerHeight)
  ctx.fillStyle = '#e4dced'
  ctx.fillRect(0, headerHeight - 1, contentW, 1)

  ctx.fillStyle = '#2a1a4a'
  ctx.font = '800 22px Nunito, system-ui, sans-serif'
  ctx.fillText(board.title, 32, 36)

  ctx.fillStyle = '#7b6e91'
  ctx.font = '600 13px Nunito, system-ui, sans-serif'
  ctx.fillText(
    `${board.description}  ·  HaVen Boards`,
    32,
    58
  )

  const shiftX = (x: number) => x + offsetX
  const shiftY = (y: number) => y + offsetY

  // 1. Curved SVG-style Bezier Links
  for (const link of board.links) {
    const fromCard = board.cards.find((c) => c.id === link.fromCardId)
    const toCard = board.cards.find((c) => c.id === link.toCardId)
    if (!fromCard || !toCard) continue

    const fromW = getCardWidth(fromCard.size)
    const toW = getCardWidth(toCard.size)
    const fromH = cardHeightMap.get(fromCard.id) ?? 180
    const toH = cardHeightMap.get(toCard.id) ?? 180

    const fx = shiftX(fromCard.x)
    const fy = shiftY(fromCard.y)
    const tx = shiftX(toCard.x)
    const ty = shiftY(toCard.y)

    const leftToRight = fx + fromW / 2 <= tx + toW / 2
    const x1 = leftToRight ? fx + fromW : fx
    const y1 = fy + fromH / 2
    const x2 = leftToRight ? tx : tx + toW
    const y2 = ty + toH / 2
    const curveOffset = Math.max(60, Math.abs(x2 - x1) * 0.45)
    const cx1 = leftToRight ? x1 + curveOffset : x1 - curveOffset
    const cx2 = leftToRight ? x2 - curveOffset : x2 + curveOffset

    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.bezierCurveTo(cx1, y1, cx2, y2, x2, y2)
    ctx.strokeStyle = '#a993cc'
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
    ctx.stroke()

    ctx.fillStyle = '#a993cc'
    ctx.beginPath()
    ctx.arc(x1, y1, 3.8, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x2, y2, 4.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // 2. Cards (including Image Cards)
  for (const card of board.cards) {
    const colorCfg = getCardColorConfig(card.color)
    const w = getCardWidth(card.size)
    const h = cardHeightMap.get(card.id) ?? 180
    const x = shiftX(card.x)
    const y = shiftY(card.y)

    ctx.save()
    ctx.shadowColor = 'rgba(42, 26, 74, 0.10)'
    ctx.shadowBlur = 14
    ctx.shadowOffsetY = 5

    drawRoundedRect(ctx, x, y, w, h, 16)
    ctx.fillStyle = colorCfg.bgHex
    ctx.fill()
    ctx.restore()

    drawRoundedRect(ctx, x, y, w, h, 16)
    ctx.strokeStyle = colorCfg.borderHex
    ctx.lineWidth = 1.5
    ctx.stroke()

    // Top accent bar clipped inside rounded card
    ctx.save()
    drawRoundedRect(ctx, x, y, w, h, 16)
    ctx.clip()
    ctx.fillStyle = colorCfg.accentHex
    ctx.fillRect(x, y, w, 6)

    let cursorY = y + 20

    // Type pill
    ctx.font = '800 11px Nunito, system-ui, sans-serif'
    const typeLabel = card.type
    const pillW = ctx.measureText(typeLabel).width + 18
    drawRoundedRect(ctx, x + 16, cursorY, pillW, 22, 11)
    ctx.fillStyle = colorCfg.badgeBgHex
    ctx.fill()
    ctx.fillStyle = colorCfg.badgeTextHex
    ctx.fillText(typeLabel, x + 25, cursorY + 15)

    cursorY += 34

    // Title
    if (card.title) {
      ctx.fillStyle = '#2a1a4a'
      ctx.font = '800 16px Nunito, system-ui, sans-serif'
      const titleLines = wrapTextLines(ctx, card.title, w - 32)
      for (const line of titleLines) {
        ctx.fillText(line, x + 16, cursorY + 8)
        cursorY += 20
      }
      cursorY += 4
    }

    if (!card.collapsed) {
      // Uploaded Image
      const img = card.imageData ? loadedImages.get(card.id) : undefined
      if (img && img.naturalWidth > 0) {
        const innerW = w - 32
        const maxImgH = 210
        const ratio = Math.min(innerW / img.naturalWidth, maxImgH / img.naturalHeight, 1)
        const drawW = Math.round(img.naturalWidth * ratio)
        const drawH = Math.round(img.naturalHeight * ratio)
        const imgX = x + 16 + Math.round((innerW - drawW) / 2)

        ctx.save()
        drawRoundedRect(ctx, imgX, cursorY, drawW, drawH, 10)
        ctx.clip()
        ctx.drawImage(img, imgX, cursorY, drawW, drawH)
        ctx.restore()
        cursorY += drawH + 12
      }

      // Notes
      if (card.notes) {
        ctx.fillStyle = '#4e465c'
        ctx.font = '600 13px Nunito, system-ui, sans-serif'
        const noteLines = wrapTextLines(ctx, card.notes, w - 32)
        for (const line of noteLines) {
          ctx.fillText(line, x + 16, cursorY + 8)
          cursorY += 18
        }
        cursorY += 8
      }

      // Linked book badge
      const linkedBook = getLinkedBookOption(card.linkedBookId)
      if (linkedBook) {
        ctx.font = '800 10px Nunito, system-ui, sans-serif'
        const bookLabel = card.linkedChapter
          ? `${linkedBook.label} · ${card.linkedChapter}`
          : linkedBook.label
        const badgeW = Math.min(w - 32, ctx.measureText(bookLabel).width + 16)
        drawRoundedRect(ctx, x + 16, cursorY, badgeW, 20, 6)
        ctx.fillStyle = '#ffffff'
        ctx.fill()
        ctx.strokeStyle = '#e4dced'
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.fillStyle = '#5b3bb3'
        ctx.fillText(bookLabel, x + 24, cursorY + 13)
      }
    }

    ctx.restore()
  }

  // 3. Sticky Notes (200x200)
  for (const sticky of board.stickies) {
    const cfg = getStickyColorConfig(sticky.color)
    const x = shiftX(sticky.x)
    const y = shiftY(sticky.y)

    ctx.save()
    ctx.shadowColor = 'rgba(42, 26, 74, 0.14)'
    ctx.shadowBlur = 12
    ctx.shadowOffsetY = 6
    drawRoundedRect(ctx, x, y, 200, 200, 12)
    ctx.fillStyle = cfg.bgHex
    ctx.fill()
    ctx.restore()

    drawRoundedRect(ctx, x, y, 200, 200, 12)
    ctx.strokeStyle = cfg.borderHex
    ctx.lineWidth = 1.5
    ctx.stroke()

    ctx.save()
    drawRoundedRect(ctx, x, y, 200, 200, 12)
    ctx.clip()
    ctx.fillStyle = cfg.headerHex
    ctx.fillRect(x, y, 200, 28)

    ctx.fillStyle = '#33283f'
    ctx.font = '700 14px Nunito, system-ui, sans-serif'
    const lines = wrapTextLines(ctx, sticky.text || '', 172)
    let ty = y + 48
    for (const line of lines) {
      if (ty > y + 188) break
      ctx.fillText(line, x + 14, ty)
      ty += 20
    }
    ctx.restore()
  }

  // 4. Free Text Boxes
  for (const textBox of board.texts) {
    const sizeCfg = getTextBoxSizeConfig(textBox.size)
    const colorCfg = getTextBoxColorConfig(textBox.color)
    const x = shiftX(textBox.x)
    const y = shiftY(textBox.y)

    ctx.save()
    ctx.fillStyle = colorCfg.hex
    ctx.font = `800 ${sizeCfg.fontSize}px Nunito, system-ui, sans-serif`
    const lines = wrapTextLines(ctx, textBox.text || '', 420)
    let ty = y + sizeCfg.fontSize + 4
    for (const line of lines) {
      ctx.fillText(line, x + 6, ty)
      ty += Math.round(sizeCfg.fontSize * 1.25)
    }
    ctx.restore()
  }

  // 5. Freehand Drawings
  for (const stroke of board.drawings) {
    if (stroke.points.length === 0) continue
    ctx.save()
    ctx.strokeStyle = stroke.color
    ctx.fillStyle = stroke.color
    ctx.lineWidth = getStrokeWidth(stroke.thickness)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    if (stroke.points.length === 1) {
      const pt = stroke.points[0]
      ctx.beginPath()
      ctx.arc(shiftX(pt.x), shiftY(pt.y), ctx.lineWidth / 2, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.beginPath()
      ctx.moveTo(shiftX(stroke.points[0].x), shiftY(stroke.points[0].y))
      for (let i = 1; i < stroke.points.length; i += 1) {
        const prev = stroke.points[i - 1]
        const curr = stroke.points[i]
        const midX = shiftX((prev.x + curr.x) / 2)
        const midY = shiftY((prev.y + curr.y) / 2)
        ctx.quadraticCurveTo(shiftX(prev.x), shiftY(prev.y), midX, midY)
      }
      const last = stroke.points[stroke.points.length - 1]
      ctx.lineTo(shiftX(last.x), shiftY(last.y))
      ctx.stroke()
    }
    ctx.restore()
  }

  return canvas
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? ''
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

function buildSinglePagePdfFromJpeg(
  jpegBytes: Uint8Array,
  imgWidthPx: number,
  imgHeightPx: number
): Blob {
  // Fit onto a clean landscape or portrait page (max 842pt wide)
  const maxPageWidth = 842
  const maxPageHeight = 595
  const aspect = imgWidthPx / Math.max(1, imgHeightPx)
  let pageW = maxPageWidth
  let pageH = Math.round(pageW / aspect)
  if (pageH > maxPageHeight && aspect < 1) {
    pageH = 842
    pageW = Math.round(pageH * aspect)
  }
  pageW = Math.max(300, Math.min(1440, pageW))
  pageH = Math.max(240, Math.min(1440, pageH))

  const encoder = new TextEncoder()
  const chunks: Uint8Array[] = []
  const offsets: number[] = [0]
  let totalLength = 0

  const pushStr = (s: string) => {
    const bytes = encoder.encode(s)
    chunks.push(bytes)
    totalLength += bytes.length
  }

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes)
    totalLength += bytes.length
  }

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')

  // 1: Catalog
  offsets.push(totalLength)
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')

  // 2: Pages
  offsets.push(totalLength)
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n')

  // 3: Page
  offsets.push(totalLength)
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  )

  // 4: Image XObject (JPEG)
  offsets.push(totalLength)
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidthPx} /Height ${imgHeightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  )
  pushBytes(jpegBytes)
  pushStr('\nendstream\nendobj\n')

  // 5: Page Content Stream drawing image full-bleed
  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`
  offsets.push(totalLength)
  pushStr(`5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`)

  // xref table
  const xrefStart = totalLength
  pushStr(`xref\n0 ${offsets.length}\n`)
  pushStr('0000000000 65535 f \n')
  for (let i = 1; i < offsets.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`)
  }

  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  )

  return new Blob(chunks as BlobPart[], { type: 'application/pdf' })
}

export async function exportBoardAsPng(
  board: IdeaBoard,
  measuredCardHeights: Record<string, number>
): Promise<string> {
  const canvas = await renderBoardToCanvas(board, measuredCardHeights)
  const filename = `${sanitizeFilename(board.title)}.png`
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('PNG export failed')
  triggerDownload(blob, filename)
  return filename
}

export async function exportBoardAsPdf(
  board: IdeaBoard,
  measuredCardHeights: Record<string, number>
): Promise<string> {
  const canvas = await renderBoardToCanvas(board, measuredCardHeights)
  const filename = `${sanitizeFilename(board.title)}.pdf`
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.94)
  const jpegBytes = dataUrlToUint8Array(jpegDataUrl)
  const pdfBlob = buildSinglePagePdfFromJpeg(jpegBytes, canvas.width, canvas.height)
  triggerDownload(pdfBlob, filename)
  return filename
}
