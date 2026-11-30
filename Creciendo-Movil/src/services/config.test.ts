describe('Legacy service backend configuration', () => {
  const originalUrl = process.env.EXPO_PUBLIC_AGENT_TRUJILLO_URL;

  afterEach(() => {
    if (originalUrl === undefined) delete process.env.EXPO_PUBLIC_AGENT_TRUJILLO_URL;
    else process.env.EXPO_PUBLIC_AGENT_TRUJILLO_URL = originalUrl;
  });

  test('uses the local demo endpoint when no backend URL is supplied', () => {
    delete process.env.EXPO_PUBLIC_AGENT_TRUJILLO_URL;
    jest.isolateModules(() => {
      const { AppConfig } = require('./config');
      expect(AppConfig.AGENT_TRUJILLO_URL).toBe('http://127.0.0.1:8081');
    });
  });

  test('preserves an explicitly configured test endpoint', () => {
    process.env.EXPO_PUBLIC_AGENT_TRUJILLO_URL = 'https://registration.example.invalid';
    jest.isolateModules(() => {
      const { AppConfig } = require('./config');
      expect(AppConfig.AGENT_TRUJILLO_URL).toBe('https://registration.example.invalid');
    });
  });
});
