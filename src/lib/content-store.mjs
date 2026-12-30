import { collectionConfig } from "./content-schema.mjs";

function selectColumns(name) {
  const fields = collectionConfig(name).fields;
  return ["id", "position", "version", ...fields.map(([field]) => `"${field}"`)].join(", ");
}

/** Only collection names and fields from the schema go into the SQL. */
export function contentStore(db) {
  return {
    async project(id) {
      if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) return null;

      const { rows } = await db.query(
        `SELECT ${selectColumns("projects")} FROM projects WHERE id = $1`, [id]
      );
      return rows[0] || null;
    },

    async list(name) {
      const columns = selectColumns(name);
      const { rows } = await db.query(`SELECT ${columns} FROM "${name}" ORDER BY position, id`);
      return rows;
    },

    /** An edit returns false if the row has changed or was removed since it was opened. */
    async save(name, input, id = null, version = null) {
      const config = collectionConfig(name);
      const record = config.schema.parse(input);
      const columns = ["position"];
      const values = [record.position];

      for (const [field, , type] of config.fields) {
        columns.push(`"${field}"`);
        // PostgreSQL lists are arrays. Only JSON columns need to be serialized.
        values.push(type === "json" ? JSON.stringify(record[field]) : record[field]);
      }

      if (!id) {
        const parameters = columns.map((_, index) => `$${index + 1}`);
        await db.query(
          `INSERT INTO "${name}" (${columns.join(", ")}) VALUES (${parameters.join(", ")})`, values
        );
        return true;
      }

      const assignments = columns.map((column, index) => `${column} = $${index + 1}`);
      const { rows } = await db.query(
        `UPDATE "${name}" SET ${assignments.join(", ")}, version = version + 1, updated_at = now()
         WHERE id = $${values.length + 1} AND version = $${values.length + 2} RETURNING id`,
        [...values, id, version]
      );
      return rows.length > 0;
    },

    async remove(name, id, version) {
      collectionConfig(name);
      const { rows } = await db.query(`DELETE FROM "${name}" WHERE id = $1 AND version = $2 RETURNING id`, [id, version]);
      return rows.length > 0;
    },
  };
}
