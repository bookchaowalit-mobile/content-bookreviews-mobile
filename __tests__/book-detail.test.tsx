import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';
import BookDetailScreen from '../app/book/[id]';
import { BookProvider } from '../lib/BookContext';
import { getBooks, saveBooks } from '../lib/storage';
import type { Book } from '../lib/books';

jest.mock('expo-router', () => ({
  useRouter: () => ({ back: jest.fn() }),
  useLocalSearchParams: () => ({ id: 'dune' }),
}));

const dune: Book = {
  id: 'dune', title: 'Dune', author: 'Frank Herbert', status: 'reading',
  pages: 400, currentPage: 100, rating: 0, notes: 'Spice', coverColor: '#000000',
  dateAdded: '2026-10-01T00:00:00.000Z',
};

beforeEach(async () => {
  await AsyncStorage.clear();
  await saveBooks([dune]);
  await render(<BookProvider><BookDetailScreen /></BookProvider>);
});

it('fills the notes draft once the saved book has loaded', async () => {
  expect((await screen.findByLabelText('Notes')).props.value).toBe('Spice');
  expect(screen.getByText('Saved')).toBeTruthy();
});

it('saves edited notes and shows the normalized text', async () => {
  await fireEvent.changeText(await screen.findByLabelText('Notes'), 'Fear is the mind-killer  ');
  await fireEvent.press(screen.getByLabelText('Save notes'));
  expect(await screen.findByText('Saved')).toBeTruthy();
  expect(screen.getByLabelText('Notes').props.value).toBe('Fear is the mind-killer');
  expect((await getBooks())[0].notes).toBe('Fear is the mind-killer');
});

it('keeps an unsaved notes draft when another field is updated', async () => {
  await fireEvent.changeText(await screen.findByLabelText('Notes'), 'Draft');
  await fireEvent.press(screen.getByLabelText('Forward 10 pages'));
  expect(await screen.findByText('110 / 400 pages')).toBeTruthy();
  expect(screen.getByLabelText('Notes').props.value).toBe('Draft');
});
