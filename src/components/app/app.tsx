import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { AppRoute, AuthorizationStatus } from '../../const';
import MainPage from '../../pages/main-page/main-page';
import LoginPage from '../../pages/login-page/login-page';
import FavoritesPage from '../../pages/favorites-page/favorites-page';
import OfferPage from '../../pages/offer-page/offer-page';
import NotFoundPage from '../../pages/not-found-page/not-found-page';
import PrivateRoute from '../private-route/private-route';
import Header from '../header/header';
import { useAppSelector } from '../../hooks/hooks';
import { selectAuthorizationStatus } from '../../store/selectors';

function App(): JSX.Element {
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);

  return (
    <BrowserRouter>
      <Routes>
        <Route path={AppRoute.Main} element={<><Header /><MainPage /></>} />
        <Route
          path={AppRoute.Login}
          element={
            authorizationStatus === AuthorizationStatus.Auth
              ? <Navigate to={AppRoute.Main} replace />
              : <LoginPage />
          }
        />
        <Route
          path={AppRoute.Favorites}
          element={
            <PrivateRoute>
              <><Header /><FavoritesPage /></>
            </PrivateRoute>
          }
        />
        <Route path={AppRoute.Offer} element={<OfferPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
