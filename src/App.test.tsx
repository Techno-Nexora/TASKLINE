import { describe, expect, it } from 'vitest'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { createLocalStorageRepository, STORAGE_KEY } from './storage/localStorageRepository'
import { serializeBackup } from './storage/backup'
import { toISODate } from './lib/dateUtils'
import type { Task } from './types'

const today = toISODate()

function setup(seed?: Task[]) {
  if (seed) localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, tasks: seed }))
  const repo = createLocalStorageRepository(localStorage)
  const user = userEvent.setup()
  const utils = render(<App repo={repo} />)
  return { user, repo, ...utils }
}

const task = (over: Partial<Task>): Task => ({ id: Math.random().toString(36).slice(2), title: 'Task', due: null, done: false, createdAt: Date.now(), completedAt: null, ...over })

async function addTask(user: ReturnType<typeof userEvent.setup>, title: string) {
  await user.type(screen.getByLabelText('Task title'), `${title}{Enter}`)
}

describe('Taskline app', () => {
  it('shows the first-run state', () => {
    setup()
    expect(screen.getByRole('heading', { name: 'Welcome to Taskline' })).toBeInTheDocument()
    expect(screen.getByText('No tasks yet')).toBeInTheDocument()
  })

  it('adds a task with Enter and keeps focus for the next one', async () => {
    const { user } = setup()
    await addTask(user, 'Send invoice')
    expect(screen.getByText('Send invoice')).toBeInTheDocument()
    expect(screen.getByLabelText('Task title')).toHaveValue('')
    expect(screen.getByLabelText('Task title')).toHaveFocus()
  })

  it('rejects an empty title with a message', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: 'Add task' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Give the task a title first.')
    await user.type(screen.getByLabelText('Task title'), 'x')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('adds a task with a due date into the right section', async () => {
    const { user } = setup()
    await user.type(screen.getByLabelText('Due date (optional)'), today)
    await addTask(user, 'Due today')
    const section = screen.getByRole('region', { name: /Today/ })
    expect(within(section).getByText('Due today')).toBeInTheDocument()
  })

  it('saves tasks so they survive a reload', async () => {
    const { user, unmount } = setup()
    await addTask(user, 'Remember me')
    await waitFor(() => expect(localStorage.getItem(STORAGE_KEY)).toContain('Remember me'))
    unmount()
    render(<App repo={createLocalStorageRepository(localStorage)} />)
    expect(screen.getByText('Remember me')).toBeInTheDocument()
  })

  it('edits a task in place', async () => {
    const { user } = setup([task({ title: 'Old title' })])
    await user.click(screen.getByRole('button', { name: 'Edit Old title' }))
    const input = screen.getByLabelText('Title')
    await user.clear(input)
    await user.type(input, 'New title{Enter}')
    expect(screen.getByText('New title')).toBeInTheDocument()
    expect(screen.queryByText('Old title')).not.toBeInTheDocument()
  })

  it('cancels an edit with Escape', async () => {
    const { user } = setup([task({ title: 'Keep me' })])
    await user.click(screen.getByRole('button', { name: 'Edit Keep me' }))
    await user.type(screen.getByLabelText('Title'), ' changed{Escape}')
    expect(screen.getByText('Keep me')).toBeInTheDocument()
  })

  it('completes a task and moves it to Completed', async () => {
    const { user } = setup([task({ title: 'Finish me' }), task({ title: 'Still open' })])
    await user.click(screen.getByRole('checkbox', { name: /Finish me/ }))
    await waitFor(() => expect(within(screen.getByRole('region', { name: /Completed/ })).getByText('Finish me')).toBeInTheDocument())
    expect(screen.getByText('1 of 2 done')).toBeInTheDocument()
  })

  it('deletes a task and brings it back with Undo', async () => {
    const { user } = setup([task({ title: 'Oops' })])
    await user.click(screen.getByRole('button', { name: 'Delete Oops' }))
    await waitFor(() => expect(screen.queryByText('Oops')).not.toBeInTheDocument())
    expect(screen.getByText('Deleted “Oops”')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(screen.getByText('Oops')).toBeInTheDocument()
  })

  it('searches and highlights matches', async () => {
    const { user } = setup([task({ title: 'Send invoice to Acme' }), task({ title: 'Buy milk' })])
    await user.type(screen.getByLabelText('Search tasks'), 'acme')
    expect(screen.queryByText('Buy milk')).not.toBeInTheDocument()
    expect(screen.getByText('Acme').tagName).toBe('MARK')
    await user.clear(screen.getByLabelText('Search tasks'))
    await user.type(screen.getByLabelText('Search tasks'), 'zzz')
    expect(screen.getByText(/No tasks match/)).toBeInTheDocument()
  })

  it('switches views from the sidebar and with number keys', async () => {
    const { user } = setup([task({ title: 'Today task', due: today }), task({ title: 'Someday' })])
    await user.click(screen.getByRole('button', { name: /^Today/ }))
    expect(screen.getByRole('heading', { level: 1, name: 'Today' })).toBeInTheDocument()
    expect(screen.queryByText('Someday')).not.toBeInTheDocument()
    await user.keyboard('1')
    expect(screen.getByRole('heading', { level: 1, name: 'All tasks' })).toBeInTheDocument()
  })

  it('clears completed tasks with Undo', async () => {
    const { user } = setup([task({ title: 'Done one', done: true, completedAt: 1 }), task({ title: 'Open one' })])
    await user.click(screen.getByRole('button', { name: 'Clear completed' }))
    expect(screen.queryByText('Done one')).not.toBeInTheDocument()
    expect(screen.getByText('Cleared 1 completed task')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(screen.getByText('Done one')).toBeInTheDocument()
  })

  it('celebrates when everything is done', () => {
    setup([task({ title: 'All finished', done: true, completedAt: 1 })])
    expect(screen.getByText('All done. Nice work!')).toBeInTheDocument()
  })

  it('opens shortcuts with ? and closes with Escape', async () => {
    const { user } = setup([task({ title: 'A' })])
    await user.keyboard('?')
    expect(screen.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('deletes everything from settings only after confirming, with Undo', async () => {
    const { user } = setup([task({ title: 'One' }), task({ title: 'Two' })])
    await user.click(screen.getByRole('button', { name: 'Settings' }))
    const dialog = screen.getByRole('dialog', { name: 'Settings' })
    await user.click(within(dialog).getByRole('button', { name: 'Delete all' }))
    expect(screen.getByText(/Delete all 2 tasks\?/)).toBeInTheDocument()
    const confirm = screen.getByRole('alertdialog')
    await user.click(within(confirm).getByRole('button', { name: 'Delete all' }))
    expect(screen.queryByText('One')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(screen.getByText('One')).toBeInTheDocument()
  })

  it('imports tasks from a backup file', async () => {
    const { user } = setup([task({ id: 'keep', title: 'Existing' })])
    await user.click(screen.getByRole('button', { name: 'Settings' }))
    const file = new File([serializeBackup([task({ id: 'keep', title: 'Existing' }), task({ id: 'new', title: 'From backup' })])], 'backup.json', { type: 'application/json' })
    await user.upload(screen.getByTestId('import-input'), file)
    expect(await screen.findByText('Imported 1 task.')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.getByText('From backup')).toBeInTheDocument()
  })

  it('refuses a file that is not a backup', async () => {
    const { user } = setup([task({ title: 'A' })])
    await user.click(screen.getByRole('button', { name: 'Settings' }))
    await user.upload(screen.getByTestId('import-input'), new File(['nope'], 'x.json', { type: 'application/json' }))
    expect(await screen.findByText(/isn’t a Taskline backup/)).toBeInTheDocument()
  })

  it('warns when the browser blocks storage', () => {
    const blocked = { setItem: () => { throw new Error('blocked') } } as unknown as Storage
    render(<App repo={createLocalStorageRepository(blocked)} />)
    expect(screen.getByText('This browser isn’t saving your tasks')).toBeInTheDocument()
    expect(screen.getByText('Not saved')).toBeInTheDocument()
  })

  it('switches to dark mode and remembers it', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: 'Switch to dark mode' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    await act(async () => {})
    expect(localStorage.getItem('taskline:prefs')).toContain('dark')
  })
})
