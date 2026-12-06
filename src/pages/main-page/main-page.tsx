import { useState, useMemo, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { changeCity } from '../../store/action';
import { CITIES } from '../../mocks/offers';
import { selectCity, selectCityOffers, selectIsLoading } from '../../store/selectors';
import type { City } from '../../mocks/offers';
import OffersList from '../../components/offers-list/offers-list';
import CitiesList from '../../components/cities-list/cities-list';
import Map from '../../components/map/map';
import Sort from '../../components/sort/sort';
import { SortType } from '../../components/sort/const';
import Spinner from '../../components/spinner/spinner';
import NoOffers from '../../components/no-offers/no-offers';

function MainPage(): JSX.Element {
  const dispatch = useAppDispatch();
  const city = useAppSelector(selectCity);
  const cityOffersBase = useAppSelector(selectCityOffers);
  const isLoading = useAppSelector(selectIsLoading);
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const [currentSort, setCurrentSort] = useState<SortType>(SortType.Popular);

  const cityOffers = useMemo(() => {
    switch (currentSort) {
      case SortType.PriceLowToHigh:
        return [...cityOffersBase].sort((a, b) => a.price - b.price);
      case SortType.PriceHighToLow:
        return [...cityOffersBase].sort((a, b) => b.price - a.price);
      case SortType.TopRated:
        return [...cityOffersBase].sort((a, b) => b.rating - a.rating);
      default:
        return cityOffersBase;
    }
  }, [cityOffersBase, currentSort]);

  const handleCityChange = (newCity: City) => {
    dispatch(changeCity(newCity));
  };

  const handleCardHover = useCallback((id: string | null) => {
    setActiveOfferId(id);
  }, []);

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <div className="page page--gray page--main">
      <main className="page__main page__main--index">
        <h1 className="visually-hidden">Cities</h1>
        <div className="tabs">
          <section className="locations container">
            <CitiesList
              cities={CITIES}
              activeCity={city}
              onCityChange={handleCityChange}
            />
          </section>
        </div>
        <div className="cities">
          <div className="cities__places-container container">
            <section className="cities__places places">
              <h2 className="visually-hidden">Places</h2>
              <b className="places__found">
                {cityOffers.length} places to stay in {city.name}
              </b>
              <Sort currentSort={currentSort} onSortChange={setCurrentSort} />
              {cityOffers.length > 0 ? (
                <OffersList offers={cityOffers} onCardHover={handleCardHover} />
              ) : (
                <NoOffers />
              )}
            </section>
            <div className="cities__right-section">
              <section className="cities__map map">
                <Map
                  offers={cityOffers}
                  city={city}
                  activeOfferId={activeOfferId}
                />
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default MainPage;
