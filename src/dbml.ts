import {
  Compiler,
  DEFAULT_ENTRY,
  MemoryProjectLayout,
  parseCardinality,
  type RefEndpoint,
  type Table,
} from "@dbml/parse";

function tableKey(schema: string | null, name: string): string {
  return `${schema ?? "public"}.${name}`;
}

function cardinality(endpoint: RefEndpoint, side: "left" | "right"): string {
  const { min, max } = parseCardinality(endpoint.relation);
  if ((min !== 0 && min !== 1) || (max !== 1 && max !== "*")) {
    throw new Error(`Unsupported DBML cardinality: ${endpoint.relation}`);
  }
  if (side === "left") {
    return max === "*" ? (min === 0 ? "}o" : "}|") : min === 0 ? "|o" : "||";
  }
  return max === "*" ? (min === 0 ? "o{" : "|{") : min === 0 ? "o|" : "||";
}

function fieldLine(table: Table, field: Table["fields"][number]): string {
  const type = field.type.type_name.replace(/\s*,\s*/g, ",");
  if (!/^[\p{L}_][\p{L}\p{N}_()[\],.-]*$/u.test(type)) {
    throw new Error(`Unsupported column type in ${table.name}.${field.name}: ${field.type.type_name}`);
  }
  if (!/^[\p{L}_][\p{L}\p{N}_-]*$/u.test(field.name)) {
    throw new Error(`Unsupported column name in ${table.name}: ${field.name}`);
  }

  const primary = field.pk || table.indexes.some(
    (index) => index.pk && index.columns.some(
      (column) => column.type === "column" && column.value === field.name,
    ),
  );
  const unique = field.unique || table.indexes.some(
    (index) => index.unique && index.columns.length === 1 &&
      index.columns[0].type === "column" && index.columns[0].value === field.name,
  );
  const keys = [primary && "PK", unique && "UK"].filter(Boolean).join(", ");
  return `    ${type} ${field.name}${keys ? ` ${keys}` : ""}`;
}

export function dbmlToMermaid(source: string): string {
  const compiler = new Compiler(new MemoryProjectLayout({ "/main.dbml": source }));
  const errors = compiler.parse.errors(DEFAULT_ENTRY);
  if (errors.length > 0) {
    throw new Error(`Invalid DBML: ${errors.map((error) => error.message).join("; ")}`);
  }

  const database = compiler.parse.rawDb(DEFAULT_ENTRY);
  if (!database || database.tables.length === 0) {
    throw new Error("DBML must contain at least one table.");
  }
  if (database.tables.some((table) => table.partials.length > 0)) {
    throw new Error("DBML TablePartial injection is not supported yet.");
  }

  const tableIds = new Map(
    database.tables.map((table, index) => [tableKey(table.schemaName, table.name), `T${index}`]),
  );
  const lines = ["erDiagram"];

  for (const table of database.tables) {
    const id = tableIds.get(tableKey(table.schemaName, table.name));
    const label = table.schemaName ? `${table.schemaName}.${table.name}` : table.name;
    lines.push(`  ${id}[${JSON.stringify(label)}] {`);
    lines.push(...table.fields.map((field) => fieldLine(table, field)));
    lines.push("  }");
  }

  for (const ref of database.refs) {
    const [left, right] = ref.endpoints;
    const leftId = tableIds.get(tableKey(left.schemaName, left.tableName));
    const rightId = tableIds.get(tableKey(right.schemaName, right.tableName));
    if (!leftId || !rightId) {
      throw new Error(`Could not resolve DBML relationship: ${left.tableName} - ${right.tableName}`);
    }
    const label = `${left.fieldNames.join(", ")} - ${right.fieldNames.join(", ")}`;
    lines.push(`  ${leftId} ${cardinality(left, "left")}--${cardinality(right, "right")} ${rightId} : ${JSON.stringify(label)}`);
  }
  return lines.join("\n");
}
