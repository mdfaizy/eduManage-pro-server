import fs from "node:fs";
import ts from "typescript";
const root = "../school-client/client/src/services/";
const routes = JSON.parse(fs.readFileSync("dist/phase6c-routes.json", "utf8"));
const list = [];
for (const f of fs.readdirSync(root).filter((f) => f.endsWith(".ts"))) {
  const src = ts.createSourceFile(f, fs.readFileSync(root + f, "utf8"), ts.ScriptTarget.Latest, true);
  function walk(node) {
    if (ts.isCallExpression(node) && node.expression.getText(src).endsWith("apiConnector")) {
      const [m, u] = node.arguments;
      if (m && u && ts.isStringLiteral(m)) {
        const method = m.text.toUpperCase();
        const raw = u.getText(src);
        const template = raw
          .replace(/\$\{toQuery\(.*?\)\}/g, "")
          .replace(/\$\{[^}]+\}/g, ":var")
          .slice(1, -1)
          .split("?")[0];
        const resolved = !raw.includes("${kind}") && /^["'`]\//.test(raw);
        const path = resolved ? "/api" + template.replace(/\/$/, "") : "dynamic";
        const found = routes.find(
          (r) =>
            r.method === method && new RegExp("^" + r.path.replace(/:\w+/g, "[^/]+") + "$").test(path),
        );
        list.push(
          [
            f + " L" + (1 + src.getLineAndCharacterOfPosition(node.getStart()).line),
            method,
            path,
            found?.path ?? (resolved ? "Review" : "Unresolved"),
          ].join(" | "),
        );
      }
    }
    ts.forEachChild(node, walk);
  }
  walk(src);
}
fs.writeFileSync(
  "docs/phase6c/FRONTEND.md",
  "# Frontend service comparison\n\nRead-only comparison against the sibling school-client/client/src/services directory. The scan checks literal apiConnector method/path calls and ignores commented examples. Review entries need reconciliation. Dynamic URL builders, other clients and actual page usage require independent confirmation. No frontend code was changed. The constants in apis.ts also contain /forgot-password and /reset-password while mounted recovery routes include /auth. Confirm call sites before changing client constants.\n\nFile | Method | Client path | Server template\n---|---|---|---\n" +
    list.join("\n") +
    "\n",
);
console.log(
  list.length,
  "literal or dynamic calls",
  list.filter((x) => x.endsWith("Review")).length,
  "review",
);
