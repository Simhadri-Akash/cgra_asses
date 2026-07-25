import mammoth from "mammoth"
import { readdirSync, writeFileSync, mkdirSync } from "node:fs"
import { join } from "node:path"

const dataDir = "data"
const outDir = "data/extracted"
mkdirSync(outDir, { recursive: true })

const files = readdirSync(dataDir).filter((f) => f.endsWith(".docx"))

for (const f of files) {
  const { value } = await mammoth.extractRawText({ path: join(dataDir, f) })
  const outName = f.replace(/\.docx$/, ".txt")
  writeFileSync(join(outDir, outName), value)
  console.log(`[extract] ${f} -> ${outName} (${value.length} chars)`)
}
