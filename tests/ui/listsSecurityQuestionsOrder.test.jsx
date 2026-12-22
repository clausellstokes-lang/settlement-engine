/** @vitest-environment jsdom */
/**
 * LISTS 3, row 155: both boxes of the security questions stand A to Z by the question printed, and the id sent for a question
 * chosen by its printed words is the id it has always had.
 */
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { compareNames } from '../../src/design/organic/lookOrder.js';

const store = { authSetSecurityAnswers: vi.fn().mockResolvedValue(undefined), authGetSecurityQuestionIds: vi.fn().mockResolvedValue([]) };
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(store);
  useStore.getState = () => store;
  useStore.subscribe = () => () => {};
  return { useStore };
});
import AccountRecoveryQuestionsSection from '../../src/components/account/AccountRecoveryQuestionsSection.jsx';

afterEach(() => { cleanup(); store.authSetSecurityAnswers.mockClear(); });

/** Each question and its id, written out as they stood before the order moved. */
const ID_OF = {
  'What was the name of the first street you lived on?': 'first_street',
  'What was the first name of your oldest childhood friend?': 'childhood_friend',
  'What was the name of your first pet?': 'first_pet',
  'What was the name of your first school?': 'first_school',
  'In what city were you born?': 'birth_city',
  'What was the first concert or live show you attended?': 'first_concert',
  'What was the last name of your favourite teacher?': 'favorite_teacher',
  'What was the make of your first car?': 'first_car',
  'What was your childhood nickname?': 'childhood_nickname',
  'What was the name of your first employer?': 'first_employer',
};
const QUESTIONS = Object.keys(ID_OF);

const optionsOf = (label) => [...screen.getByLabelText(label).options].filter((o) => !o.disabled);
/** Choose as a person does: the row that prints these words. */
const choose = (label, words) => {
  const row = optionsOf(label).find((o) => o.textContent === words);
  fireEvent.change(screen.getByLabelText(label), { target: { value: row.value } });
};

test('both boxes A to Z by the question printed; the second without the first pick', async () => {
  render(<AccountRecoveryQuestionsSection />);
  fireEvent.click(await screen.findByText('Set questions'));
  const sorted = [...QUESTIONS].sort(compareNames);
  expect(optionsOf('First question').map((o) => o.textContent)).toEqual(sorted);
  choose('First question', sorted[3]);
  expect(optionsOf('Second question').map((o) => o.textContent)).toEqual(sorted.filter((q) => q !== sorted[3]));
});

test.each(QUESTIONS.map((q, i) => [q, QUESTIONS[(i + 1) % QUESTIONS.length]]))('the ids sent for "%s" and "%s"', async (one, two) => {
  render(<AccountRecoveryQuestionsSection />);
  fireEvent.click(await screen.findByText('Set questions'));
  choose('First question', one);
  choose('Second question', two);
  fireEvent.change(screen.getByLabelText('First answer'), { target: { value: 'Rex' } });
  fireEvent.change(screen.getByLabelText('Second answer'), { target: { value: 'Leeds' } });
  fireEvent.click(screen.getByText('Save questions'));
  await waitFor(() => expect(store.authSetSecurityAnswers).toHaveBeenCalledTimes(1));
  expect(store.authSetSecurityAnswers).toHaveBeenCalledWith({ q1: ID_OF[one], a1: 'Rex', q2: ID_OF[two], a2: 'Leeds' });
});
