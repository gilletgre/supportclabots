import { useMemo, useRef, useState } from 'react'
import './App.css'

const raciOptions = ['R', 'A', 'C', 'I', '-']

const defaultRoles = ['Sponsor', 'Chef de projet', 'Ops', 'Support']
const defaultTasks = [
  {
    id: 'tsk-1',
    name: 'Prendre le ticket',
    raci: {
      Sponsor: 'I',
      'Chef de projet': 'A',
      Ops: 'C',
      Support: 'R',
    },
  },
  {
    id: 'tsk-2',
    name: 'Communiquer au client',
    raci: {
      Sponsor: 'I',
      'Chef de projet': 'A',
      Ops: 'I',
      Support: 'R',
    },
  },
  {
    id: 'tsk-3',
    name: 'Livrer la solution',
    raci: {
      Sponsor: 'C',
      'Chef de projet': 'A',
      Ops: 'R',
      Support: 'I',
    },
  },
]

function App() {
  const [roles, setRoles] = useState(defaultRoles)
  const [tasks, setTasks] = useState(defaultTasks)
  const [taskName, setTaskName] = useState('')
  const [roleName, setRoleName] = useState('')
  const taskCounter = useRef(defaultTasks.length + 1)

  const assignmentsByRole = useMemo(() => {
    return roles.map((role) => {
      const owned = tasks.filter((t) => t.raci?.[role] === 'R').length
      const accountable = tasks.filter((t) => t.raci?.[role] === 'A').length
      return { role, owned, accountable }
    })
  }, [roles, tasks])

  const missingAccountable = useMemo(
    () => tasks.filter((t) => !roles.some((role) => t.raci?.[role] === 'A')),
    [roles, tasks],
  )

  const addTask = () => {
    const name = taskName.trim()
    if (!name) return
    const nextId = `tsk-${taskCounter.current++}`
    const blankMatrix = roles.reduce((acc, role) => {
      acc[role] = '-'
      return acc
    }, {})
    setTasks([{ id: nextId, name, raci: blankMatrix }, ...tasks])
    setTaskName('')
  }

  const addRole = () => {
    const newRole = roleName.trim()
    if (!newRole || roles.includes(newRole)) return
    setRoles([...roles, newRole])
    setTasks((prev) =>
      prev.map((task) => ({
        ...task,
        raci: { ...task.raci, [newRole]: '-' },
      })),
    )
    setRoleName('')
  }

  const updateAssignment = (taskId, role, value) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task
        return {
          ...task,
          raci: { ...task.raci, [role]: value },
        }
      }),
    )
  }

  return (
    <div className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">Support RACI</p>
          <h1>Visibilité claire sur qui fait quoi</h1>
          <p className="lede">
            Ajoutez vos tâches, vos rôles, et affectez les responsabilités
            (RACI) pour régler plus vite chaque ticket client.
          </p>
          <div className="chips">
            <span className="chip">R = Responsable</span>
            <span className="chip">A = Accountable</span>
            <span className="chip">C = Consulté</span>
            <span className="chip">I = Informé</span>
          </div>
        </div>
        <div className="stats-panel">
          <div>
            <p className="stat-label">Tâches</p>
            <p className="stat-value">{tasks.length}</p>
          </div>
          <div>
            <p className="stat-label">Rôles</p>
            <p className="stat-value">{roles.length}</p>
          </div>
          <div>
            <p className="stat-label">Sans A</p>
            <p className="stat-value warning">{missingAccountable.length}</p>
          </div>
        </div>
      </header>

      {missingAccountable.length > 0 && (
        <div className="alert">
          {missingAccountable.length} tâche
          {missingAccountable.length > 1 ? 's' : ''} sans responsable
          &nbsp;Accountable.
        </div>
      )}

      <section className="actions">
        <div className="action-card">
          <p className="action-label">Ajouter une tâche</p>
          <div className="action-row">
            <input
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              placeholder="Ex: Préparer la réponse client"
            />
            <button onClick={addTask}>Ajouter</button>
          </div>
        </div>
        <div className="action-card">
          <p className="action-label">Ajouter un rôle</p>
          <div className="action-row">
            <input
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              placeholder="Ex: Qualité"
            />
            <button onClick={addRole}>Ajouter</button>
          </div>
        </div>
      </section>

      <section className="matrix-card">
        <div className="matrix-head">
          <div>
            <p className="action-label">Matrice RACI</p>
            <p className="muted">
              Choisissez R, A, C ou I pour chaque couple tâche/rôle.
            </p>
          </div>
        </div>
        <div className="matrix-wrapper">
          <div className="matrix">
            <div className="matrix-row header-row">
              <div className="task-col">Tâche</div>
              {roles.map((role) => (
                <div key={role} className="role-col">
                  {role}
                </div>
              ))}
            </div>
            {tasks.map((task) => (
              <div key={task.id} className="matrix-row">
                <div className="task-col primary">{task.name}</div>
                {roles.map((role) => (
                  <div key={role} className="role-col">
                    <select
                      value={task.raci?.[role] ?? '-'}
                      onChange={(e) =>
                        updateAssignment(task.id, role, e.target.value)
                      }
                    >
                      {raciOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="roles">
        <p className="action-label">Charge par rôle</p>
        <div className="role-grid">
          {assignmentsByRole.map(({ role, owned, accountable }) => (
            <div key={role} className="role-card">
              <p className="role-name">{role}</p>
              <p className="muted">R: {owned} tâche{owned > 1 ? 's' : ''}</p>
              <p className="muted">
                A: {accountable} tâche{accountable > 1 ? 's' : ''}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default App
