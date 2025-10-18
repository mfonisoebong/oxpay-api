import { z } from "zod";

export const AppSettingsSchema = z.object({
  sellBenchmark: z.number().min(1, "Sell Benchmark cannot be less than 1"),
  buyBenchmark: z.number().min(1, "Buy Benchmark cannot be less than 1"),
});

export type AppSettingsSchemaType = z.infer<typeof AppSettingsSchema>;
