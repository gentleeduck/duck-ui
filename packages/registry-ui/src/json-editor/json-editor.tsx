'use client'

import { cn } from '@gentleduck/libs/cn'
import { useDirection } from '@gentleduck/primitives/direction'
import { Portal } from '@gentleduck/primitives/portal'
import { Braces, Check, Lock, Maximize, X } from 'lucide-react'
import * as React from 'react'
import type { FieldValues } from 'react-hook-form'
import { useController } from 'react-hook-form'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../alert-dialog'
import { Button } from '../button'
import { toDirection } from '../direction/direction.libs'
import { Field, FieldDescription, FieldError, FieldLabel } from '../field'
import { Popover, PopoverContent, PopoverTrigger } from '../popover'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../sheet'
import { useJsonEditorHotkeys } from './json-editor.hooks'
import { formatValue, isObjectLike, safeStringify, tryParseJson } from './json-editor.libs'
import type { IJsonEditorText, IJsonTextareaFieldProps } from './json-editor.types'
import { JsonEditorView } from './json-editor.view'

interface IComponentOverrides {
  Button: typeof Button
  Popover: typeof Popover
  PopoverContent: typeof PopoverContent
  Sheet: typeof Sheet
  SheetContent: typeof SheetContent
}

const defaultComponents: IComponentOverrides = { Button, Popover, PopoverContent, Sheet, SheetContent }

export function JsonTextareaField<TFieldValues extends FieldValues>(
  props: IJsonTextareaFieldProps<TFieldValues> & { components?: IComponentOverrides },
): React.JSX.Element {
  const {
    control,
    name,
    label,
    description,
    className,
    actionsClassName,
    isEditable = true,
    allowArray = true,
    mode = 'inline',
    rows = 12,
    placeholder = '{\n  "theme": "dark"\n}',
    lineNumbers = true,
    lineHeightPx = 20,
    dir,
    lang,
    expandMode = 'sheet',
    sheetSide,
    sheetTitle = isEditable ? 'Edit JSON' : 'View JSON',
    text: textProp,
    onExpandEditor,
    components: componentOverrides,
  } = props

  const C = componentOverrides ?? defaultComponents
  // Resolved here because the sheet, popover, and dialog portal out of the DOM subtree that carries `dir`.
  const direction = useDirection(toDirection(dir))

  const t: Required<IJsonEditorText> = {
    format: textProp?.format ?? 'Format',
    cancel: textProp?.cancel ?? 'Cancel',
    save: textProp?.save ?? 'Save',
    full: textProp?.full ?? 'Full',
    close: textProp?.close ?? 'Close',
    keepEditing: textProp?.keepEditing ?? 'Keep editing',
    discard: textProp?.discard ?? 'Discard',
    discardTitle: textProp?.discardTitle ?? 'Discard changes?',
    discardDescription:
      textProp?.discardDescription ?? 'You have unsaved changes in the editor. If you close now, they will be lost.',
    statusHint: textProp?.statusHint ?? 'Ctrl/Cmd + Enter: Save, Esc: Cancel',
    sheetStatusHint: textProp?.sheetStatusHint ?? 'Ctrl/Cmd + Enter: Save, Esc: Close',
    unsavedChanges: textProp?.unsavedChanges ?? 'Unsaved changes',
    saved: textProp?.saved ?? 'Saved',
    nullPreview: textProp?.nullPreview ?? 'NULL',
    invalidJson: textProp?.invalidJson ?? 'Enter valid JSON.',
    notAnObject: textProp?.notAnObject ?? 'Enter a JSON object.',
    readOnly: textProp?.readOnly ?? 'Read only',
  }

  const id = React.useId()
  const labelId = `${id}-label`
  const editorId = `${id}-editor`
  const previewId = `${id}-preview`
  const errorId = `${id}-error`
  const sheetErrorId = `${id}-sheet-error`
  const fieldErrorId = `${id}-field-error`
  const sheetFieldErrorId = `${id}-sheet-field-error`

  const { field, fieldState } = useController({ control, name })
  const committedText = React.useMemo(() => safeStringify(field.value), [field.value])

  const [draft, setDraft] = React.useState(committedText)
  const [dirty, setDirty] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [scrollTop, setScrollTop] = React.useState(0)

  React.useEffect(() => {
    if (dirty) return
    setDraft(committedText)
  }, [committedText, dirty])

  const [popoverOpen, setPopoverOpen] = React.useState(false)

  React.useEffect(() => {
    if (mode !== 'popover') {
      setPopoverOpen(false)
    }
  }, [mode])

  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [sheetDraft, setSheetDraft] = React.useState('')
  const [sheetDirty, setSheetDirty] = React.useState(false)
  const [sheetError, setSheetError] = React.useState<string | null>(null)
  const [sheetScrollTop, setSheetScrollTop] = React.useState(0)
  const [confirmDiscardOpen, setConfirmDiscardOpen] = React.useState(false)

  const draftParsed = tryParseJson(draft)
  const sheetParsed = tryParseJson(sheetDraft)
  // Format is offered only for a draft that reads as a value, so its handler exists only then.
  const draftFormatted = draftParsed.ok && draftParsed.value !== null ? formatValue(draftParsed.value) : undefined
  const sheetFormatted = sheetParsed.ok && sheetParsed.value !== null ? formatValue(sheetParsed.value) : undefined

  // Commits the text when the field takes its value, and answers why when it does not.
  const commit = (text: string): string | null => {
    const parsed = tryParseJson(text)
    if (!parsed.ok) return `${t.invalidJson} ${parsed.message}`
    if (!allowArray && parsed.value !== null && !isObjectLike(parsed.value)) return t.notAnObject
    field.onChange(parsed.value)
    return null
  }

  const cancelInline = () => {
    setDraft(committedText)
    setDirty(false)
    setError(null)
    setPopoverOpen(false)
  }

  const saveInline = () => {
    if (!isEditable) return
    const refusal = commit(draft)
    setError(refusal)
    if (refusal) return
    setDirty(false)
    setPopoverOpen(false)
  }

  const formatInline = (formatted: string) => {
    setDraft(formatted)
    setDirty(true)
  }

  const inlineHotkeys = useJsonEditorHotkeys({
    enabled: mode === 'inline' || popoverOpen,
    onEscape: cancelInline,
    onSave: saveInline,
  })

  const openSheet = () => {
    setSheetDraft(draft)
    setSheetDirty(false)
    setSheetError(null)
    setSheetScrollTop(0)
    setSheetOpen(true)
  }

  const requestCloseSheet = () => {
    if (sheetDirty) setConfirmDiscardOpen(true)
    else setSheetOpen(false)
  }

  const discardSheetChanges = () => {
    setConfirmDiscardOpen(false)
    setSheetDirty(false)
    setSheetOpen(false)
  }

  const saveSheet = () => {
    if (!isEditable) return
    const refusal = commit(sheetDraft)
    setSheetError(refusal)
    if (refusal) return
    setDirty(false)
    setError(null)
    setSheetDirty(false)
    setSheetOpen(false)
  }

  const formatSheet = (formatted: string) => {
    setSheetDraft(formatted)
    setSheetDirty(true)
  }

  const sheetHotkeys = useJsonEditorHotkeys({
    enabled: sheetOpen,
    onEscape: requestCloseSheet,
    onSave: saveSheet,
  })

  const handleExpand = () => {
    if (expandMode === 'sheet') {
      openSheet()
      return
    }
    onExpandEditor?.({ name, rawText: draft, value: draftParsed.ok ? draftParsed.value : field.value })
  }

  let preview = committedText.replace(/\s+/g, ' ').trim() || t.nullPreview
  if (preview.length > 120) preview = `${preview.slice(0, 119)}…`

  const fieldError = fieldState.error?.message
  const describedBy = (...ids: Array<string | false>) => ids.filter(Boolean).join(' ') || undefined

  // The buttons leave with the changes, so focus goes back to the text they were about.
  const backToEditor = (action: () => void) => () => {
    action()
    if (mode === 'inline') document.getElementById(editorId)?.focus()
  }

  // A narrow header keeps every button on the label's row by showing only the icons. The label still names each button.
  const actionLabel = (text: string) => <span className="@max-sm:sr-only">{text}</span>

  const readOnlyNote = (
    <span className="flex items-center gap-1.5" data-slot="json-editor-read-only">
      <Lock aria-hidden="true" className="size-3.5" />
      {t.readOnly}
    </span>
  )

  const inlineEditor = (
    <div className="space-y-2" data-slot="json-editor-inline">
      <JsonEditorView
        aria-describedby={describedBy(!!error && errorId, !!fieldError && fieldErrorId)}
        aria-invalid={!!(error || fieldState.error)}
        dir={direction}
        id={editorId}
        lang={lang}
        lineHeightPx={lineHeightPx}
        lineNumbers={lineNumbers}
        onChange={(value) => {
          setDraft(value)
          setDirty(true)
          setError(null)
        }}
        onKeyDown={inlineHotkeys}
        onScroll={setScrollTop}
        placeholder={placeholder}
        readOnly={!isEditable}
        rows={rows}
        scrollTop={scrollTop}
        value={draft}
      />

      <div
        className="flex items-center justify-between gap-2 text-muted-foreground text-xs"
        data-slot="json-editor-status">
        {isEditable ? (
          <>
            <span>{t.statusHint}</span>
            {dirty ? (
              <span className="shrink-0 text-foreground">{t.unsavedChanges}</span>
            ) : (
              <span className="shrink-0">{t.saved}</span>
            )}
          </>
        ) : (
          readOnlyNote
        )}
      </div>

      <FieldError data-slot="json-editor-error" id={errorId}>
        {error}
      </FieldError>
    </div>
  )

  return (
    <Field
      className={cn('space-y-3', className)}
      data-invalid={!!(error || fieldState.error) || undefined}
      data-slot="json-editor-field"
      dir={direction}>
      {/* The description sits under the row, so the buttons opening beside the label never reflow it. */}
      <div className="@container mb-1 space-y-1" data-slot="json-editor-header">
        <div className="flex items-center justify-between gap-4">
          <FieldLabel className="min-w-0 font-semibold text-base" htmlFor={editorId} id={labelId}>
            {label}
          </FieldLabel>

          <div className={cn('flex shrink-0 items-center gap-2', actionsClassName)} data-slot="json-editor-actions">
            {isEditable ? (
              <C.Button
                disabled={draftFormatted === undefined}
                icon={<Braces aria-hidden="true" />}
                onClick={draftFormatted === undefined ? undefined : () => formatInline(draftFormatted)}
                size="sm"
                type="button"
                variant="outline">
                {actionLabel(t.format)}
              </C.Button>
            ) : null}

            {expandMode !== 'none' ? (
              <C.Button
                icon={<Maximize aria-hidden="true" />}
                onClick={handleExpand}
                size="sm"
                type="button"
                variant="outline">
                {actionLabel(t.full)}
              </C.Button>
            ) : null}

            {isEditable ? (
              // Opens from no width, so the buttons beside it glide aside. The padding is the room a focus ring draws in.
              <div
                className="-ms-2 grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,margin-inline-start,opacity] duration-150 ease-out data-[state=open]:ms-0 data-[state=open]:grid-cols-[1fr] data-[state=open]:opacity-100 data-[state=open]:duration-200 motion-reduce:transition-none"
                data-slot="json-editor-pending"
                data-state={dirty ? 'open' : 'closed'}
                inert={!dirty}>
                <div className="-m-0.5 flex min-w-0 gap-2 overflow-hidden p-0.5">
                  <C.Button
                    icon={<X aria-hidden="true" />}
                    onClick={backToEditor(cancelInline)}
                    size="sm"
                    type="button"
                    variant="outline">
                    {actionLabel(t.cancel)}
                  </C.Button>
                  <C.Button
                    icon={<Check aria-hidden="true" />}
                    onClick={backToEditor(saveInline)}
                    size="sm"
                    type="button">
                    {actionLabel(t.save)}
                  </C.Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {description ? <FieldDescription>{description}</FieldDescription> : null}
      </div>

      <div>
        {mode === 'inline' ? (
          inlineEditor
        ) : (
          <div data-slot="json-editor-popover">
            <C.Popover dir={direction} onOpenChange={setPopoverOpen} open={popoverOpen}>
              <PopoverTrigger asChild>
                <C.Button
                  aria-labelledby={`${labelId} ${previewId}`}
                  className="w-full justify-start overflow-hidden text-start font-mono text-xs"
                  type="button"
                  variant="outline">
                  <span className="truncate" dir="ltr" id={previewId}>
                    {preview}
                  </span>
                </C.Button>
              </PopoverTrigger>
              <C.PopoverContent className="w-[min(96vw,720px)] p-2">{inlineEditor}</C.PopoverContent>
            </C.Popover>
          </div>
        )}
      </div>

      <FieldError errors={[fieldState.error]} id={fieldErrorId} />

      {expandMode === 'sheet' ? (
        <C.Sheet dir={direction} onOpenChange={requestCloseSheet} open={sheetOpen}>
          <C.SheetContent className="w-full sm:max-w-3xl" hideClose side={sheetSide ?? 'right'}>
            <SheetHeader>
              <SheetTitle>{sheetTitle}</SheetTitle>
            </SheetHeader>

            <div className="mt-4 space-y-3" data-slot="json-editor-sheet-content">
              <JsonEditorView
                aria-describedby={describedBy(!!sheetError && sheetErrorId, !!fieldError && sheetFieldErrorId)}
                aria-invalid={!!(sheetError || fieldState.error)}
                aria-labelledby={labelId}
                dir={direction}
                lang={lang}
                lineHeightPx={lineHeightPx}
                lineNumbers={lineNumbers}
                onChange={(value) => {
                  setSheetDraft(value)
                  setSheetDirty(true)
                  setSheetError(null)
                }}
                onKeyDown={sheetHotkeys}
                onScroll={setSheetScrollTop}
                placeholder={placeholder}
                readOnly={!isEditable}
                rows={24}
                scrollTop={sheetScrollTop}
                value={sheetDraft}
              />

              <FieldError data-slot="json-editor-sheet-error" id={sheetErrorId}>
                {sheetError}
              </FieldError>
              {/* The sheet hides the page behind it, the field's own error with it. */}
              <FieldError errors={[fieldState.error]} id={sheetFieldErrorId} />

              <div className="flex items-center justify-between gap-2" data-slot="json-editor-sheet-actions">
                <div className="text-muted-foreground text-xs">{isEditable ? t.sheetStatusHint : readOnlyNote}</div>

                <div className="flex items-center gap-2">
                  {isEditable ? (
                    <C.Button
                      disabled={sheetFormatted === undefined}
                      icon={<Braces aria-hidden="true" />}
                      onClick={sheetFormatted === undefined ? undefined : () => formatSheet(sheetFormatted)}
                      size="sm"
                      type="button"
                      variant="outline">
                      {t.format}
                    </C.Button>
                  ) : null}

                  <C.Button
                    icon={<X aria-hidden="true" />}
                    onClick={requestCloseSheet}
                    size="sm"
                    type="button"
                    variant="outline">
                    {t.close}
                  </C.Button>

                  {isEditable ? (
                    <C.Button icon={<Check aria-hidden="true" />} onClick={saveSheet} size="sm" type="button">
                      {t.save}
                    </C.Button>
                  ) : null}
                </div>
              </div>
            </div>
          </C.SheetContent>
        </C.Sheet>
      ) : null}

      <Portal>
        <AlertDialog dir={direction} onOpenChange={setConfirmDiscardOpen} open={confirmDiscardOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t.discardTitle}</AlertDialogTitle>
              <AlertDialogDescription>{t.discardDescription}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel asChild onClick={() => setConfirmDiscardOpen(false)}>
                <C.Button variant="outline" size="sm">
                  {t.keepEditing}
                </C.Button>
              </AlertDialogCancel>
              <AlertDialogAction asChild onClick={discardSheetChanges}>
                <C.Button variant="default" size="sm">
                  {t.discard}
                </C.Button>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Portal>
    </Field>
  )
}
JsonTextareaField.displayName = 'JsonTextareaField'
