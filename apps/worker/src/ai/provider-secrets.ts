// Copyright (C) 2026 Keygraph, Inc.
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU Affero General Public License version 3
// as published by the Free Software Foundation.

/**
 * Keeps provider API keys readable by this process but out of every child process.
 *
 * Agents run shell commands chosen by a model that reads untrusted code and web pages. A key in
 * the environment those commands inherit is one `printenv` away from being exfiltrated.
 */

import { readFileSync, rmSync } from 'node:fs';
import { GENERIC_API_KEY_ENV, PROVIDER_API_KEY_ENV } from './models.js';

/** One-shot file the container entrypoint hands provider keys over in, as NUL-separated `NAME=value` records. */
const SECRETS_FILE_ENV = 'SHANNON_SECRETS_FILE';

const PROVIDER_KEY_NAMES: readonly string[] = [...Object.values(PROVIDER_API_KEY_ENV).flat(), GENERIC_API_KEY_ENV];

/**
 * Move provider keys out of the environment and into this process's memory. Call once, before
 * anything can start a child process.
 *
 * `process.env.NAME` still answers for a moved key, because Shannon and pi both look keys up that
 * way: pi does so for its own fallbacks and for `$NAME` references in auth.json and models.json.
 * The keys are absent when `process.env` is enumerated, which is how a child's environment is built.
 */
export function hideProviderKeysFromChildProcesses(): void {
  const keys = new Map<string, string>();

  // 1. Keys from the container entrypoint
  const secretsFile = process.env[SECRETS_FILE_ENV];
  if (secretsFile) {
    const records = readFileSync(secretsFile, 'utf8').split('\0').filter(Boolean);
    rmSync(secretsFile);
    delete process.env[SECRETS_FILE_ENV];
    for (const record of records) {
      const separator = record.indexOf('=');
      keys.set(record.slice(0, separator), record.slice(separator + 1));
    }
  }

  // 2. Keys set directly in the environment, such as a worker run outside the container
  for (const name of PROVIDER_KEY_NAMES) {
    const value = process.env[name];
    if (value) keys.set(name, value);
    delete process.env[name];
  }

  // 3. Answer direct lookups from memory
  process.env = new Proxy(process.env, {
    get: (env, name) => Reflect.get(env, name) ?? keys.get(String(name)),
    // Without this trap, assignment becomes a partial property definition, which `process.env` rejects.
    set: (env, name, value) => Reflect.set(env, name, value),
  });
}
