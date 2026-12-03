export interface Event {
  name:
    | 'copy_npm_command'
    | 'copy_usage_import_code'
    | 'copy_usage_code'
    | 'copy_primitive_code'
    | 'copy_theme_code'
    | 'copy_block_code'
    | 'copy_chunk_code'
    | 'enable_lift_mode'
    | 'copy_chart_code'
    | 'copy_chart_data'
    | 'copy_chart_theme'
    | 'copy_color'
  properties?: Record<string, string | number | boolean | null>
}

/** No analytics sink is wired up; every copy reports here so one can be added in one place. */
export function trackEvent(_event: Event): void {}
