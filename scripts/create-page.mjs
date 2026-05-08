import { mkdir, writeFile, access } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const projectRoot = path.resolve(__dirname, '..')

function toPascalCase(value) {
  const cleaned = value.replace(/[^a-zA-Z0-9-_ ]/g, ' ').trim()
  if (!cleaned) return ''

  return cleaned
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join('')
}

function toKebabCase(value) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase()
}

async function pathExists(targetPath) {
  try {
    await access(targetPath)
    return true
  } catch {
    return false
  }
}

async function run() {
  const rawName = process.argv[2] ?? ''
  const pageName = toPascalCase(rawName)

  if (!pageName) {
    console.error('Usage: npm run create:page -- <PageName>')
    process.exit(1)
  }

  const folderName = toKebabCase(pageName)
  const pageDir = path.join(projectRoot, 'src', 'pages', folderName)
  const jsxPath = path.join(pageDir, `${pageName}.jsx`)
  const cssPath = path.join(pageDir, `${pageName}.css`)

  if (await pathExists(pageDir)) {
    console.error(`Page already exists: src/pages/${folderName}`)
    process.exit(1)
  }

  const className = `${folderName}-page`

  const jsxTemplate = `import './${pageName}.css'

function ${pageName}() {
  return <div className="${className}">This is the ${pageName} page content</div>
}

export default ${pageName}
`

  const cssTemplate = `.${className} {
  font-size: 16px;
  color: #000;
  width: 100%;
}
`

  await mkdir(pageDir, { recursive: true })
  await writeFile(jsxPath, jsxTemplate, 'utf8')
  await writeFile(cssPath, cssTemplate, 'utf8')

  console.log(`Created page at src/pages/${folderName}`)
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
