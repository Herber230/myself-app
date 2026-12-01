/** What the search trigger and dialog say, in the page's language. */
export interface SiteSearchCopy {
  readonly label: string;
  readonly shortcut: string;
  readonly placeholder: string;
  readonly close: string;
  readonly loading: string;
  readonly failed: string;
  readonly prompt: string;
  /** With `{{query}}`. */
  readonly empty: string;
  /** With `{{n}}`, for one result and for any other number. */
  readonly countOne: string;
  readonly countOther: string;
}
