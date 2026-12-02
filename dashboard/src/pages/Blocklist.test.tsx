import { screen, waitForElementToBeRemoved } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test-utils';
import Blocklist from './Blocklist';

test('unblocking an IP removes it from the list', async () => {
  renderWithProviders(<Blocklist />);
  await userEvent.click(await screen.findByRole('button', { name: 'Unblock 203.0.113.7' }));
  await waitForElementToBeRemoved(() => screen.queryByRole('button', { name: 'Unblock 203.0.113.7' }));
  expect(screen.getByRole('button', { name: 'Unblock 198.51.100.77' })).toBeInTheDocument();
});
