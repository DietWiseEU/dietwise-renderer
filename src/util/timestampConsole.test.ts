import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { timestampConsole } from 'app/util/timestampConsole.js';

type ConsoleMethod = 'debug' | 'info' | 'log' | 'warn' | 'error';

/** A console that records each line it is given, together with the method that received it. */
function recordingConsole() {
	const lines: [ConsoleMethod, string][] = [];
	const record = (method: ConsoleMethod) => (line: string) => lines.push([method, line]);
	const target: Pick<Console, ConsoleMethod> = {
		debug: record('debug'),
		info: record('info'),
		log: record('log'),
		warn: record('warn'),
		error: record('error'),
	};
	return { target, lines };
}

describe('timestampConsole', () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ['Date'] });
		// Local time, the time zone the Quarkus services log in
		vi.setSystemTime(new Date(2026, 0, 5, 3, 4, 5, 7));
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('starts every line with the local time and the level, in the format of the Quarkus services', () => {
		const { target, lines } = recordingConsole();
		timestampConsole(target);

		target.debug('debugging');
		target.info('informing');
		target.log('logging');
		target.warn('warning');
		target.error('failing');

		expect(lines).toEqual([
			['debug', '2026-01-05 03:04:05,007 DEBUG debugging'],
			['info', '2026-01-05 03:04:05,007 INFO  informing'],
			['log', '2026-01-05 03:04:05,007 INFO  logging'],
			['warn', '2026-01-05 03:04:05,007 WARN  warning'],
			['error', '2026-01-05 03:04:05,007 ERROR failing'],
		]);
	});

	it('takes the time when the line is logged', () => {
		const { target, lines } = recordingConsole();
		timestampConsole(target);

		vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 58, 999));
		target.log('later');

		expect(lines).toEqual([['log', '2026-12-31 23:59:58,999 INFO  later']]);
	});

	it('formats the arguments as the console does', () => {
		const { target, lines } = recordingConsole();
		timestampConsole(target);

		target.log('Rendered %s in %d ms', 'https://example.org/', 42, { status: 200 });

		expect(lines).toEqual([
			['log', '2026-01-05 03:04:05,007 INFO  Rendered https://example.org/ in 42 ms { status: 200 }'],
		]);
	});

	it('keeps the stack trace of an error on the lines after the message, without timestamps', () => {
		const { target, lines } = recordingConsole();
		timestampConsole(target);
		const error = new Error('HTTP 404');
		error.stack = 'Error: HTTP 404\n    at render (render.ts:10:5)\n    at main (server.ts:3:1)';

		target.error('Error rendering https://example.org/', error);

		expect(lines).toEqual([
			[
				'error',
				'2026-01-05 03:04:05,007 ERROR Error rendering https://example.org/ Error: HTTP 404\n' +
					'    at render (render.ts:10:5)\n' +
					'    at main (server.ts:3:1)',
			],
		]);
	});
});
