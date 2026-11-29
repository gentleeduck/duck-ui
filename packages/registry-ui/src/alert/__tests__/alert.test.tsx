import { DirectionProvider } from '@gentleduck/primitives/direction'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'
import { Alert, AlertDescription, AlertTitle } from '../alert'
import { MotionAlert, MotionAlertDescription, MotionAlertTitle } from '../motion-alert'

afterEach(cleanup)

const ALERTS = [
  ['Alert', Alert, AlertTitle, AlertDescription],
  ['MotionAlert', MotionAlert, MotionAlertTitle, MotionAlertDescription],
] as const

describe('registry-ui Alert', () => {
  test.each(ALERTS)('%s announces its title and description as one alert', (_, Root, Title, Description) => {
    render(
      <Root>
        <Title>Pond drained</Title>
        <Description>The ducks moved to the lake.</Description>
      </Root>,
    )

    const alert = screen.getByRole('status')
    expect(alert.textContent).toBe('Pond drainedThe ducks moved to the lake.')
    expect(alert.getAttribute('data-slot')).toBe('alert')
    expect(screen.getByText('Pond drained').getAttribute('data-slot')).toBe('alert-title')
    expect(screen.getByText('The ducks moved to the lake.').getAttribute('data-slot')).toBe('alert-description')
  })

  test.each(ALERTS)('%s draws each variant in its own colour', (_, Root) => {
    render(
      <>
        <Root data-testid="default">Saved</Root>
        {(['success', 'warning', 'destructive'] as const).map((tone) => (
          <Root data-testid={tone} key={tone} variant={tone}>
            {tone}
          </Root>
        ))}
      </>,
    )

    expect(screen.getByTestId('default').className.split(' ')).toContain('text-card-foreground')
    for (const tone of ['success', 'warning', 'destructive']) {
      expect(screen.getByTestId(tone).className.split(' ')).toContain(`[--alert-tone:var(--${tone})]`)
    }
  })

  test.each(ALERTS)('%s interrupts a screen reader only when destructive, unless given a role', (_, Root) => {
    render(
      <>
        <Root data-testid="default">Saved</Root>
        <Root data-testid="destructive" variant="destructive">
          Failed
        </Root>
        <Root data-testid="given" role="note">
          Noted
        </Root>
      </>,
    )

    expect(screen.getByTestId('default').getAttribute('role')).toBe('status')
    expect(screen.getByTestId('destructive').getAttribute('role')).toBe('alert')
    expect(screen.getByTestId('given').getAttribute('role')).toBe('note')
  })

  test.each(ALERTS)('%s takes its direction from a provider, from its own dir before that', (_, Root) => {
    render(
      <DirectionProvider dir="rtl">
        <Root data-testid="inherited">One</Root>
        <Root data-testid="own" dir="ltr">
          Two
        </Root>
        <Root data-testid="unknown" dir="auto">
          Three
        </Root>
      </DirectionProvider>,
    )

    expect(screen.getByTestId('inherited').getAttribute('dir')).toBe('rtl')
    expect(screen.getByTestId('own').getAttribute('dir')).toBe('ltr')
    expect(screen.getByTestId('unknown').getAttribute('dir')).toBe('rtl')
  })

  test('MotionAlert scales its parts in, and they animate inside a plain Alert too', () => {
    render(
      <>
        <MotionAlert data-testid="motion">Moving</MotionAlert>
        <Alert>
          <MotionAlertTitle>Title</MotionAlertTitle>
          <MotionAlertDescription>Description</MotionAlertDescription>
        </Alert>
      </>,
    )

    expect(screen.getByTestId('motion').style.transform).toContain('scale(')
    expect(screen.getByText('Title').style.transform).toContain('scale(')
    expect(screen.getByText('Description').style.transform).toContain('scale(')
  })
})
