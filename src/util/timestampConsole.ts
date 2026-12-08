import { format } from 'node:util';

type ConsoleMethod = 'debug' | 'info' | 'log' | 'warn' | 'error';

const LEVELS: Record<ConsoleMethod, string> = {
	debug: 'DEBUG',
	info: 'INFO',
	log: 'INFO',
	warn: 'WARN',
	error: 'ERROR',
};

/**
 * Makes the console start every line with the local time and the level, in the format of the Quarkus services of
 * DietWise: "2026-12-08 12:39:34,497 INFO  message". The lines after the first of a multi-line message, such as the
 * frames of a stack trace, are left as they are.
 */
export function timestampConsole(target: Pick<Console, ConsoleMethod> = console): void {
	for (const [method, level] of Object.entries(LEVELS) as [ConsoleMethod, string][]) {
		const write = target[method].bind(target);
		target[method] = (...args: unknown[]) =>
			write(`${timestamp(new Date())} ${level.padEnd(5)} ${format(...args)}`);
	}
}

function timestamp(time: Date): string {
	const pad = (value: number, length = 2) => String(value).padStart(length, '0');
	return (
		`${time.getFullYear()}-${pad(time.getMonth() + 1)}-${pad(time.getDate())} ` +
		`${pad(time.getHours())}:${pad(time.getMinutes())}:${pad(time.getSeconds())},${pad(time.getMilliseconds(), 3)}`
	);
}
