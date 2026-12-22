# Version-gated settings

Everything else in this skill works on Kibana 9.4. These need a newer Kibana; below that version use the fallback
instead of the setting.

| Setting                                                   | Needs | Fallback on older clusters                                                   |
| --------------------------------------------------------- | ----- | ---------------------------------------------------------------------------- |
| `options_list_control` with `values_source: "esql"`       | 9.5   | `data_view_id` and `field_name`; create a data view if none covers the index |
| `background_chart: { type: "trend" }` on an ES\|QL metric | 9.5   | Omit `background_chart`; the metric shows the value only                     |
| `styling: { areas: { fill: "gradient" } }`                | 9.6   | Omit `styling.areas`; areas render with a solid fill                         |
| `custom_content` panel                                    | 9.6   | Markdown for notes, Lens for data                                            |
| Several queries in a `custom_content` `esql_query`        | 9.7   | One query per panel                                                          |
| `vega` panel                                              | 9.7   | A custom content panel on 9.6, else the closest Lens chart; tell the user    |
