// Adds the store products (scripts/products.json) to the database through the REST API.
// Products that already exist (same name) are updated.
//
// Usage: node scripts/add-products.js <email> <password> [apiUrl]
// The account must exist (register it in the app first).

const products = require("./products.json");

const [email, password, API = "http://localhost:3000/api"] = process.argv.slice(2);
if (!email || !password) {
  console.log("Usage: node scripts/add-products.js <email> <password> [apiUrl]");
  process.exit(1);
}

async function call(method, path, body, token) {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error?.message || `${method} ${path} failed (${res.status})`);
  return data;
}

async function main() {
  const { token } = await call("POST", "/auth/login", { email, password });
  const existing = await call("GET", "/products");
  let added = 0;
  let updated = 0;
  for (const product of products) {
    const found = existing.find((p) => p.name === product.name);
    if (found) {
      await call("PUT", `/products/${found._id}`, product, token);
      updated++;
    } else {
      await call("POST", "/products", product, token);
      added++;
    }
  }
  console.log(`${added} products added, ${updated} updated.`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
