import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import App from './App';

afterEach(() => vi.unstubAllGlobals());

it('shows the startup dialog when the browser blocks local storage', () => {
  vi.stubGlobal('window', {
    get localStorage() {
      throw new DOMException('Browser storage is blocked', 'SecurityError');
    },
  });

  expect(renderToStaticMarkup(createElement(App))).toContain('Start Design');
});
