// All database access lives here so UI components never call Supabase directly.
import { supabase } from '../lib/supabase'

const unwrap = ({ data, error }) => {
  if (error) throw new Error(error.message)
  return data
}

// user_id is filled by the database default (auth.uid()), and RLS limits every query to the owner.
const crud = (table, select = '*') => ({
  list: async () => unwrap(await supabase.from(table).select(select).order('created_at', { ascending: false })),
  create: async (values) => unwrap(await supabase.from(table).insert(values).select(select).single()),
  update: async (id, values) => unwrap(await supabase.from(table).update(values).eq('id', id).select(select).single()),
  remove: async (id) => unwrap(await supabase.from(table).delete().eq('id', id)),
})

export const projectsApi = crud('projects')
export const tasksApi = crud('tasks', '*, projects(name)')
export const bugsApi = crud('bug_reports', '*, projects(name)')

export const profileApi = {
  update: async (id, values) => unwrap(await supabase.from('profiles').update(values).eq('id', id).select().single()),
}
