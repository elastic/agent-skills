# CLI Operations

As of CLI v0.4.0 the Dashboards and Visualizations APIs have dedicated `elastic kb dashboards` and
`elastic kb visualizations` command groups. `elastic kb` is shorthand for `elastic stack kb`. Write commands take the
JSON body from `--input-file '<path.json>'` or `--body '<json>'`. `upsert-*` takes the id on `--id` and creates or
replaces the object. `delete-*` requires `--yes`. Every command accepts `--dry-run`, which validates flags and JSON
syntax only. It does not validate the panel schema. To author several objects at once, build a saved-object NDJSON file
and import it with `post-saved-objects-import`. Read it back with `post-saved-objects-export`. If the CLI rejects a
command name from this table, run `elastic stack kb <group> --help` and use the listed name.

| HTTP API (shorthand)                                                        | `elastic` CLI command                                                                                                               |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `DELETE kbn:/api/dashboards/{id}`                                           | `elastic kb dashboards delete-dashboard --id '<id>' --yes`                                                                          |
| `DELETE kbn:/api/visualizations/{id}`                                       | `elastic kb visualizations delete-visualization --id '<id>' --yes`                                                                  |
| `GET /{index}/_mapping`                                                     | `elastic es indices get-mapping --index '<index>'`                                                                                  |
| `GET kbn:/api/dashboards`                                                   | `elastic kb dashboards search-dashboards`                                                                                           |
| `GET kbn:/api/dashboards/my-dashboard`                                      | `elastic stack kb dashboards get-dashboard --id 'my-dashboard'`                                                                     |
| `GET kbn:/api/dashboards/{id}`                                              | `elastic kb dashboards get-dashboard --id '<id>'`                                                                                   |
| `GET kbn:/api/data_views`                                                   | `elastic kb data-views get-all-data-views-default` (to find a `data_view_id` for controls)                                          |
| `GET kbn:/api/status`                                                       | `elastic kb system get-status`                                                                                                      |
| `GET kbn:/api/visualizations`                                               | `elastic kb visualizations search-visualizations`                                                                                   |
| `GET kbn:/api/visualizations/{id}`                                          | `elastic kb visualizations get-visualization --id '<id>'`                                                                           |
| `GET kbn:/api/visualizations?query={query}&page={page}&per_page={per_page}` | `elastic stack kb visualizations search-visualizations --query '<query>' --page '<page>' --per-page '<per_page>'`                   |
| `POST /_query`                                                              | `elastic es esql query --format tsv --query '<esql>'`                                                                               |
| `POST kbn:/api/dashboards` (no id)                                          | `elastic kb dashboards create-dashboard --input-file '<path.json>'`                                                                 |
| `POST kbn:/api/data_views/data_view`                                        | `elastic kb data-views create-data-view-default --input-file '<path.json>'`                                                         |
| `POST kbn:/api/saved_objects/_export`                                       | `elastic kb saved-objects post-saved-objects-export --objects '[{"type":"<type>","id":"<id>"}]'` (returns a JSON array, not NDJSON) |
| `POST kbn:/api/saved_objects/_import`                                       | `elastic kb saved-objects post-saved-objects-import --file '<path.ndjson>' --overwrite`                                             |
| `POST kbn:/api/visualizations` (no id)                                      | `elastic kb visualizations create-visualization --input-file '<path.json>'`                                                         |
| `PUT kbn:/api/dashboards/eval-sales-overview`                               | `elastic stack kb dashboards upsert-dashboard --id 'eval-sales-overview' --input-file '<dashboard.json>'`                           |
| `PUT kbn:/api/dashboards/{id}`                                              | `elastic kb dashboards upsert-dashboard --id '<id>' --input-file '<path.json>'`                                                     |
| `PUT kbn:/api/visualizations/eval-total-requests`                           | `elastic stack kb visualizations upsert-visualization --id 'eval-total-requests' --input-file '<visualization.json>'`               |
| `PUT kbn:/api/visualizations/{id}`                                          | `elastic kb visualizations upsert-visualization --id '<id>' --input-file '<path.json>'`                                             |
