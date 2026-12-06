import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../../hooks';
import { selectOffers } from '../../store/selectors';
import type { Offer } from '../../mocks/offers';
import Card from '../../components/card/card';

function FavoritesPage(): JSX.Element {
  const offers = useAppSelector(selectOffers);

  const favoriteOffers = useMemo(
    () => offers.filter((offer) => offer.isFavorite),
    [offers]
  );

  const offersByCity = useMemo(
    () => favoriteOffers.reduce<Record<string, Offer[]>>((acc, offer) => {
      const cityName = offer.city.name;
      if (!acc[cityName]) {
        acc[cityName] = [];
      }
      acc[cityName].push(offer);
      return acc;
    }, {}),
    [favoriteOffers]
  );

  return (
    <div className="page">
      <main className="page__main page__main--favorites">
        <div className="page__favorites-container container">
          <section className="favorites">
            <h1 className="favorites__title">Saved listing</h1>
            <ul className="favorites__list">
              {Object.entries(offersByCity).map(([city, cityOffers]) => (
                <li className="favorites__locations-items" key={city}>
                  <div className="favorites__locations locations locations--current">
                    <div className="locations__item">
                      <a className="locations__item-link" href="#">
                        <span>{city}</span>
                      </a>
                    </div>
                  </div>
                  <div className="favorites__places">
                    {cityOffers.map((offer) => (
                      <Card key={offer.id} offer={offer} variant="favorites" />
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <footer className="footer container">
        <Link className="footer__logo-link" to="/">
          <img
            className="footer__logo"
            src="img/logo.svg"
            alt="6 cities logo"
            width="64"
            height="33"
          />
        </Link>
      </footer>
    </div>
  );
}

export default FavoritesPage;
