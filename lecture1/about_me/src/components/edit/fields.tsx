import TextField, { type TextFieldProps } from '@mui/material/TextField'

/** string[] 를 "한 줄에 하나" 텍스트로 편집 */
export function LinesField({
  value,
  onChange,
  ...rest
}: Omit<TextFieldProps, 'value' | 'onChange'> & { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <TextField
      {...rest}
      multiline
      minRows={2}
      fullWidth
      value={value.join('\n')}
      onChange={(e) => onChange(e.target.value.split('\n'))}
      helperText={rest.helperText ?? '한 줄에 하나씩 입력'}
    />
  )
}

/** 저장 전에 빈 줄을 걷어 낸다 */
export const cleanLines = (lines: string[]) => lines.map((l) => l.trim()).filter(Boolean)

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}
