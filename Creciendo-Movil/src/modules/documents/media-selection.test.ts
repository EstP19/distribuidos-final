import { Platform } from 'react-native';
import { parseMediaSelection, serializeMediaSelection } from './media-selection';

describe('media selection transport', () => {
  test('serializes selected local media and restores every ordered item', () => {
    const selected = [
      { uri: 'file:///first.jpg', name: 'first.jpg', mimeType: 'image/jpeg', sizeBytes: 100 },
      { uri: 'content://second.jpg', name: 'second.jpg', mimeType: 'image/jpeg', sizeBytes: 200 },
    ] as const;

    const encoded = serializeMediaSelection(selected);

    expect(encoded).toBeTruthy();
    expect(parseMediaSelection(encoded)).toEqual(selected);
  });

  test('rejects malformed or non-local route payloads without returning partial data', () => {
    expect(parseMediaSelection('{"uri":"https://public.example/file.jpg"}')).toEqual([]);
    expect(parseMediaSelection('[{"uri":"file:///ok.jpg","name":"ok.jpg","mimeType":"image/jpeg","sizeBytes":1},{"uri":"bad"}]')).toEqual([]);
    expect(parseMediaSelection(undefined)).toEqual([]);
  });

  test('accepts only browser object URLs belonging to the current application', () => {
    const platform = jest.replaceProperty(Platform, 'OS', 'web');
    const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: { location: { origin: 'http://127.0.0.1:8081' } },
    });
    try {
      const asset = { uri: 'blob:http://127.0.0.1:8081/picked-photo', name: 'photo.jpg', mimeType: 'image/jpeg' };
      expect(parseMediaSelection(serializeMediaSelection([asset]))).toEqual([asset]);
      for (const uri of ['blob:https://external.invalid/picked-photo', 'blob:null/picked-photo', 'file:///picked-photo.jpg']) {
        expect(serializeMediaSelection([{ ...asset, uri }])).toBeUndefined();
      }
    } finally {
      platform.restore();
      if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow);
      else Reflect.deleteProperty(globalThis, 'window');
    }
  });

  test('rejects route items with uncontracted fields', () => {
    expect(parseMediaSelection('[{"uri":"file:///ok.jpg","name":"ok.jpg","mimeType":"image/jpeg","unexpected":"value"}]')).toEqual([]);
  });
});
