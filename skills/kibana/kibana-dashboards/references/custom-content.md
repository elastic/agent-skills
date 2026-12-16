# Custom Content Panels

A `custom_content` panel renders an HTML template, optionally filled with the rows of one ES|QL query through
[Liquid](https://liquidjs.com/). Use it for content Lens and Markdown cannot render: status boards, KPI cards that mix
values and text, lists whose rows mix text, badges, and values, and charts Lens cannot express. Requires Kibana 9.6+; on
older clusters see [Version-gated settings](version-gated-settings.md). Kibana labels the panel type technical preview.

## Design

- **Lens first.** Never build a line, bar, area, pie, or metric chart as a custom content panel when Lens can draw it,
  unless the user asks for custom content for those panels. Charts Lens cannot express, such as small multiples, scatter
  or bubble plots, and gantt timelines, belong here. Draw a chart with CSS or inline SVG at a fixed pixel height,
  positioning marks with `pct`. Prefer tables, lists, KPI cards, and status boards over hand-drawn charts.
- **No title inside the content.** The panel has its own `title`; a heading in the template repeats it. Set
  `hide_title: true` only when the content labels itself, as KPI cards or a gauge ring do.
- **Fill the width, size to the content.** Use flexible layouts (`display: grid` or `flex`, percentage widths), never a
  fixed pixel width. Set the grid `h` to fit the content (see [Height](#height)).
- **Fill the frame.** The dashboard layout can make the panel taller or shorter than `h`. Wrap the template in one root
  container with `min-height: 100%`, `display: flex`, and `flex-direction: column`, and let the main surface (the card
  or group of cards) grow with `flex: 1`, so its background reaches the bottom. Never give the root or the main surface
  a fixed height. Size headline numbers, headings, and section gaps with `clamp()` and `vh`
  (`font-size: clamp(1.125rem, 6vh, 2.25rem)`) so they shrink with the frame; keep body text and table rows fixed.
- **Theme tokens only.** Kibana injects CSS variables that follow the light and dark theme. Use them for every color,
  space, radius, and font:

  | Purpose               | Tokens                                                                                 |
  | --------------------- | -------------------------------------------------------------------------------------- |
  | Text, card surface    | `--cc-color-text`, `--cc-color-surface`                                                |
  | UI emphasis           | `--cc-color-primary`, `--cc-color-accent`, `--cc-color-accent-2`, `--cc-color-warning` |
  | Error, borders        | `--cc-color-danger`, `--cc-color-border`                                               |
  | Data marks (in order) | `--cc-vis-0` … `--cc-vis-9`                                                            |
  | Spacing               | `--cc-space-xs` < `--cc-space-s` < `--cc-space-m` < `--cc-space-l` < `--cc-space-xl`   |
  | Radius, font          | `--cc-radius` (cards), `--cc-radius-s` (badges, pills), `--cc-font-family`             |
  | Motion                | `--cc-motion-fast`, `--cc-motion-normal`, `--cc-motion-slow`, `--cc-ease`              |

  Bars, dots, and per-category swatches use `--cc-vis-N`, never the accent colors. Only `--cc-vis-0` to `--cc-vis-9`
  exist, so `--cc-vis-{{ forloop.index0 }}` works only up to `LIMIT 10`. Inline SVG follows the same rule
  (`fill="var(--cc-vis-0)"`). The one exception is an illustration of a real thing (an animal, a vehicle), which may use
  literal colors plausible for the subject.

- **Never style `body`.** Kibana already sets its margin, padding (`--cc-space-l`), font, text color, and background
  (`--cc-color-background`). Re-declaring `color` or `background` adds nothing and risks a literal color.
- **Type scale:** `0.75rem` for labels, `0.875rem` for body text, `1.5rem` or more for a headline number. Emphasize with
  `font-weight: 600`, not a bigger size.
- **Borders and shadows:** every border is `var(--cc-color-border)`, never tinted to color-code a card; color the value,
  a dot, or a swatch instead. No border around the whole panel. A soft shadow between cards is fine.
- **Motion:** none by default. Animate only to communicate a state change, only `opacity` and `transform`, never
  looping.
- **Status:** badges or pills tinted from the tokens (`--cc-color-danger` for errors, `--cc-color-warning` for
  warnings), with the text in `--cc-color-text`:
  `background: color-mix(in srgb, var(--cc-color-warning) 30%, transparent); color: var(--cc-color-text)`. No token
  stays readable on a solid warning fill in both themes, so never put text on a solid status color. There is no success
  token: leave healthy states neutral, and never invent a `--cc-*` name, since an unknown variable silently drops the
  color.

## Config

```json
{
  "type": "custom_content",
  "id": "error-board",
  "grid": { "x": 0, "y": 0, "w": 24, "h": 12 },
  "config": {
    "title": "Errors by service",
    "esql_query": [
      "FROM logs-* | WHERE log.level == \"error\" | STATS errors = COUNT(*) BY service.name | SORT errors DESC | LIMIT 8"
    ],
    "template": "<style>…</style><ul>{% for row in rows %}…{% endfor %}</ul>"
  }
}
```

| Field                                               | Notes                                                                        |
| --------------------------------------------------- | ---------------------------------------------------------------------------- |
| `template`                                          | HTML with inline `<style>`; Liquid tags when a query is set. At most 500 KB. |
| `esql_query`                                        | Array with **one** query (up to 10 on 9.7+). Omit it for static content.     |
| `title`, `description`, `hide_title`, `hide_border` | Standard panel title fields.                                                 |
| `time_range`                                        | Per-panel time range override; omit to follow the dashboard.                 |

**Data model.** With a query, the template sees:

- `rows` — one object per result row. Read a column by its exact name with bracket notation:
  `{{ row["service.name"].value }}`.
- `row["col"].pct` — the value as 0–100 of that column's maximum across all rows, for numeric columns only. Use it for
  inline bar widths: `style="width: {{ row["errors"].pct }}%"`. It is not a share of the total: for legend percentages
  or a 100% stacked bar, compute the share in ES|QL
  (`| INLINE STATS total = SUM(c) | EVAL share = ROUND(100.0 * c / total, 1)`).
- `max["col"]` — the column maximum.

For a heatmap, place each cell with `grid-row` and `grid-column` from the row's values, since empty buckets have no row
and would shift the cells after them.

On Kibana 9.7+, `esql_query` takes up to 10 queries (1,000,000 characters together). `rows` and `max` still read the
first query; read the n-th as `queries[n].rows` and `queries[n].max` (`queries[0]` is the first). Use more than one
query only after checking the cluster version, since 9.6 rejects the panel.

Liquid escapes every output value, so data containing HTML renders as text.

**Sandbox.** The template renders in a sandboxed iframe with scripting disabled:

- No JavaScript: `<script>` and `on*` handlers are removed, so content built by script never appears. Use CSS `:hover`
  for tooltips (a nested element at `opacity: 0`, revealed on hover).
- No resources of any kind: `<img>`, web fonts, CDNs, and every `url()`, `data:` included, are blocked. Draw icons with
  inline SVG, CSS, or emoji.
- Links survive only as relative paths to Dashboards and Discover (`<a href="/app/dashboards#/view/<id>">`,
  `<a href="/app/discover">`), with no host, protocol, or base path. Every other `href` is removed.

**Query.** Write and run the query with the `elasticsearch-esql` skill before saving, and copy column names from the
result exactly:

- Aggregate, sort, round, and format in ES|QL (`STATS … BY`, `SORT`, `ROUND`, `DATE_FORMAT`), not in the template.
  Neither has a thousands separator: show large counts and bytes scaled, as a separate string column
  (`EVAL label = CONCAT(TO_STRING(ROUND(bytes / 1048576.0, 1)), " MB")`), and keep the numeric column for `pct`.
- Always end with `LIMIT`: 5–20 rows for a list or board. Rendering stops after one second, and without a `LIMIT` the
  ES|QL default of 1,000 rows applies.
- Kibana applies the dashboard query and filters automatically, and the time range on `@timestamp`. For another time
  field, filter it yourself: `WHERE <field> >= ?_tstart AND <field> <= ?_tend`.

### Height

The grid `h` alone sets the panel height through the API. Estimate the content height in pixels, then
`h = ceil((content + 32 when the title shows + 8) / 28)`. Rough content heights: 32 for body padding, 130 per row of
cards, 30 per list or table row plus 30 for a header row, 24 per line of text, 32 for a card wrapping other content, and
the fixed pixel height you gave a drawn chart (an SVG or CSS box). Bars drawn one per row are a list: count them per
row. Size for the query's `LIMIT`, not for rows that might exist later. Leave no slack: a gap under the content looks as
broken as a scrollbar.

| Content                             | `w`   | `h`   |
| ----------------------------------- | ----- | ----- |
| KPI or status cards                 | 24–48 | 6–8   |
| List, table, or status board        | 24–48 | 8–16  |
| Multi-section layout or drawn chart | 24–48 | 16–20 |

## Example

Ranked list with inline bars and an empty state, for the query in [Config](#config):

```html
<style>
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--cc-space-s); }
  li { display: grid; grid-template-columns: 30% 1fr auto; gap: var(--cc-space-m); align-items: center; font-size: 0.875rem; }
  .bar { height: var(--cc-space-s); border-radius: var(--cc-radius-s); background: var(--cc-vis-0); }
  .muted { opacity: 0.7; }
</style>
{% if rows.size == 0 %}
<p class="muted">No errors in this time range.</p>
{% else %}
<ul>
  {% for row in rows %}
  <li>
    <span>{{ row["service.name"].value | default: "—" }}</span>
    <div class="bar" style="width: {{ row["errors"].pct }}%"></div>
    <strong>{{ row["errors"].value }}</strong>
  </li>
  {% endfor %}
</ul>
{% endif %}
```

## Edge cases

| Case                          | Rule                                                                                                    |
| ----------------------------- | ------------------------------------------------------------------------------------------------------- |
| "Failed to render panel"      | Liquid syntax error, or rendering took over one second; close every `{% %}` tag and lower the `LIMIT`   |
| Liquid tags shown as text     | Static templates (no `esql_query`) skip Liquid; write the text directly, or add the query               |
| Parts of the content missing  | Kibana removes `<script>` and `on*` handlers; write the markup directly                                 |
| Link missing                  | Kibana is embedded in another page, or the panel is a preview; links work only on the dashboard itself  |
| Wrong colors in dark mode     | Literal colors, or text on a solid status color; use the `--cc-*` tokens and tinted pills               |
| Null cell                     | Renders empty; add `\| default: "—"`                                                                    |
| No rows                       | Wrap the content in `{% if rows.size == 0 %}` with a muted one-line empty state                         |
| Non-numeric column with `pct` | `pct` is undefined; only numeric columns have it                                                        |
| Column name mismatch          | Renders empty values silently; copy names from the query result, including dots and casing              |
| Saving through the API        | Only lengths are validated, not Liquid syntax or HTML; a successful read-back does not prove it renders |
| Editing an existing panel     | Keep its template and query; change only what the user asked for                                        |
