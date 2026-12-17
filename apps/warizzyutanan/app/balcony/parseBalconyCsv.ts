import fs from "fs";

import { parse } from "csv-parse";
import { z } from "zod";

const RowSchema = z.object({
  humi: z
    .string()
    .transform((v) => (v === "" ? null : z.coerce.number().parse(v))),
  t: z.string(),
  temp: z
    .string()
    .transform((v) => (v === "" ? null : z.coerce.number().parse(v))),
});

export type BalconyRow = z.infer<typeof RowSchema>;

export function parseBalconyCsv(filePath: string) {
  return new Promise<BalconyRow[]>((resolve, reject) => {
    const results: BalconyRow[] = [];
    const parser = fs
      .createReadStream(process.cwd() + filePath, "utf-8")
      .pipe(parse({ columns: true }));

    parser.on("data", (data: unknown) => {
      try {
        results.push(RowSchema.parse(data));
      } catch (error) {
        console.error("Error parsing row:", error);
      }
    });

    parser.on("error", (error: Error) => {
      reject(error);
    });

    parser.on("end", () => {
      resolve(results);
    });
  });
}
