#!/usr/bin/env node
// Copy check for #28: README.md and install.sh must not offer a publish
// without an account. `grid plug` needs a signed-in CloudGrid account
// (`grid login` or CLOUDGRID_TOKEN); copy that says otherwise sends users
// into a "Not signed in" error. The installer also ends on neutral next
// steps rather than a pitch for another tool.
// No dependencies; runs on a stock Node 20+.
//
// Run: node .github/scripts/no-guest-publish-copy.mjs

import { readFileSync } from "node:fs";

const OFFERS_GUEST = [
  /no account (is )?needed/i,
  /no login (is )?(needed|required)/i,
  /without (an )?account/i,
  /login optional/i,
  /as a guest/i,
  /anonymous(ly)? (share|publish|plug|drop)/i,
  /drops? a public link/i,
];

const INSTALLER_PITCH = [/Claude Code/, /claude\.ai\/install\.sh/];

let failures = 0;
const check = (file, text, patterns) => {
  text.split(/\r?\n/).forEach((line, i) => {
    for (const re of patterns) {
      if (re.test(line)) {
        console.log(`${file}:${i + 1}: matched ${re} -- "${line.trim()}"`);
        failures++;
      }
    }
  });
};

const readme = readFileSync("README.md", "utf8");
const installer = readFileSync("install.sh", "utf8");

check("README.md", readme, OFFERS_GUEST);
check("install.sh", installer, [...OFFERS_GUEST, ...INSTALLER_PITCH]);

if (failures > 0) {
  console.log(`\n${failures} copy problem(s) found.`);
  process.exit(1);
}
console.log("Copy check passed: no signed-out publish offers, no installer pitch.");
