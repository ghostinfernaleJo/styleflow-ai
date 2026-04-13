export function buildFilename({ clientName, projectName, type, format, index = 1, ext = 'jpg' }) {
  const clean = (str) => str
    ? str.replace(/[^a-zA-Z0-9\u00C0-\u024F]/g, '').substring(0, 20)
    : 'NoName'

  const formatClean = (format || '1:1').replace(':', 'x')
  const parts = [
    clean(clientName),
    clean(projectName),
    type || 'visual',
    formatClean,
    `v${index}`
  ]
  return `${parts.join('_')}.${ext}`
}
