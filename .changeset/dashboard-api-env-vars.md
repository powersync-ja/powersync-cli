---
'@powersync/cli-plugin-docker': patch
---

`powersync docker configure --dashboard` now gives the dashboard `POWERSYNC_API_URL`, `POWERSYNC_API_TOKEN` and `POWERSYNC_INSTANCE_URL`, the names the dashboard image reads. Run it again on a stack with the dashboard to rename the earlier `POWERSYNC_ADMIN_*` and `POWERSYNC_CLIENT_URL` variables, keeping their values.
