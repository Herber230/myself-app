import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { SiteSearch, SiteSearchMenuItem } from './site-search.js';

describe('SiteSearch in the export', () => {
  it('holds a place for the button, which needs scripting to work', () => {
    const html = renderToString(
      <SiteSearch
        copy={{
          label: 'Search',
          shortcut: '',
          placeholder: '',
          close: '',
          loading: '',
          failed: '',
          prompt: '',
          empty: '',
          countOne: '',
          countOther: '',
        }}
      />,
    );
    expect(html).toContain('nav-menu-placeholder');
    expect(html).not.toContain('<button');
    expect(renderToString(<SiteSearchMenuItem label="Search" />)).toBe('');
  });
});
