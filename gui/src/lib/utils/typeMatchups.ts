import type { TypeChart } from '$lib/data/typeChartRepository';

export interface MatchupGroup {
	multiplier: number;
	label: string;
	types: string[];
}

const MULTIPLIER_LABELS: Record<number, string> = {
	0: '0×',
	0.25: '¼×',
	0.5: '½×',
	1: '1×',
	2: '2×',
	4: '4×',
};

function multiplierLabel(multiplier: number): string {
	return MULTIPLIER_LABELS[multiplier] ?? `${multiplier}×`;
}

/**
 * What every attacking type does to a puppet with these defensive types,
 * grouped by multiplier and ordered most to least damaging. Neutral matchups
 * are included so the list is exhaustive; the component renders that group
 * muted since it's the uninteresting default.
 */
export function defensiveMatchups(
	chart: TypeChart,
	type1: string | null,
	type2: string | null,
): MatchupGroup[] {
	const defending = [type1, type2].filter(
		(t): t is string => Boolean(t) && t !== 'None',
	);
	if (defending.length === 0) return [];

	const byMultiplier = new Map<number, string[]>();
	for (const attacking of Object.keys(chart)) {
		if (attacking === 'None') continue;
		const multiplier = defending.reduce(
			(acc, def) => acc * (chart[attacking][def] ?? 1),
			1,
		);
		const bucket = byMultiplier.get(multiplier);
		if (bucket) bucket.push(attacking);
		else byMultiplier.set(multiplier, [attacking]);
	}

	return [...byMultiplier.entries()]
		.sort((a, b) => b[0] - a[0])
		.map(([multiplier, types]) => ({
			multiplier,
			label: multiplierLabel(multiplier),
			types: types.sort(),
		}));
}
