import FeaturesSection from '@/components/features-section';
import HeroSection from '@/components/hero-section';
import PricingSection from '@/components/pricing-section';
import SiteFooter from '@/components/site-footer';
import TestimonialsSection from '@/components/testimonials-section';

export default function Welcome() {
    return (
        <div className="min-h-screen bg-background">
            <HeroSection />
            <FeaturesSection />
            <TestimonialsSection />
            <PricingSection />
            <SiteFooter />
        </div>
    );
}
