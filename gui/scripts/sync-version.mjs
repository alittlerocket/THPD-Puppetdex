import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const srcTauri = fileURLToPath(new URL('../src-tauri/', import.meta.url));
const pkgPath = fileURLToPath(new URL('../package.json', import.meta.url));

const { version } = JSON.parse(readFileSync(pkgPath, 'utf8'));
if (!version) throw new Error('package.json has no "version" field');

function setJsonVersion(path) {
	const raw = readFileSync(path, 'utf8');
	const updated = raw.replace(
		/"version":\s*"[^"]*"/,
		`"version": "${version}"`,
	);
	if (updated === raw && !raw.includes(`"version": "${version}"`)) {
		throw new Error(`No "version" field found in ${path}`);
	}
	writeFileSync(path, updated);
}

function setCargoVersion(path) {
	const raw = readFileSync(path, 'utf8');
	const updated = raw.replace(
		/(\[package\][^[]*?\nversion = )"[^"]*"/,
		`$1"${version}"`,
	);
	if (updated === raw) {
		throw new Error(`No [package] version field found in ${path}`);
	}
	writeFileSync(path, updated);
}

setJsonVersion(`${srcTauri}tauri.conf.json`);
setCargoVersion(`${srcTauri}Cargo.toml`);

console.log(`Synced version ${version} to tauri.conf.json and Cargo.toml`);
