import React, { useContext } from "react";
import "./OffersBanner.css";
import { PROMO_OFFERS } from "../../data/catalog";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";

const OffersBanner = () => {
  const { appliedCoupon, applyCoupon } = useContext(StoreContext);
  const navigate = useNavigate();

  return (
    <section className="offers-section" id="offers">
      <div className="section-header">
        <div>
          <p className="section-kicker">EXCLUSIVE DEALS</p>
          <h2 className="section-title">Great Offers & Promo Codes</h2>
          <p className="section-subtitle">
            Tap any coupon to apply it automatically at checkout.
          </p>
        </div>
        <button type="button" className="offers-cart-link" onClick={() => navigate("/cart")}>
          Go to Cart →
        </button>
      </div>

      <div className="offers-grid">
        {PROMO_OFFERS.map((offer) => {
          const isApplied = appliedCoupon?.code === offer.code;
          return (
            <article
              key={offer.code}
              className={isApplied ? "offer-banner-card applied" : "offer-banner-card"}
            >
              <div className="offer-card-top">
                <span className="offer-tag">{offer.tag}</span>
                <span className="offer-code-pill">{offer.code}</span>
              </div>
              <h3>{offer.title}</h3>
              <p>{offer.subtitle}</p>
              <button
                type="button"
                className="offer-apply-btn"
                onClick={() => applyCoupon(offer)}
              >
                {isApplied ? "✓ Applied" : "Apply Offer"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default OffersBanner;
