import type { Translator } from "@querymodule/client";
import { createContext, useContext } from "react";

/**
 * What the builder tree selected (A-D1 A2): a JSON pointer into the draft ("/queryTypes/0/fields/2",
 * "/commands"), or LABELS_ITEM for the label overlay. `seq` changes on every selection, so choosing
 * the same item again still opens and scrolls to it.
 */
export const LABELS_ITEM = "#labels";

export interface Selection {
  pointer: string | null;
  seq: number;
  /** An issue's pointer: after opening, focus the control that shows it (the issue button). */
  focus?: string;
  /** Opened from the Changes view: after opening, focus the item's first control. */
  focusNode?: boolean;
  /** Selects another item (an editor that adds or removes a query type moves the selection). */
  select?(pointer: string): void;
}

/**
 * A query type's row in the Result cards group (Task 10, #603): the builder's own item, not a
 * pointer into the draft, so it starts with "#" like LABELS_ITEM. It belongs to responseMappings.
 */
export const CARDS_TYPE_PREFIX = "#cards/";
export const cardsTypePointer = (code: string): string =>
  `${CARDS_TYPE_PREFIX}${encodeURIComponent(code)}`;
/** The query type code of a Result cards type row, else null. */
export const cardsTypeOf = (pointer: string): string | null =>
  pointer.startsWith(CARDS_TYPE_PREFIX)
    ? decodeURIComponent(pointer.slice(CARDS_TYPE_PREFIX.length))
    : null;

/**
 * The "+ Add <Type> card" row under a type in the Result cards tree. It is never a selection: the
 * tree's select on it adds a card and selects that one (#698).
 */
export const CARDS_ADD_PREFIX = "#cards-add/";
export const cardsAddPointer = (code: string): string =>
  `${CARDS_ADD_PREFIX}${encodeURIComponent(code)}`;
/** The query type code of a type's Add card row, else null. */
export const cardsAddOf = (pointer: string): string | null =>
  pointer.startsWith(CARDS_ADD_PREFIX)
    ? decodeURIComponent(pointer.slice(CARDS_ADD_PREFIX.length))
    : null;

/**
 * The item that edits a pointer. The keyword styles are edited with the keywords (Task 11, #604),
 * so a pointer into them selects the keywords item; the pointer itself still names the control
 * (an issue's pointer travels as the selection's focus).
 */
export const editorItem = (pointer: string): string =>
  pointer === "/keywordSeverityStyles" || pointer.startsWith("/keywordSeverityStyles/")
    ? "/keywords"
    : pointer;

export const objectsOf = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v)
    ? v.filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null)
    : [];

/**
 * The cards row a card that is gone belongs on (Task 10 round 1, C2): the type of the card now at
 * its index (the last card when the index is past the end), else the first query type's row. The
 * bare `/responseMappings` list is not an item the editor can show.
 */
export function cardsFallback(
  doc: Readonly<Record<string, unknown>>,
  index: number | null,
): string | null {
  const cards = objectsOf(doc.responseMappings);
  const near = cards[Math.min(index ?? 0, cards.length - 1)];
  const code =
    typeof near?.queryType === "string" ? near.queryType : objectsOf(doc.queryTypes)[0]?.code;
  return typeof code === "string" ? cardsTypePointer(code) : null;
}

/**
 * The query type whose card the preview shows while the keywords are edited: the type of the first
 * card, else the first query type. Null when the draft has neither.
 */
export function keywordsPreviewPointer(doc: Readonly<Record<string, unknown>>): string | null {
  const code = objectsOf(doc.responseMappings)[0]?.queryType ?? objectsOf(doc.queryTypes)[0]?.code;
  return typeof code === "string" ? cardsTypePointer(code) : null;
}

/** Top-level keys that are not settings a user edits: kept out of the tree and the form. */
export const HIDDEN_KEYS: ReadonlySet<string> = new Set(["schemaVersion"]);

/** The top-level item a pointer belongs to: a config key, or LABELS_ITEM. */
export function topItem(pointer: string): string {
  if (pointer === LABELS_ITEM) return LABELS_ITEM;
  if (pointer.startsWith(CARDS_TYPE_PREFIX)) return "responseMappings";
  const first = pointer.split("/")[1] ?? "";
  return first.replaceAll("~1", "/").replaceAll("~0", "~");
}

/**
 * An issue with no item of its own in the tree or the editor: the whole config (""), a missing
 * top-level key, or a hidden key (schemaVersion). It is listed with the whole-config messages.
 */
export function isRootIssue(doc: Readonly<Record<string, unknown>>, pointer: string): boolean {
  if (pointer === "") return true;
  // The mock responses (CFG-2) are items of their own in the tree, not part of the site config.
  if (pointer === "/mock" || pointer.startsWith("/mock/")) return false;
  const top = topItem(pointer);
  return HIDDEN_KEYS.has(top) || !(top in doc);
}

/** What the editor shows before any selection: the first query type, else the first setting. */
export function defaultPointer(doc: Readonly<Record<string, unknown>>): string {
  const types = doc.queryTypes;
  if (Array.isArray(types) && types.length > 0) return "/queryTypes/0";
  const first = Object.keys(doc).find((k) => !HIDDEN_KEYS.has(k) && k !== "queryTypes");
  return first === undefined
    ? LABELS_ITEM
    : `/${first.replaceAll("~", "~0").replaceAll("/", "~1")}`;
}

export const SelectionContext = createContext<Selection>({ pointer: null, seq: 0 });

/** True when the selection is `pointer` or inside it. */
export function selects(selection: Selection, pointer: string): boolean {
  const p = selection.pointer;
  return p !== null && (p === pointer || p.startsWith(`${pointer}/`));
}

/** The list index a selection names under a top-level array key, as in /queryTypes/<i>/... */
export function useSelectedIndex(key: string): number | null {
  const { pointer } = useContext(SelectionContext);
  const m = pointer === null ? null : new RegExp(`^/${key}/([0-9]+)(/|$)`).exec(pointer);
  return m === null ? null : Number(m[1]);
}

/** "1 error, 2 warnings": the parts with a count, joined (no plural rules in the bundle). */
export function issueWords(t: Translator["t"], errors: number, warnings: number): string {
  const parts: string[] = [];
  if (errors > 0)
    parts.push(t(errors === 1 ? "admin.issues.error" : "admin.issues.errors", { count: errors }));
  if (warnings > 0)
    parts.push(
      t(warnings === 1 ? "admin.issues.warning" : "admin.issues.warnings", { count: warnings }),
    );
  return parts.join(", ");
}

/**
 * The words read for a badge that shows `errors + warnings`. With both, they lead with that total
 * ("3 issues: 1 error, 2 warnings") so the shown number is in the name (WCAG 2.5.3).
 */
export function badgeWords(t: Translator["t"], errors: number, warnings: number): string {
  const words = issueWords(t, errors, warnings);
  return errors > 0 && warnings > 0
    ? t("admin.issues.total", { count: errors + warnings, parts: words })
    : words;
}
