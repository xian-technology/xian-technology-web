# Hosting

The [README](../README.md#configuration) lists the environment variables. This page covers
the reverse proxy in front of the server.

- Forward every path to the server port. No websockets are involved.
- Pass `Host: xian.technology` and `X-Forwarded-Proto: https`, and append the
  client to `X-Forwarded-For`. Astro rejects cross-site form posts by
  comparing the browser's `Origin` with the request URL, and it only builds
  that URL from these headers for the domains in `security.allowedDomains`
  (`astro.config.mjs`). A deployment on another domain must be added there,
  or contact posts fail with 403.
- Set `CONTACT_TRUSTED_PROXY_HOPS` to the number of proxies (normally `1`),
  so the contact limit keys on the address your proxy appended. For allowed
  domains Astro reports the left-most `X-Forwarded-For` entry, which clients
  can write, as the client address.
- Send the security headers of [nginx.conf](nginx.conf) with every answer. It is ready
  for nginx, for one proxy and the default port; other proxies send the same values.
  The page then runs only its own scripts, and no other site can put it into a frame.
  The policy holds a hash of the inline theme script in `src/layouts/Layout.astro`,
  and a test fails when the two differ.
- `src/layouts/Layout.astro` renders the canonical address and social preview
  of every page that has a description.
