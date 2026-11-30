import { useEffect, useRef, type FormEvent } from 'react';
import type { CreciendoDatePickerModalProps } from './date-time-picker-modal';
import { useCreciendoTheme } from './semantic-theme';

function formatValue(date: Date, mode: 'date' | 'time') {
  const twoDigits = (number: number) => String(number).padStart(2, '0');
  return mode === 'time'
    ? `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`
    : `${String(date.getFullYear()).padStart(4, '0')}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
}

function BrowserDatePicker({
  value,
  mode = 'date',
  title = 'Seleccionar fecha',
  maximumDate,
  minimumDate,
  onConfirm,
  onCancel,
  testID = 'creciendo-date-picker-modal',
}: CreciendoDatePickerModalProps) {
  const theme = useCreciendoTheme();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const inputMode = mode === 'time' ? 'time' : 'date';

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    return () => element.close();
  }, []);

  const confirm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const field = input.current;
    if (!field?.validity.valid) return;
    const selected = field.valueAsDate;
    if (!selected) return;

    // Browser date/time inputs expose UTC components. Apply them to a local Date.
    const date = new Date(value);
    if (inputMode === 'time') {
      date.setHours(selected.getUTCHours(), selected.getUTCMinutes(), 0, 0);
    } else {
      date.setFullYear(selected.getUTCFullYear(), selected.getUTCMonth(), selected.getUTCDate());
    }
    onConfirm(date);
  };

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      data-testid={testID}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      style={{
        boxSizing: 'border-box',
        width: 'min(24rem, calc(100vw - 2rem))',
        padding: 24,
        border: `1px solid ${theme.cardBorder}`,
        borderRadius: 20,
        background: theme.surface,
        color: theme.textPrimary,
        font: 'inherit',
      }}
    >
      <form onSubmit={confirm} style={{ display: 'grid', gap: 16 }}>
        <label htmlFor={`${testID}-input`} style={{ fontSize: 18, fontWeight: 700 }}>{title}</label>
        <input
          ref={input}
          id={`${testID}-input`}
          type={inputMode}
          defaultValue={formatValue(value, inputMode)}
          min={minimumDate ? formatValue(minimumDate, inputMode) : undefined}
          max={maximumDate ? formatValue(maximumDate, inputMode) : undefined}
          required
          style={{
            boxSizing: 'border-box', minWidth: 0, minHeight: 44, padding: '8px 12px',
            border: `1px solid ${theme.border}`, borderRadius: 10,
            background: theme.surface, color: theme.textPrimary, font: 'inherit',
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" onClick={onCancel} style={{
            minHeight: 44, padding: '8px 14px', border: `1px solid ${theme.border}`, borderRadius: 10,
            background: theme.surface, color: theme.textPrimary, font: 'inherit', cursor: 'pointer',
          }}>Cancelar</button>
          <button type="submit" data-testid={`${testID}-confirm`} style={{
            minHeight: 44, padding: '8px 14px', border: 0, borderRadius: 10,
            background: theme.actionPrimary, color: theme.actionPrimaryText, font: 'inherit', cursor: 'pointer',
          }}>Confirmar</button>
        </div>
      </form>
    </dialog>
  );
}

export function CreciendoDatePickerModal(props: CreciendoDatePickerModalProps) {
  return props.visible ? <BrowserDatePicker {...props} /> : null;
}
