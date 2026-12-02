'use client'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@gentleduck/registry-ui/input-otp'
import React from 'react'

export default function InputOtp4() {
  const [value, setValue] = React.useState('')

  return (
    <div className="space-y-2">
      <InputOTP aria-label="One-time code" maxLength={6} onValueChange={setValue} value={value}>
        <InputOTPGroup>
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
        </InputOTPGroup>
      </InputOTP>
      <div className="text-center text-sm">
        {value === '' ? 'Enter your one-time password.' : <>You entered: {value}</>}
      </div>
    </div>
  )
}
