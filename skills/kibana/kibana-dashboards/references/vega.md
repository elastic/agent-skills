# Vega Panels

A `vega` panel renders a [Vega-Lite](https://vega.github.io/vega-lite/) spec fed by an ES|QL query. Use it only when the
user asks for Vega; charts Lens cannot express otherwise go to [Custom Content Panels](custom-content.md). Requires
Kibana 9.7+ (9.6 accepts it only with the `vega.standaloneEmbeddable` feature flag); on older clusters see
[Version-gated settings](version-gated-settings.md).

[Custom visualizations with Vega](https://www.elastic.co/docs/explore-analyze/visualize/custom-visualizations-with-vega)
and the [Dashboards API](https://www.elastic.co/docs/api/doc/kibana/group/endpoint-dashboards) (`vega` panels from 9.7)
are the source of truth for Vega in Kibana and the panel schema. This file adds the rules for panels an agent writes.

## Design

- **Vega-Lite v6 only**, never raw Vega. For a diagram Vega-Lite cannot draw (Sankey, network, chord), use a custom
  content panel instead and tell the user.
- **No `arc` marks.** A pie or donut becomes a horizontal bar chart, sorted in ES|QL (`SORT … DESC`).
- **Title on the panel, not in the spec.** Set `config.title`; never set a `title` in the spec. Set `"title": null` on
  an axis the panel title already explains.
- **Axes:** `"axis": { "labelLimit": 150 }` on long category labels; `"axis": { "labelAngle": 0, "tickCount": 8 }` on
  temporal axes, with no date format. Bars on a temporal axis also need a `timeUnit` matching the bucket
  (`utcyearmonthdate` for days, `utcyearmonthdatehours` for hours) and `"width": { "band": 0.7 }`, or they render as
  thin lines. Use the `utc` time units: ES|QL buckets in UTC, while the local ones (`yearmonthdate`) use the browser
  timezone and shift each bucket to the previous day for users west of UTC.
- **Color:** Kibana applies a theme palette that follows light and dark mode. No hex values, no `config` block, no
  `"mark": { "color": … }`. Use the `color` encoding only for a meaningful category, with no `scheme`, `range`, or
  `domain`. Only a quantitative color may set a sequential `scheme` (`"blues"`, `"viridis"`). A single series needs no
  color. A color the user names overrides these rules.
- **Layers:** when layers share a categorical axis, sort the rows in ES|QL and set `"sort": null` on that encoding. Set
  a shared legend, axis, or scale on one layer only. Put big-number text marks in separate vertical bands, never
  centered on the same point.
- **Facets:** a top-level `facet` plus `spec`, with `columns` as a sibling of `facet` (inside `facet` it is ignored and
  every cell lands in one row). Set `width` and `height` per cell on the inner `spec`. Facet only on a field with few
  values; otherwise limit it in ES|QL.
- **Keep it minimal:** `"tooltip": true` or a tooltip list is fine. Add no selections, signals, or text layers with a
  constant value unless the user asks.

## Config

The panel shape is in the [Dashboard API Reference](dashboard-api-reference.md#vega-vega); the Dashboards API lists
every field. Write new panels by value, with `"format": "json"`. An existing panel may link a library item through
`config.ref_id`; keep the link when editing it.

**Spec.** Every spec needs:

- `"$schema": "https://vega.github.io/schema/vega-lite/v6.json"`.
- `"data": { "url": { "%type%": "esql", "%context%": true, "query": "…" } }` at the top level only. Layer, facet, and
  concat children inherit it and carry no `data`.
- Single and layered views: `"autosize": { "type": "fit", "contains": "padding" }` and no top-level `width` or `height`,
  so the chart fills the panel. Faceted, repeated, and concatenated views: no `autosize`; size the inner `spec`.

**Query.** Write and run it with the `elasticsearch-esql` skill before saving, and copy column names from the result:

- Kibana
  [applies the dashboard time range](https://www.elastic.co/docs/explore-analyze/visualize/custom-visualizations-with-vega#vega-esql-time-range)
  to the query's time field, and `%context%: true` applies the dashboard query and filters. Add no `WHERE` on
  `@timestamp`. `?_tstart` and `?_tend` are bound for `BUCKET(@timestamp, 50, ?_tstart, ?_tend)`.
- Never filter or bucket on a time field produced by `RENAME` or `EVAL`; Kibana then cannot find the time field.
- Give dotted columns dotless aliases (`BY host = host.name`, or `RENAME host.name AS host` for a non-time column). Vega
  reads `host.name` as a nested path.
- Sort in ES|QL, and end with `LIMIT` when rows are categories.

**Size.** A single chart is `w` 24 with the `h` of the Lens charts in its row (10 by default). Small multiples take `w`
48 and about `h` 6 per row of cells plus 2. Cells keep their pixel size, so keep `columns × (width + 40)` at 900 or
less, or the panel scrolls sideways.

## Examples

Bars and a line on two axes. The `datum` color gives each series its own theme color and a legend:

```json
{
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "autosize": { "type": "fit", "contains": "padding" },
  "data": {
    "url": {
      "%type%": "esql",
      "%context%": true,
      "query": "FROM logs-* | STATS requests = COUNT(*), avg_latency = AVG(latency_ms) BY day = BUCKET(@timestamp, 1 day) | SORT day"
    }
  },
  "encoding": {
    "x": {
      "field": "day",
      "type": "temporal",
      "timeUnit": "utcyearmonthdate",
      "title": null,
      "axis": { "labelAngle": 0, "tickCount": 8 }
    }
  },
  "layer": [
    {
      "mark": { "type": "bar", "opacity": 0.5, "width": { "band": 0.7 } },
      "encoding": {
        "y": { "field": "requests", "type": "quantitative", "title": "Requests" },
        "color": { "datum": "Requests", "legend": { "orient": "bottom", "title": null } }
      }
    },
    {
      "mark": { "type": "line", "strokeWidth": 2, "point": true },
      "encoding": {
        "y": { "field": "avg_latency", "type": "quantitative", "title": "Avg latency (ms)" },
        "color": { "datum": "Avg latency" }
      }
    }
  ],
  "resolve": { "scale": { "y": "independent" } }
}
```

Small multiples, one line chart per service:

```json
{
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "data": {
    "url": {
      "%type%": "esql",
      "%context%": true,
      "query": "FROM traces-* | STATS p95 = PERCENTILE(latency_ms, 95) BY service = service.name, hour = BUCKET(@timestamp, 1 hour) | SORT hour"
    }
  },
  "facet": { "field": "service", "type": "nominal", "header": { "title": null } },
  "columns": 3,
  "spec": {
    "width": 140,
    "height": 120,
    "mark": "line",
    "encoding": {
      "x": { "field": "hour", "type": "temporal", "title": null, "axis": { "labelAngle": 0 } },
      "y": { "field": "p95", "type": "quantitative", "title": "p95 (ms)" }
    }
  }
}
```

Other charts, as single views with `autosize`:

- **Scatter or bubble:** `"mark": { "type": "point", "filled": true }`, quantitative `x` and `y` with
  `"scale": { "zero": false }`, and `size` on a third measure.
- **Heatmap:** `"mark": "rect"`, ordinal `x` and `y` (`DATE_EXTRACT("HOUR_OF_DAY", @timestamp)`,
  `DATE_FORMAT("EEE", @timestamp)`), quantitative `color` with a sequential `scheme`.
- **Gantt:** `"mark": "bar"`, `y` on the task with `"sort": null`, `x` and `x2` on `MIN(@timestamp)` and
  `MAX(@timestamp)` per task.
- **Calendar heatmap:** a heatmap of `DATE_FORMAT("YYYY-ww", …)` by `DATE_FORMAT("EEE", …)`, with
  `"sort": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]` on the weekday axis.

## Edge cases

| Case                           | Rule                                                                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| 400 "Invalid discriminator"    | The cluster does not accept `vega` panels; use the fallback in Version-gated settings                                                 |
| Values render as "undefined"   | A dotted column read as a nested path; alias it without dots                                                                          |
| A column is missing            | Columns with only nulls are dropped; wrap the value in `COALESCE`                                                                     |
| Dates plotted as categories    | ES\|QL returns dates as strings; set `"type": "temporal"`                                                                             |
| Cells in one endless row       | `columns` is inside `facet`; move it to the top level                                                                                 |
| Chart does not fill the panel  | Top-level `width`/`height` on a single view; remove them and use `autosize`                                                           |
| Wrong colors in dark mode      | Hex values, a `config` color, or `mark.color`; remove them and let the theme color the marks                                          |
| Yellow warning above the chart | Vega-Lite dropped part of the spec, such as a `sort` by `median` on a box plot; remove the property the warning names                 |
| Saving through the API         | Only the `spec` shape is validated; run the query and check the JSON before saving                                                    |
| Editing an existing panel      | Keep it a `vega` panel, never convert it to Lens; keep its `format` (hjson may hold comments) and change only what the user asked for |
