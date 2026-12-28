// Puts the cursor in the first field with an error, in the order the fields appear in the form.
export function focusFirstInvalid(form: HTMLFormElement | null, errors: Record<string, string | undefined>) {
  const field = Array.from(form?.elements ?? []).find(
    (element): element is HTMLInputElement => element instanceof HTMLInputElement && Boolean(errors[element.name]),
  )
  field?.focus()
}
