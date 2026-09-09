import type Database from '@tauri-apps/plugin-sql';

export type TypeChart = Record<string, Record<string, number>>;

/** TYPE_CHART[attackingType][defendingType] -> damage multiplier. */
export async function fetchTypeChart(db: Database): Promise<TypeChart> {
	const rows = await db.select<
		{ attacking: string; defending: string; multiplier: number }[]
	>('SELECT attacking, defending, multiplier FROM type_chart');
	const chart: TypeChart = {};
	for (const r of rows) {
		(chart[r.attacking] ??= {})[r.defending] = r.multiplier;
	}
	return chart;
}

let cached: Promise<TypeChart> | null = null;

/** The chart never changes at runtime, so every page shares one fetch. */
export function getTypeChart(db: Database): Promise<TypeChart> {
	if (!cached) cached = fetchTypeChart(db);
	return cached;
}
