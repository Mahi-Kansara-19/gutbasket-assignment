import React, { useEffect, useState } from "react";

export default function OfferBanner() {
  const [offer, setOffer] = useState(null);

  useEffect(() => {
    fetch("/data/offer-banner.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !data.enabled) return;
        const now = new Date();
        const start = new Date(data.startDate);
        const end = new Date(data.endDate);
        if (now >= start && now <= end) {
          setOffer(data);
        }
      })
      .catch(() => setOffer(null));
  }, []);

  if (!offer) return null;

  return (
    <div className="offer-banner" role="region" aria-label="Promotional Offer">
      <span>{offer.text}</span>
      {offer.code && <span className="offer-code">{offer.code}</span>}
    </div>
  );
}
