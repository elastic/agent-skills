# MCP Operations

| HTTP API (shorthand)                                                                   | MCP tool invocation                                                                                                                                                    |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DELETE /_security/role/{name}`                                                        | `execute_destructive({"target":"elasticsearch","api":"security.delete_role","project_id":"<project-id>","arguments":{"path":{"name":"<name>"}}})`                      |
| `DELETE cloud:/api/v1/organizations/{org_id}/members/{user_ids}`                       | Gap: `organizations.delete-organization-memberships` belongs to the Elastic Cloud Hosted API, so mcp.elastic.co has no target for it.                                  |
| `DELETE cloud:/api/v1/organizations/{organization_id}/invitations/{invitation_tokens}` | Gap: `organizations.delete-organization-invitations` belongs to the Elastic Cloud Hosted API, so mcp.elastic.co has no target for it.                                  |
| `DELETE cloud:/api/v1/users/auth/keys`                                                 | Gap: `authentication.delete-api-keys` belongs to the Elastic Cloud Hosted API, so mcp.elastic.co has no target for it.                                                 |
| `DELETE cloud:/api/v1/users/{user_id}/role_assignments`                                | Gap: `user-role-assignments.remove-role-assignments` belongs to the Elastic Cloud Hosted API, so mcp.elastic.co has no target for it.                                  |
| `GET /_security/role`                                                                  | `execute_read({"target":"elasticsearch","api":"security.get_role","project_id":"<project-id>"})`                                                                       |
| `GET /_security/role/{name}`                                                           | `execute_read({"target":"elasticsearch","api":"security.get_role","project_id":"<project-id>","arguments":{"path":{"name":"<name>"}}})`                                |
| `GET cloud:/api/v1/organizations`                                                      | Gap: `organizations.list-organizations` belongs to the Elastic Cloud Hosted API, so mcp.elastic.co has no target for it.                                               |
| `GET cloud:/api/v1/organizations/{org_id}/members`                                     | Gap: `organizations.list-organization-members` belongs to the Elastic Cloud Hosted API, so mcp.elastic.co has no target for it.                                        |
| `GET cloud:/api/v1/organizations/{organization_id}/invitations`                        | Gap: `organizations.list-organization-invitations` belongs to the Elastic Cloud Hosted API, so mcp.elastic.co has no target for it.                                    |
| `GET cloud:/api/v1/serverless/regions`                                                 | `execute_read({"target":"control-plane","api":"regions.list-regions"})`                                                                                                |
| `GET cloud:/api/v1/users/auth/keys`                                                    | Gap: `authentication.get-api-keys` belongs to the Elastic Cloud Hosted API, so mcp.elastic.co has no target for it.                                                    |
| `POST cloud:/api/v1/organizations/{organization_id}/invitations`                       | Gap: `organizations.create-organization-invitations` belongs to the Elastic Cloud Hosted API, so mcp.elastic.co has no target for it.                                  |
| `POST cloud:/api/v1/users/auth/keys`                                                   | Gap: `authentication.create-api-key` belongs to the Elastic Cloud Hosted API, so mcp.elastic.co has no target for it.                                                  |
| `POST cloud:/api/v1/users/{user_id}/role_assignments`                                  | Gap: `user-role-assignments.add-role-assignments` belongs to the Elastic Cloud Hosted API, so mcp.elastic.co has no target for it.                                     |
| `PUT /_security/role/marketing-reader`                                                 | `execute_destructive({"target":"elasticsearch","api":"security.put_role","project_id":"<project-id>","arguments":{"path":{"name":"marketing-reader"},"body":<body>}})` |
| `PUT /_security/role/{name}`                                                           | `execute_destructive({"target":"elasticsearch","api":"security.put_role","project_id":"<project-id>","arguments":{"path":{"name":"<name>"},"body":<body>}})`           |

Notes:

- `<body>` is the JSON request body for the operation, as the skill describes it.
- The `/_security/...` rows target a project, so call `list_projects` first and pass the chosen project's `id` as
  `<project-id>`. The `control-plane` target takes no `project_id`.
