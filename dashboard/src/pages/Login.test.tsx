import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { renderWithProviders } from '../test-utils';
import Login from './Login';

const routes = (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/" element={<p>dashboard home</p>} />
  </Routes>
);

test('shows the server message for a wrong password', async () => {
  renderWithProviders(routes, '/login');
  const password = screen.getByLabelText('Password');
  await userEvent.clear(password);
  await userEvent.type(password, 'wrong-password');
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Invalid username or password');
});

test('rejects a malformed username before calling the server', async () => {
  renderWithProviders(routes, '/login');
  const username = screen.getByLabelText('Username');
  await userEvent.clear(username);
  await userEvent.type(username, 'a b');
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Username must be 3 to 50');
});

test('signs in with the demo account and opens the dashboard', async () => {
  renderWithProviders(routes, '/login');
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByText('dashboard home')).toBeInTheDocument();
});
