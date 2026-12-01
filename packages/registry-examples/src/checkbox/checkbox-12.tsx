'use client'

import { type CheckedState, MotionCheckbox, MotionCheckboxWithLabel } from '@gentleduck/registry-ui/checkbox'
import { Label } from '@gentleduck/registry-ui/label'
import * as React from 'react'

export default function Checkbox12() {
  const [tasks, setTasks] = React.useState([
    { checked: true, id: 'checkbox-12-design', label: 'Design system review' },
    { checked: false, id: 'checkbox-12-tests', label: 'Write integration tests' },
    { checked: false, id: 'checkbox-12-deploy', label: 'Deploy to staging' },
  ])
  const done = tasks.filter((task) => task.checked).length
  const all: CheckedState = done === tasks.length ? true : done > 0 ? 'indeterminate' : false

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 border-b pb-3">
        <MotionCheckbox
          checked={all}
          id="checkbox-12-all"
          onCheckedChange={() => setTasks((current) => current.map((task) => ({ ...task, checked: all !== true })))}
        />
        <Label className="font-medium" htmlFor="checkbox-12-all">
          Select all tasks
        </Label>
      </div>
      <div className="flex flex-col gap-2 ps-6">
        {tasks.map((task, index) => (
          <MotionCheckboxWithLabel
            checkbox={{
              checked: task.checked,
              onCheckedChange: (next) =>
                setTasks((current) =>
                  current.map((other) => (other.id === task.id ? { ...other, checked: next === true } : other)),
                ),
            }}
            id={task.id}
            index={index}
            key={task.id}
            label={{ children: task.label }}
          />
        ))}
      </div>
    </div>
  )
}
