import { IonApp } from '@ionic/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, expect, test, vi } from 'vitest';

import { AuthContext } from '../auth-context';
import type { AuthContextValue } from '../auth-context';
import '../i18n';
import * as parkbankService from '../services/parkbankService';

import FavoritesPage from './FavoritesPage';

const authValue: AuthContextValue = {
  user: { id: 'user-1', name: 'Test User', email: 'test@example.com', role: 'USER', createdAt: '' },
  loading: false,
  login: vi.fn(),
  loginWithGoogle: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  updateName: vi.fn(),
};

function CurrentRoute() {
  const location = useLocation();
  return <output data-testid="route-state">{JSON.stringify(location.state)}</output>;
}

function renderFavorites() {
  return render(
    <IonApp>
      <AuthContext.Provider value={authValue}>
        <MemoryRouter initialEntries={['/favorites']}>
          <Routes>
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/map" element={<CurrentRoute />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </IonApp>,
  );
}

afterEach(() => vi.restoreAllMocks());

test('opens a favorite bench on the map when its card is clicked', async () => {
  vi.spyOn(parkbankService, 'listFavorites').mockResolvedValue({
    favorites: [
      {
        benchId: 'bench-1',
        bench: {
          id: 'bench-1',
          source: 'USER',
          name: 'Test bench',
          description: null,
          latitude: 52.4,
          longitude: 13.06,
          hasTrashBin: false,
          hasNearbyToilet: false,
          createdAt: '',
          updatedAt: '',
        },
      },
    ],
    pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
  });

  const { container } = renderFavorites();
  fireEvent.click(await screen.findByText('Test bench'));

  expect(await screen.findByTestId('route-state')).toHaveTextContent('"selectedBenchId":"bench-1"');
  expect(container.querySelector('.favorite-card')).toBeNull();
});

test('removing a favorite does not activate the card navigation', async () => {
  vi.spyOn(parkbankService, 'listFavorites').mockResolvedValue({
    favorites: [
      {
        benchId: 'bench-1',
        bench: {
          id: 'bench-1',
          source: 'USER',
          name: 'Test bench',
          description: null,
          latitude: 52.4,
          longitude: 13.06,
          hasTrashBin: false,
          hasNearbyToilet: false,
          createdAt: '',
          updatedAt: '',
        },
      },
    ],
    pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
  });
  const removeFavorite = vi.spyOn(parkbankService, 'setFavorite').mockResolvedValue({});

  const { container } = renderFavorites();
  await screen.findByText('Test bench');
  const removeButton = container.querySelector('.favorite-card ion-button');
  if (!removeButton) throw new Error('Favorite remove button was not rendered.');
  fireEvent.click(removeButton);

  await waitFor(() => expect(removeFavorite).toHaveBeenCalledWith('bench-1', false));
  expect(container.querySelector('[data-testid="route-state"]')).toBeNull();
});
