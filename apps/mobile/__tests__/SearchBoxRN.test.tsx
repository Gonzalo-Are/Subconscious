// apps/mobile/__tests__/SearchBoxRN.test.tsx
import * as React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import SearchBoxRN from '../app/components/search/SearchBoxRN';

describe('SearchBoxRN', () => {
  it('calls onChangeText when typing', () => {
    const onChangeTextMock = jest.fn();
    const { getByPlaceholderText } = render(
      <SearchBoxRN value="" onChangeText={onChangeTextMock} placeholder="Search..." />
    );

    const input = getByPlaceholderText('Search...');
    fireEvent.changeText(input, 'Netflix');
    expect(onChangeTextMock).toHaveBeenCalledWith('Netflix');
  });
});
