import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { YuanField } from './YuanField'

describe('YuanField [PO-01]', () => {
  it('按元输入、按整数分回调；清空时回调 undefined', () => {
    const onChange = vi.fn()
    render(<YuanField value={123456} onChange={onChange} />)

    const input = screen.getByRole('spinbutton')
    expect(input).toHaveValue('1234.56')

    fireEvent.change(input, { target: { value: '12.34' } })
    expect(onChange).toHaveBeenCalledWith(1234)

    fireEvent.change(input, { target: { value: '0.105' } })
    expect(onChange).toHaveBeenCalledWith(11)

    fireEvent.change(input, { target: { value: '' } })
    expect(onChange).toHaveBeenCalledWith(undefined)
  })
})
