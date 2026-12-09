---
'@powersync/cli-plugin-docker': patch
---

`powersync docker configure --dashboard` now gives the dashboard `POWERSYNC_API_URL`, `POWERSYNC_API_TOKEN` and `POWERSYNC_INSTANCE_URL`, the names the dashboard image reads, and its URL settings in `docker/.env` are now `PS_DASHBOARD_API_URL` and `PS_DASHBOARD_INSTANCE_URL`. Run it again on a stack with the dashboard to rename the earlier `POWERSYNC_ADMIN_*` and `POWERSYNC_CLIENT_URL` variables, keeping their values.
