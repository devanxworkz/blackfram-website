import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { MarketingLayout } from './components/MarketingLayout';
import { trackPageView } from './lib/ga';

import Landing from './pages/marketing/Landing';
import Features from './pages/marketing/Features';
import Pricing from './pages/marketing/Pricing';
import Contact from './pages/marketing/Contact';
import StaticPage from './pages/marketing/StaticPage';
import ComparePage from './pages/marketing/ComparePage';
import CreatorFeeCalculator from './pages/marketing/CreatorFeeCalculator';
import NichePage from './pages/marketing/NichePage';
import NotFound from './pages/NotFound';

export default function App() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    trackPageView(`${pathname}${search}`);
  }, [pathname, search]);

  return (
    <Routes>
      <Route path="/" element={<MarketingLayout><Landing /></MarketingLayout>} />
      <Route path="/features" element={<MarketingLayout><Features /></MarketingLayout>} />
      <Route path="/pricing" element={<MarketingLayout><Pricing /></MarketingLayout>} />
      <Route path="/about" element={<MarketingLayout><StaticPage /></MarketingLayout>} />
      <Route path="/contact" element={<MarketingLayout><Contact /></MarketingLayout>} />
      <Route path="/compare/:slug" element={<MarketingLayout><ComparePage /></MarketingLayout>} />
      <Route path="/tools/creator-fee-calculator" element={<MarketingLayout><CreatorFeeCalculator /></MarketingLayout>} />
      <Route path="/for/:slug" element={<MarketingLayout><NichePage /></MarketingLayout>} />
      <Route path="/privacy" element={<MarketingLayout><StaticPage /></MarketingLayout>} />
      <Route path="/terms" element={<MarketingLayout><StaticPage /></MarketingLayout>} />
      <Route path="/refund-policy" element={<MarketingLayout><StaticPage /></MarketingLayout>} />
      <Route path="/shipping-policy" element={<MarketingLayout><StaticPage /></MarketingLayout>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
