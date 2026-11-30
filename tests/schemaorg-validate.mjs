import { readFile } from "node:fs/promises";
import { validateHtml, schemaVersion } from "@schemaorg-rs/wasm";

function readJsonLd(html, file) {
  const pattern = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const scripts = [...html.matchAll(pattern)];
  if (!scripts.length) throw new Error(\`No JSON-LD scripts found in \${file}\`);
  return scripts.map(match => JSON.parse(match[1]));
}

function collectTypedObjects(value, results = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectTypedObjects(item, results);
    return results;
  }
  if (!value || typeof value !== "object") return results;
  if (value["@type"]) {
    const types = Array.isArray(value["@type"]) ? value["@type"] : [value["@type"]];
    results.push({ object: value, types });
  }
  for (const [key, nested] of Object.entries(value)) {
    if (key !== "@type") collectTypedObjects(nested, results);
  }
  return results;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const version = await schemaVersion();
console.log(\`Schema.org vocabulary v\${version}\`);

for (const file of ["index.html", "product.html"]) {
  const html = await readFile(file, "utf8");
  const validation = await validateHtml(html, "baseline");

  if (validation.error) throw new Error(\`\${file}: \${validation.error}\`);
  if (validation.validation?.has_errors) {
    const details = (validation.validation.diagnostics || [])
      .filter(item => item.severity === "Error")
      .map(item => \`\${item.path}: \${item.message}\`)
      .join("\\n");
    throw new Error(\`Schema.org errors in \${file}:\\n\${details}\`);
  }

  const objects = collectTypedObjects(readJsonLd(html, file).flat());
  const types = new Set(objects.flatMap(item => item.types));

  if (file === "index.html") {
    assert(types.has("Organization"), "Homepage must contain an Organization entity.");
    assert(types.has("WebSite"), "Homepage must contain a WebSite entity.");
  }

  if (file === "product.html") {
    assert(types.has("Product"), "Product page must contain a Product entity.");
    assert(types.has("Offer"), "Product page must contain an Offer entity.");
    const product = objects.find(item => item.types.includes("Product"))?.object;
    const offer = product?.offers;
    assert(product?.name, "Product name is missing.");
    assert(offer?.price === "249", "Product offer price must remain 249 SEK.");
    assert(offer?.priceCurrency === "SEK", "Product offer currency must be SEK.");
    assert(!("availability" in offer), "Do not add unconfirmed stock availability.");
    assert(!("aggregateRating" in product), "Do not add unverified aggregate ratings.");
    assert(!("review" in product), "Do not add unverified product reviews.");
  }

  const nodeCount = validation.extraction?.nodes?.length ?? 0;
  console.log(\`\${file}: Schema.org validation passed; \${nodeCount} extracted node(s).\`);
  for (const warning of validation.extraction?.warnings ?? []) {
    console.warn(\`\${file}: extraction warning: \${warning.message}\`);
  }
}
