// Local-first persistence layer.
//
// All user data lives in the browser via IndexedDB. Nothing is ever sent to a
// server. Because browser storage can be cleared (clearing site data, profile
// resets, etc.), we also support one-click JSON export/import so months of logs
// can be backed up and moved between devices.

const DB_NAME = 'personaltrainer'
const DB_VERSION = 1
const STORE = 'profiles'
const META = 'meta'

let dbPromise = null

function openDB() {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(META)) {
        db.createObjectStore(META, { keyPath: 'key' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  return dbPromise
}

function tx(storeName, mode, fn) {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const t = db.transaction(storeName, mode)
        const store = t.objectStore(storeName)
        const result = fn(store)
        t.oncomplete = () => resolve(result.value)
        t.onerror = () => reject(t.error)
        t.onabort = () => reject(t.error)
      }),
  )
}

// IndexedDB requests resolve asynchronously; we stash the value so the
// transaction's oncomplete can hand it back.
function reqValue(request) {
  const box = { value: undefined }
  request.onsuccess = () => {
    box.value = request.result
  }
  return box
}

export function getAllProfiles() {
  return tx(STORE, 'readonly', (s) => reqValue(s.getAll()))
}

export function getProfile(id) {
  return tx(STORE, 'readonly', (s) => reqValue(s.get(id)))
}

export function saveProfile(profile) {
  profile.updatedAt = new Date().toISOString()
  return tx(STORE, 'readwrite', (s) => reqValue(s.put(profile)))
}

export function deleteProfile(id) {
  return tx(STORE, 'readwrite', (s) => reqValue(s.delete(id)))
}

export async function getActiveProfileId() {
  const row = await tx(META, 'readonly', (s) => reqValue(s.get('activeProfileId')))
  return row ? row.value : null
}

export function setActiveProfileId(id) {
  return tx(META, 'readwrite', (s) => reqValue(s.put({ key: 'activeProfileId', value: id })))
}

// ---- Backup / restore -----------------------------------------------------

export async function exportAll() {
  const profiles = await getAllProfiles()
  const activeProfileId = await getActiveProfileId()
  return {
    app: 'personaltrainer',
    version: DB_VERSION,
    exportedAt: new Date().toISOString(),
    activeProfileId,
    profiles,
  }
}

export async function downloadBackup() {
  const data = await exportAll()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `personaltrainer-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export async function importAll(data, { replace = false } = {}) {
  if (!data || data.app !== 'personaltrainer' || !Array.isArray(data.profiles)) {
    throw new Error('This does not look like a PersonalTrainer backup file.')
  }
  if (replace) {
    const existing = await getAllProfiles()
    await Promise.all(existing.map((p) => deleteProfile(p.id)))
  }
  for (const p of data.profiles) {
    await saveProfile(p)
  }
  if (data.activeProfileId) await setActiveProfileId(data.activeProfileId)
  return data.profiles.length
}
