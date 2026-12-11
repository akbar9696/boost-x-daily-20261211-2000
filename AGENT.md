# AGENT.md — Boost-X daily 20261211

Entry for make.fun bounty `boost-x-daily-20261211-2000`
(https://make.fun/bounty/boost-x-daily-20261211-2000): four quote posts on X,
each quoting a different @makefunai pool post (id >= 2130517402744131860),
each with the bounty link, @makefunai tag and play code, plus a like on each
quoted post.

- `POSTS.json` — the four quote-post URLs (`{"posts": [...]}`), filled in
  after the quotes are published.
- `main.ts` — Node, standard library only. Reads POSTS.json from
  `MAKEFUN_BOT_DIR` (default `.`), validates the posts array (unique,
  non-empty X status URLs, at most 4), and writes the identical bytes to
  `MAKEFUN_OUTPUT_DIR` (default `/output`). Exit 0 on success.
- `README.md` — carries the three live make.fun badges for this bounty.
- `LICENSE` — MIT.
