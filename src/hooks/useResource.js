import { useCallback, useEffect, useState } from 'react'

// Loads a list from an api object ({list, create, update, remove}) and keeps local state in sync.
export default function useResource(api) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    setError('')
    try { setItems(await api.list()) } catch (e) { setError(e.message) } finally { setLoading(false) }
  }, [api])

  useEffect(() => { reload() }, [reload])

  const create = async (v) => { await api.create(v); await reload() }
  const update = async (id, v) => { await api.update(id, v); await reload() }
  const remove = async (id) => { await api.remove(id); await reload() }

  return { items, loading, error, reload, create, update, remove }
}
