'use client'

import { Select } from './index.js'
import { useState } from 'react'
import { CircleCheck, CircleMinus, Users } from 'lucide-react'

function FieldDemo({ icon: Icon, title, detail, children }) {
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 370 }}>
      <strong><Icon size={18} aria-hidden="true" /> {title}</strong>
      <span>{detail}</span>
      {children}
    </div>
  )
}

const roles = ['Viewer', 'Commenter', 'Editor', 'Admin']

const permissions = [
  'View projects',
  'Leave comments',
  'Edit project files',
  'Manage members',
]

function Demo() {
  const [role, setRole] = useState('Editor')
  const count = roles.indexOf(role) + 1
  return (
    <FieldDemo
      icon={Users}
      title="Member access"
      detail={count + ' of 4 permissions enabled'}
      progress={count / 4}
    >
      <Select
        variant="glide"
        label="Workspace role"
        name="role"
        value={role}
        options={roles}
        onChange={(event) => setRole(event.target.value)}
      />
      <div className="fox-field-demo__checks">
        {permissions.map((text, i) => {
          const granted = i < count
          const Mark = granted ? CircleCheck : CircleMinus
          return (
            <span key={text} data-met={granted || undefined}>
              <Mark size={18} aria-hidden="true" />
              {text}
              <span className="fox-field-demo__hidden">
                {granted ? ' enabled' : ' disabled'}
              </span>
            </span>
          )
        })}
      </div>
    </FieldDemo>
  )
}

export default function Example() {
  return <Demo />
}
