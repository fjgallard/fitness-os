import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockUse = vi.fn();
const mockSetGlobalPrefix = vi.fn();
const mockListen = vi.fn();
const mockGetHttpServer = vi.fn();
const mockCreate = vi.fn();
const mockLoggerLog = vi.fn();

vi.mock('@nestjs/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@nestjs/core')>();
  return {
    ...actual,
    NestFactory: {
      create: mockCreate,
    },
  };
});

vi.mock('@nestjs/common', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@nestjs/common')>();
  return {
    ...actual,
    Logger: {
      log: mockLoggerLog,
    },
  };
});

/**
 * Flushes pending microtasks so top level `void bootstrap()` settles
 * before assertions run.
 */
async function flushMicrotasks(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
}

describe('main bootstrap', () => {
  const originalPort = process.env['PORT'];
  const originalReadySocket = process.env['NX_READY_SIGNAL_SOCKET'];

  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    delete process.env['PORT'];
    delete process.env['NX_READY_SIGNAL_SOCKET'];

    mockListen.mockResolvedValue(undefined);
    mockGetHttpServer.mockReturnValue({});
    mockCreate.mockResolvedValue({
      setGlobalPrefix: mockSetGlobalPrefix,
      use: mockUse,
      listen: mockListen,
      getHttpServer: mockGetHttpServer,
    });
  });

  afterEach(() => {
    if (originalPort === undefined) {
      delete process.env['PORT'];
    } else {
      process.env['PORT'] = originalPort;
    }

    if (originalReadySocket === undefined) {
      delete process.env['NX_READY_SIGNAL_SOCKET'];
    } else {
      process.env['NX_READY_SIGNAL_SOCKET'] = originalReadySocket;
    }
  });

  it('boots NestJS with the api prefix and listens on port 3000 by default', async () => {
    await import('./main');
    await flushMicrotasks();

    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockSetGlobalPrefix).toHaveBeenCalledWith('api');
    expect(mockListen).toHaveBeenCalledWith(3000, '0.0.0.0');
    expect(mockLoggerLog).toHaveBeenCalledWith(
      'Fitness OS API running on http://localhost:3000/api',
    );
  });

  it('listens on the numeric PORT environment variable when provided', async () => {
    process.env['PORT'] = '8080';

    await import('./main');
    await flushMicrotasks();

    expect(mockListen).toHaveBeenCalledWith(8080, '0.0.0.0');
    expect(mockLoggerLog).toHaveBeenCalledWith(
      'Fitness OS API running on http://localhost:8080/api',
    );
  });

  it('registers middleware that sets Cache-Control private, no-store (covers: Hosting cache safety)', async () => {
    await import('./main');
    await flushMicrotasks();

    expect(mockUse).toHaveBeenCalledTimes(1);
    const middleware = mockUse.mock.calls[0]?.[0] as (
      request: unknown,
      response: { setHeader: (name: string, value: string) => unknown },
      next: () => void,
    ) => void;

    const setHeader = vi.fn();
    const next = vi.fn();

    middleware({}, { setHeader }, next);

    expect(setHeader).toHaveBeenCalledWith('Cache-Control', 'private, no-store');
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('continues booting without throwing when NX_READY_SIGNAL_SOCKET is set outside Nx serve', async () => {
    process.env['NX_READY_SIGNAL_SOCKET'] = '/tmp/nonexistent-nx.sock';

    await import('./main');
    await flushMicrotasks();

    expect(mockListen).toHaveBeenCalledWith(3000, '0.0.0.0');
    expect(mockLoggerLog).toHaveBeenCalledWith(
      'Fitness OS API running on http://localhost:3000/api',
    );
  });
});
