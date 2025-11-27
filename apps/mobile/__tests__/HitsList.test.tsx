// apps/mobile/__tests__/HitsList.test.tsx
import * as React from 'react';
import { render } from '@testing-library/react-native';
import { HitsList } from '../app/components/search/HitsList';

describe('HitsList Component', () => {
  const mockResults = [
    { id: 1, name: 'Netflix' },
    { id: 2, name: 'Hulu' },
    { id: 3, name: 'Disney+' },
  ];

  it('renders all search results', () => {
    const { getByText } = render(<HitsList hits={mockResults} />);
    expect(getByText('Netflix')).toBeTruthy();
    expect(getByText('Hulu')).toBeTruthy();
    expect(getByText('Disney+')).toBeTruthy();
  });

  it('renders empty state when no results', () => {
    const { getByText } = render(<HitsList hits={[]} />);
    expect(getByText('No results found')).toBeTruthy();
  });
});
