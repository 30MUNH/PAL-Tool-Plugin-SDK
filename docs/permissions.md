# Permissions

PROPOSED PAL PLATFORM EXTENSION.

Effective permissions are an intersection:

```text
Declared plugin permissions
∩ User-approved permissions
∩ Workspace policy
∩ Agent permissions
= Effective capabilities
```

Installing a plugin never means the plugin can use all declared actions. Every tool call checks its required capabilities against the effective set.

The SDK demonstrates allowed invocation, missing permission, missing scope, workspace restriction, and agent restriction.

