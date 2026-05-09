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
  const componentName = toPascalCase(rawName)

  if (!componentName) {
    console.error('Usage: npm run create:component -- <ComponentName>')
    process.exit(1)
  }

  const componentDir = path.join(projectRoot, 'src', 'components', componentName)
  const jsxPath = path.join(componentDir, `${componentName}.jsx`)
  const cssPath = path.join(componentDir, `${componentName}.css`)
  const indexPath = path.join(componentDir, 'index.js')

  if (await pathExists(componentDir)) {
    console.error(`Component already exists: src/components/${componentName}`)
    process.exit(1)
  }

  const className = toKebabCase(componentName)

  const jsxTemplate = `import './${componentName}.css'

function ${componentName}() {
  return <div className="${className}">${componentName} Text</div>
}

export default ${componentName}
`

  const cssTemplate = `.${className} {
  font-size: 16px;
  color: #000;
  width: 100%;
}
`

  const indexTemplate = `export { default as ${componentName} } from './${componentName}'
`

  await mkdir(componentDir, { recursive: true })
  await writeFile(jsxPath, jsxTemplate, 'utf8')
  await writeFile(cssPath, cssTemplate, 'utf8')
  await writeFile(indexPath, indexTemplate, 'utf8')

  console.log(`Created component at src/components/${componentName}`)
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
