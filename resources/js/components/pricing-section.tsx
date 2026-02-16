import { Check, Crown, Rocket, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

const PRICING_PLANS = [
    {
        name: 'Free',
        price: '$0',
        period: 'forever',
        description: 'Perfect for getting started with basic upscaling',
        features: [
            'Basic 2x upscaling',
            'Single image processing',
            'Standard AI models',
            'Watermarked outputs',
            'Community support',
        ],
        buttonText: 'Get Started Free',
        popular: false,
        icon: Sparkles,
    },
    {
        name: 'Pro',
        price: '$29',
        period: 'per month',
        description: 'Professional tools for serious microstock contributors',
        features: [
            'All AI models (ESRGAN, Real-ESRGAN, GFPGAN)',
            'Batch processing up to 50 images',
            'Up to 8x scaling',
            'No watermarks',
            'Priority processing queue',
            'Stock agency compliance checks',
            'Revenue calculator',
            'Email support',
        ],
        buttonText: 'Start Pro Trial',
        popular: true,
        icon: Rocket,
    },
    {
        name: 'Enterprise',
        price: 'Custom',
        period: 'contact sales',
        description: 'For agencies and power users with specific needs',
        features: [
            'Unlimited batch processing',
            'Custom AI model training',
            'Dedicated GPU servers',
            'API access',
            'White-label solutions',
            'Custom workflow integration',
            '24/7 priority support',
            'SLA guarantees',
        ],
        buttonText: 'Contact Sales',
        popular: false,
        icon: Crown,
    },
];

export default function PricingSection() {
    return (
        <section className="py-20 lg:py-32">
            <div className="container mx-auto px-4">
                <div className="mb-16 space-y-4 text-center">
                    <Badge variant="secondary" className="px-3 py-1 text-sm">
                        Flexible Pricing
                    </Badge>
                    <h2 className="text-3xl font-bold md:text-4xl">
                        Plans That Grow With
                        <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                            {' '}
                            Your Success
                        </span>
                    </h2>
                    <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                        From individual creators to enterprise teams, we have
                        the right tools and pricing for every stage of your
                        journey
                    </p>
                </div>

                <div className="grid gap-8 md:grid-cols-3">
                    {PRICING_PLANS.map((plan, index) => (
                        <Card
                            key={index}
                            className={`relative ${plan.popular ? 'scale-105 border-2 border-primary shadow-lg' : 'border-border'}`}
                        >
                            {plan.popular && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 transform">
                                    <Badge className="bg-primary px-4 py-1 text-primary-foreground">
                                        Most Popular
                                    </Badge>
                                </div>
                            )}

                            <CardHeader className="pb-6 text-center">
                                <div className="mb-4 flex justify-center">
                                    <div
                                        className={`rounded-full p-3 ${plan.popular ? 'bg-primary' : 'bg-muted'}`}
                                    >
                                        <plan.icon
                                            className={`size-6 ${plan.popular ? 'text-primary-foreground' : 'text-muted-foreground'}`}
                                        />
                                    </div>
                                </div>

                                <CardTitle className="text-2xl">
                                    {plan.name}
                                </CardTitle>
                                <CardDescription>
                                    {plan.description}
                                </CardDescription>

                                <div className="mt-4">
                                    <span className="text-4xl font-bold">
                                        {plan.price}
                                    </span>
                                    {plan.period !== 'forever' && (
                                        <span className="text-muted-foreground">
                                            /{plan.period}
                                        </span>
                                    )}
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-4">
                                <ul className="space-y-3">
                                    {plan.features.map(
                                        (feature, featureIndex) => (
                                            <li
                                                key={featureIndex}
                                                className="flex items-start gap-3"
                                            >
                                                <Check className="mt-0.5 size-5 flex-shrink-0 text-green-500" />
                                                <span className="text-sm">
                                                    {feature}
                                                </span>
                                            </li>
                                        ),
                                    )}
                                </ul>
                            </CardContent>

                            <CardFooter>
                                <Button
                                    className="w-full"
                                    variant={
                                        plan.popular ? 'default' : 'outline'
                                    }
                                >
                                    {plan.buttonText}
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>

                {/* Trust Indicators */}
                <div className="mt-20 grid gap-8 text-center md:grid-cols-3">
                    <div className="space-y-2">
                        <div className="text-3xl font-bold text-primary">
                            99.9%
                        </div>
                        <div className="text-sm text-muted-foreground">
                            Uptime Guarantee
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="text-3xl font-bold text-primary">
                            24/7
                        </div>
                        <div className="text-sm text-muted-foreground">
                            AI Processing
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="text-3xl font-bold text-primary">
                            100k+
                        </div>
                        <div className="text-sm text-muted-foreground">
                            Active Users
                        </div>
                    </div>
                </div>

                {/* FAQ Preview */}
                <div className="mt-16 text-center">
                    <p className="text-muted-foreground">
                        Questions about pricing?
                        <Button variant="link" className="ml-2 h-auto p-0">
                            Check our FAQ
                        </Button>{' '}
                        or
                        <Button variant="link" className="ml-2 h-auto p-0">
                            contact sales
                        </Button>
                    </p>
                </div>
            </div>
        </section>
    );
}
