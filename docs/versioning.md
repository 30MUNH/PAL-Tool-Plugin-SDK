# Versioning

The design separates three versions:

- Manifest schema version: `pal.plugin/v1`
- Plugin package version: `1.2.0`
- Tool contract version: `customer_lookup@1`

Patch releases fix behavior without changing contracts. Minor releases may add backward-compatible optional fields or read-only tools. Major releases cover removed tools, required input additions, or contract-version breaks.

Production workspaces can pin versions or ranges, such as `com.acme.crm@1.4.x`. Published versions are immutable; fixes require new releases.

Permission escalation pauses automatic upgrade:

```diff
 permissions:
   customers.read
+  customers.delete
```

The diff utility reports permission additions, scope additions, removed tools, and breaking input contract changes.

