import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test-utils';
import Incidents from './Incidents';

const bodyRows = () => screen.getAllByRole('row').slice(1);

test('filters by severity', async () => {
  renderWithProviders(<Incidents />);
  await screen.findByText(/#17/);
  expect(bodyRows()).toHaveLength(6);

  await userEvent.selectOptions(screen.getByLabelText('Severity'), 'critical');
  expect(bodyRows()).toHaveLength(1);
  expect(bodyRows()[0]).toHaveTextContent('Credential stuffing');
});

test('searches by username and shows an empty state', async () => {
  renderWithProviders(<Incidents />);
  await screen.findByText(/#17/);
  await userEvent.type(screen.getByLabelText('IP or username'), 'PRIYA');
  expect(bodyRows()).toHaveLength(1);
  expect(bodyRows()[0]).toHaveTextContent('#16');

  await userEvent.selectOptions(screen.getByLabelText('Status'), 'resolved');
  expect(screen.getByText('No incidents match these filters.')).toBeInTheDocument();
});
