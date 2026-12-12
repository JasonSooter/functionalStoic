#!/bin/sh
# Apply firewall/config.json to the functional-stoic Vercel project.
# The Vercel Firewall isn't configured by vercel.json or deployments, so this
# file is the record of it: edit it, then run this script (needs `vercel login`).
# PUT replaces the project's whole firewall configuration with the file.
#
# The firewall's regexes don't accept (?i), so user_agent patterns are written
# in lowercase in the file and made case-insensitive here: each letter becomes
# a class ("bot" -> "[bB][oO][tT]").
set -e
cd "$(dirname "$0")/.."
PROJECT=prj_ChdyOa4ln59lBFdAGoj5WXki3chs
TEAM=team_kN8AN3DTvm9Dgcx5IzLiRfWI
BODY=$(mktemp)
trap 'rm -f "$BODY"' EXIT

node -e '
const fs = require("fs");
const config = JSON.parse(fs.readFileSync("firewall/config.json", "utf8"));
const ci = (s) => s.replace(/[a-z]/g, (c) => `[${c}${c.toUpperCase()}]`);
for (const rule of config.rules ?? [])
  for (const group of rule.conditionGroup)
    for (const cond of group.conditions)
      if (cond.type === "user_agent" && cond.op === "re") cond.value = ci(cond.value);
fs.writeFileSync(process.argv[1], JSON.stringify(config));
' "$BODY"

vercel api "/v1/security/firewall/config?projectId=$PROJECT&teamId=$TEAM" \
  -X PUT --input "$BODY" --silent
vercel api "/v1/security/firewall/config/active?projectId=$PROJECT&teamId=$TEAM"
