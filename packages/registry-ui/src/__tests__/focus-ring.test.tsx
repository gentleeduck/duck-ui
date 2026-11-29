import { cleanup, render, screen } from '@testing-library/react'
import * as React from 'react'
import { afterEach, describe, expect, test } from 'vitest'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../accordion'
import { Badge } from '../badge'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList } from '../breadcrumb'
import { Button } from '../button'
import { Checkbox } from '../checkbox'
import { Input } from '../input'
import { InputGroup, InputGroupInput } from '../input-group'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '../input-otp'
import { MotionRadioGroup, MotionRadioGroupItem, RadioGroup, RadioGroupItem } from '../radio-group'
import { MotionSelect, MotionSelectTrigger, Select, SelectTrigger, SelectValue } from '../select'
import { Slider } from '../slider'
import { MotionSwitch, Switch } from '../switch'
import { Tabs, TabsList, TabsTrigger } from '../tabs'
import { Textarea } from '../textarea'
import { Toggle } from '../toggle'

afterEach(cleanup)

const controls: [string, () => React.ReactNode, () => HTMLElement][] = [
  ['button', () => <Button>Save</Button>, () => screen.getByRole('button', { name: 'Save' })],
  ['input', () => <Input aria-label="Name" />, () => screen.getByRole('textbox', { name: 'Name' })],
  ['textarea', () => <Textarea aria-label="Notes" />, () => screen.getByRole('textbox', { name: 'Notes' })],
  ['checkbox', () => <Checkbox aria-label="Agree" />, () => screen.getByRole('checkbox', { name: 'Agree' })],
  ['switch', () => <Switch aria-label="Alerts" />, () => screen.getByRole('switch', { name: 'Alerts' })],
  [
    'radio',
    () => (
      <RadioGroup aria-label="Size" defaultValue="s">
        <RadioGroupItem aria-label="Small" value="s" />
      </RadioGroup>
    ),
    () => screen.getByRole('radio', { name: 'Small' }),
  ],
  ['toggle', () => <Toggle aria-label="Bold">B</Toggle>, () => screen.getByRole('button', { name: 'Bold' })],
  [
    'tab',
    () => (
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
        </TabsList>
      </Tabs>
    ),
    () => screen.getByRole('tab', { name: 'One' }),
  ],
  [
    'select',
    () => (
      <Select>
        <SelectTrigger aria-label="Fruit">
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
      </Select>
    ),
    () => screen.getByRole('combobox', { name: 'Fruit' }),
  ],
  ['slider', () => <Slider aria-label="Volume" defaultValue={[40]} />, () => screen.getByRole('slider')],
  [
    'accordion',
    () => (
      <Accordion type="single">
        <AccordionItem value="a">
          <AccordionTrigger>Shipping</AccordionTrigger>
          <AccordionContent>Two days.</AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
    () => screen.getByRole('button', { name: 'Shipping' }),
  ],
  [
    'link badge',
    () => (
      <Badge asChild variant="destructive">
        <a href="/changelog">New</a>
      </Badge>
    ),
    () => screen.getByRole('link', { name: 'New' }),
  ],
  [
    'breadcrumb link',
    () => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ),
    () => screen.getByRole('link', { name: 'Home' }),
  ],
]

const otherRing =
  /(^|:)focus-visible:(ring-(1|3|4|\[3px\])|ring-ring\/\d+|ring-offset-[1-9]|ring-destructive\/\d+|border-ring)$/

describe('registry-ui focus ring', () => {
  test.each(controls)('a %s draws the one 2px, full-strength ring under keyboard focus', (_, ui, target) => {
    render(ui())
    const classes = target().className.split(/\s+/)

    expect(classes).toEqual(expect.arrayContaining(['focus-visible:ring-2', 'focus-visible:ring-ring']))
    expect(classes.filter((name) => otherRing.test(name))).toEqual([])
  })
})

const flagged: [string, () => React.ReactNode, () => HTMLElement, string][] = [
  [
    'an invalid input',
    () => <Input aria-invalid aria-label="Email" />,
    () => screen.getByRole('textbox'),
    'aria-invalid:ring-destructive',
  ],
  [
    'a warning input',
    () => <Input aria-label="Password" data-warning />,
    () => screen.getByRole('textbox'),
    'data-warning:ring-warning',
  ],
  [
    'an invalid textarea',
    () => <Textarea aria-invalid aria-label="Notes" />,
    () => screen.getByRole('textbox'),
    'aria-invalid:ring-destructive',
  ],
  [
    'a warning textarea',
    () => <Textarea aria-label="Notes" data-warning />,
    () => screen.getByRole('textbox'),
    'data-warning:ring-warning',
  ],
  [
    'an invalid button',
    () => <Button aria-invalid>Save</Button>,
    () => screen.getByRole('button'),
    'aria-invalid:ring-destructive',
  ],
  [
    'an invalid checkbox',
    () => <Checkbox aria-invalid aria-label="Agree" />,
    () => screen.getByRole('checkbox'),
    'aria-invalid:ring-destructive',
  ],
  [
    'an invalid switch',
    () => <Switch aria-invalid aria-label="Alerts" />,
    () => screen.getByRole('switch'),
    'aria-invalid:ring-destructive',
  ],
  [
    'an invalid motion switch',
    () => <MotionSwitch aria-invalid aria-label="Alerts" />,
    () => screen.getByRole('switch').closest<HTMLElement>('[class*="has-focus-visible"]') ?? screen.getByRole('switch'),
    'has-aria-invalid:ring-destructive',
  ],
  [
    'an invalid radio',
    () => (
      <RadioGroup aria-label="Size">
        <RadioGroupItem aria-invalid aria-label="Small" value="s" />
      </RadioGroup>
    ),
    () => screen.getByRole('radio'),
    'aria-invalid:ring-destructive',
  ],
  [
    'an invalid motion radio',
    () => (
      <MotionRadioGroup aria-label="Size">
        <MotionRadioGroupItem aria-invalid aria-label="Small" value="s" />
      </MotionRadioGroup>
    ),
    () => screen.getByRole('radio'),
    'aria-invalid:ring-destructive',
  ],
  [
    'an invalid select',
    () => (
      <Select>
        <SelectTrigger aria-invalid aria-label="Fruit">
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
      </Select>
    ),
    () => screen.getByRole('combobox'),
    'aria-invalid:ring-destructive',
  ],
  [
    'an invalid motion select',
    () => (
      <MotionSelect>
        <MotionSelectTrigger aria-invalid aria-label="Fruit">
          <SelectValue placeholder="Pick" />
        </MotionSelectTrigger>
      </MotionSelect>
    ),
    () => screen.getByRole('combobox'),
    'aria-invalid:ring-destructive',
  ],
  [
    'an invalid input group',
    () => (
      <InputGroup>
        <InputGroupInput aria-invalid aria-label="Search" />
      </InputGroup>
    ),
    () => screen.getByRole('textbox').closest<HTMLElement>('[data-slot="input-group"]') ?? screen.getByRole('textbox'),
    'has-[[data-slot][aria-invalid=true]]:ring-destructive',
  ],
  [
    'an invalid code slot',
    () => (
      <InputOTP aria-label="Code" maxLength={1}>
        <InputOTPGroup>
          <InputOTPSlot aria-invalid index={0} />
        </InputOTPGroup>
      </InputOTP>
    ),
    () => document.querySelector<HTMLElement>('[data-slot="input-otp-slot"]') ?? document.body,
    'aria-invalid:ring-destructive',
  ],
]

const fadedOrWider = /^ring-(\d+|\[[^\]]+\]|(destructive|warning)\/\d+)$/

describe('registry-ui focus ring on a flagged field', () => {
  test.each(flagged)(
    '%s focuses with the same 2px ring, in its own colour at full strength',
    (_, ui, target, colour) => {
      render(ui())
      const classes = target().className.split(/\s+/)
      const flaggedRings = classes.filter((name) => {
        const at = name.lastIndexOf(':')
        return /invalid|warning/.test(name.slice(0, at)) && fadedOrWider.test(name.slice(at + 1))
      })

      expect(classes).toEqual(expect.arrayContaining([colour]))
      expect(flaggedRings).toEqual([])
    },
  )

  test.each(flagged)('%s eases its ring and border in and out with the motion tokens', (_, ui, target) => {
    render(ui())
    const classes = target().className.split(/\s+/)
    const transition = classes.find((name) => name.startsWith('transition-['))

    expect(transition?.slice('transition-['.length, -1).split(',')).toEqual(
      expect.arrayContaining(['border-color', 'box-shadow']),
    )
    expect(classes).toEqual(expect.arrayContaining(['duration-200', 'ease-(--gentleduck-motion-ease)']))
  })
})
